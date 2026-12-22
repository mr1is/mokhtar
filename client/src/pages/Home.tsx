/**
 * اتجاه التصميم: «دفتر المهندس» — ملف مهني تحريري عربي، بخط قياس نحاسي وبنية غير متماثلة.
 * القرار البصري: الصورة الشخصية دليل إنساني واضح بجانب سرد تقني منظم، لا خلفية نصية.
 */
import {
  ArrowDownLeft,
  ArrowUpLeft,
  BriefcaseBusiness,
  ChevronDown,
  Code2,
  Database,
  Download,
  FileText,
  Github,
  Globe2,
  GraduationCap,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Moon,
  Headphones,
  ServerCog,
  Sparkles,
  Sun,
  UserRoundCheck,
} from "lucide-react";
import React, { useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { defaultPortfolioContent, type CustomFieldSection, type PortfolioCustomField } from "@shared/portfolioContent";
import { englishPortfolioContent, getSkillCategories, portfolioUiCopy } from "@shared/portfolioTranslations";
import { portfolioVisuals } from "@shared/portfolioVisuals";
import { selectedProjects } from "@shared/selectedProjects";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";

const assets = portfolioVisuals;

function SectionLabel({ number, label }: { number: string; label: string }) {
  return (
    <div className="section-label" aria-label={`${number}: ${label}`}>
      <span>{number}</span>
      <i />
      <p>{label}</p>
    </div>
  );
}

function renderLines(value: string) {
  return value.split("\n").map((line, index, lines) => <span key={`${line}-${index}`}>{line}{index < lines.length - 1 && <br />}</span>);
}

function localizedText(value: string, translations: { ar: string; en: string } | undefined, language: "ar" | "en") {
  return translations?.[language]?.trim() || value;
}

function CustomFields({ fields, language, className = "" }: { fields: PortfolioCustomField[]; language: "ar" | "en"; className?: string }) {
  if (!fields.length) return null;
  const title = language === "ar" ? "تفاصيل إضافية" : "Additional details";
  const open = language === "ar" ? "عرض" : "Open";
  const download = language === "ar" ? "تنزيل" : "Download";

  return <aside className={`portfolio-custom-fields ${className}`} aria-label={title}>
    <p className="custom-fields-title"><i />{title}</p>
    <div className="custom-fields-grid">
      {fields.map(field => {
        const label = localizedText(field.label, field.labelTranslations, language);
        const value = field.type === "text" ? localizedText(field.value, field.valueTranslations, language) : field.value;
        return <div className="custom-field-item" key={field.id}>
          <small>{label}</small>
          {field.type === "text" ? <p>{value}</p> : <a href={value} target="_blank" rel="noreferrer" download={field.type === "file" ? true : undefined}><span>{field.type === "file" ? <FileText size={15} /> : <ArrowUpLeft size={15} />}{field.type === "file" ? download : open}</span><ArrowUpLeft size={14} aria-hidden="true" /></a>}
        </div>;
      })}
    </div>
  </aside>;
}

export default function Home() {
  const { data: savedContent } = trpc.portfolio.get.useQuery();
  const { language, toggleLanguage } = useLanguage();
  const translatedPortfolio = language === "en" ? englishPortfolioContent : savedContent ?? defaultPortfolioContent;
  const portfolio = {
    ...translatedPortfolio,
    certificates: [
      ...defaultPortfolioContent.certificates,
      ...(savedContent?.certificates ?? []).filter(
        saved => !defaultPortfolioContent.certificates.some(item => item.id === saved.id || item.fileUrl === saved.fileUrl),
      ),
    ],
    resume: savedContent?.resume ?? defaultPortfolioContent.resume,
    customFields: savedContent?.customFields ?? defaultPortfolioContent.customFields,
  };
  const portraitUrl = savedContent?.profile.portraitUrl ?? portfolio.profile.portraitUrl;
  const copy = portfolioUiCopy[language];
  const { theme, toggleTheme } = useTheme();
  const navItems = copy.nav.map((label, index) => [label, ["#about", "#experience", "#skills", "#education"][index]] as const);
  const profileLinks = portfolio.links;
  const skillCategories = getSkillCategories(portfolio.skills);
  const technicalSkills = portfolio.skills.technical;
  const professionalSkills = portfolio.skills.professional;
  const fieldsFor = (section: CustomFieldSection) => portfolio.customFields.filter(field => field.section === section).sort((a, b) => a.position - b.position);

  useEffect(() => {
    const cards = Array.from(document.querySelectorAll<HTMLElement>(".experience-card"));

    if (!("IntersectionObserver" in window)) {
      cards.forEach((card) => card.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18 },
    );

    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="portfolio-shell" dir={language === "ar" ? "rtl" : "ltr"} lang={language}>
      <header className="site-header">
        <a className="brand" href="#top" aria-label={copy.footer.top}>
          <img src={assets.logo} alt={language === "ar" ? "رمز علامة مختار البرتاني" : "Mokhtar Albartani brand mark"} />
          <span>
            <b>{copy.brandName}</b>
            <small>{copy.brandRole}</small>
          </span>
        </a>

        <nav aria-label="التنقل الرئيسي">
          {navItems.map(([label, href]) => (
            <a href={href} key={href}>{label}</a>
          ))}
          <a href="/certificates">{language === "ar" ? "الشهادات" : "Certificates"}</a>
        </nav>

        <div className="header-actions">
          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? copy.themeLight : copy.themeDark}
            title={theme === "dark" ? copy.themeLight : copy.themeDark}
          >
            {theme === "dark" ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
            <span>{theme === "dark" ? copy.themeLight : copy.themeDark}</span>
          </button>
          <button className="language-toggle" type="button" onClick={toggleLanguage} aria-label={copy.languageTitle} title={copy.languageTitle}>
            <Globe2 size={16} aria-hidden="true" />
            <span>{copy.languageButton}</span>
          </button>
          <a className="header-contact" href="#contact">
            <span>{copy.directContact}</span>
            <ArrowUpLeft size={16} strokeWidth={2.2} />
          </a>
        </div>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-grid" style={{ backgroundImage: `url(${assets.grid})` }} />
          <div className="hero-rail" aria-hidden="true">
            <span>01</span>
            <i />
            <small>PROFILE / 2026</small>
          </div>

          <div className="hero-copy reveal">
            <p className="eyebrow"><Sparkles size={15} /> {portfolio.profile.role}</p>
            <h1 id="hero-title">{renderLines(portfolio.profile.heroTitle)}</h1>
            <p className="hero-description">{portfolio.profile.heroDescription}</p>
            <CustomFields fields={fieldsFor("hero")} language={language} className="hero-custom-fields" />
            <div className="hero-actions">
              <a className="button-primary" href="#contact">
                {copy.talk} <ArrowDownLeft size={18} />
              </a>
              <a className="text-link" href="#experience">{copy.explore} <span>←</span></a>
              {portfolio.resume && <a className="resume-download" href={portfolio.resume.fileUrl} download={portfolio.resume.fileName}><Download size={16} />{language === "ar" ? "تنزيل السيرة الذاتية" : "Download résumé"}</a>}
            </div>
          </div>

          <div className="hero-portrait reveal reveal-delay">
            <div className="portrait-frame">
              <img src={portraitUrl} alt={language === "ar" ? "مختار عبدالله أحمد البرتاني" : "Mokhtar Abdullah Ahmed Albartani"} />
              <div className="portrait-stamp"><span>{language === "ar" ? "م.ب" : "MA"}</span><i>·</i><b>01</b></div>
            </div>
            <p className="portrait-caption"><span>{copy.resident}</span> {portfolio.profile.city} <i /></p>
          </div>

          <div className="hero-footnote">
            <span>{copy.footnote[0]}</span>
            <i />
            <span>{copy.footnote[1]}</span>
          </div>
        </section>

        <section className="about-section" id="about" aria-labelledby="about-title">
          <div className="number-watermark" aria-hidden="true">02</div>
          <div className="wide-layout">
            <aside className="side-meta">
              <SectionLabel number="02" label={copy.about.section} />
              <p>{copy.about.method}</p>
              <span>{copy.about.flow}</span>
            </aside>
            <div className="about-content">
              <p className="intro-kicker">{portfolio.about.kicker}</p>
              <h2 id="about-title">{renderLines(portfolio.about.title)}</h2>
              <div className="about-columns">
                <p>{portfolio.about.firstParagraph}</p>
                <p>{portfolio.about.secondParagraph}</p>
              </div>
              <div className="mini-stats" aria-label={copy.about.focus}>
                <div><Code2 size={20} /><span>{renderLines(copy.about.web)}</span></div>
                <div><Database size={20} /><span>{renderLines(copy.about.systems)}</span></div>
                <div><UserRoundCheck size={20} /><span>{renderLines(copy.about.support)}</span></div>
              </div>
              <CustomFields fields={fieldsFor("about")} language={language} className="about-custom-fields" />
            </div>
            <figure className="blueprint-card">
              <img src={assets.blueprint} alt={language === "ar" ? "رسم تجريدي لنظام مؤسسي مترابط" : "Abstract diagram of an interconnected enterprise system"} />
              <figcaption><span>{copy.about.framework}</span><b>Systems / Thinking</b></figcaption>
            </figure>
          </div>
        </section>

        <section className="project-section" id="work" aria-labelledby="project-title">
          <div className="project-heading">
            <SectionLabel number="03" label={copy.project.section} />
            <p>{copy.project.description}</p>
          </div>
          <article className="featured-project">
            <div className="project-copy">
              <span className="project-index">{copy.project.index}</span>
              <h2 id="project-title">{renderLines(portfolio.project.title)}</h2>
              <p>{portfolio.project.description}</p>
              <div className="project-tags" aria-label={copy.project.tags}>
                {portfolio.project.tags.map(tag => <span key={tag}>{tag}</span>)}
              </div>
            </div>
            <figure className="project-visual">
              <img src={assets.weather} alt={language === "ar" ? "تمثيل بصري لمحطة مناخه تعمل بالطاقة المتجددة" : "Visual representation of a renewable-energy weather station"} />
              <figcaption><i /> {copy.project.caption}</figcaption>
            </figure>
          </article>
          <div className="selected-projects">
            <p className="selected-projects-title">{language === "ar" ? "مشاريع أخرى من GitHub" : "More projects from GitHub"}</p>
            <div className="selected-projects-grid">
              {selectedProjects.map((project, index) => (
                <article className="selected-project-card" key={project.id}>
                  <span className="selected-project-index">{String(index + 2).padStart(2, "0")}</span>
                  <h3>{project.title[language]}</h3>
                  <p>{project.description[language]}</p>
                  <div className="project-tags" aria-label={copy.project.tags}>
                    {project.tags.map(tag => <span key={tag}>{tag}</span>)}
                  </div>
                  <div className="selected-project-links">
                    {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">{language === "ar" ? "الموقع الحي" : "Live site"}<ArrowUpLeft size={15} aria-hidden="true" /></a>}
                    {project.codeUrl && <a href={project.codeUrl} target="_blank" rel="noreferrer"><Github size={15} aria-hidden="true" />{language === "ar" ? "الكود" : "Code"}</a>}
                    {project.privateRepo && <span className="private-repo-badge">{language === "ar" ? "مستودع خاص" : "Private repository"}</span>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="career-section" id="experience" aria-labelledby="career-title">
          <div className="career-title-block">
            <SectionLabel number="04" label={copy.career.section} />
            <h2 id="career-title">{renderLines(copy.career.title)}</h2>
            <p className="experience-hint">{copy.career.hint}</p>
            <div className="career-rail" aria-hidden="true"><span>NOW</span><i /><b>2026</b></div>
          </div>
          <div className="experience-list">
            <details className="experience-card current" open>
              <summary>
                <span className="experience-status"><i />{copy.career.current}</span>
                <span className="experience-mark emc-mark"><img className="emc-logo-image" src={assets.emcLogo} alt="EMC logo" /></span>
                <span className="experience-role"><b>Technical Support Manager</b><small>{copy.career.emcSub}</small></span>
                <span className="experience-time"><b>{copy.career.now}</b><small>{copy.career.remote}</small></span>
                <ChevronDown aria-hidden="true" />
              </summary>
              <div className="experience-detail">
                <div className="experience-brief"><Headphones size={22} /><p>{copy.career.emcBrief}</p></div>
                <ul>
                  {copy.career.emcPoints.map(point => <li key={point}>{point}</li>)}
                </ul>
                <div className="experience-tags"><span>Remote Support</span><span>Operations</span><span>UX</span></div>
              </div>
            </details>

            <details className="experience-card">
              <summary>
                <span className="experience-status">{copy.career.partTime}</span>
                <span className="experience-mark muted-mark"><Code2 size={21} /></span>
                <span className="experience-role"><b>Software Engineer | Systems &amp; Database Designer</b><small>{copy.career.alsaifiSub}</small></span>
                <span className="experience-time"><b>{language === "ar" ? "ديسمبر 2025 — الآن" : "Dec 2025 — Present"}</b><small>{copy.career.onsite}</small></span>
                <ChevronDown aria-hidden="true" />
              </summary>
              <div className="experience-detail">
                <div className="experience-brief"><Database size={22} /><p>{copy.career.alsaifiBrief}</p></div>
                <div className="experience-tags"><span>Software Development</span><span>Systems Design</span><span>Databases</span></div>
              </div>
            </details>

            <details className="experience-card">
              <summary>
                <span className="experience-status">{copy.career.previous}</span>
                <span className="experience-mark muted-mark"><BriefcaseBusiness size={21} /></span>
                <span className="experience-role"><b>{copy.career.dataRole}</b><small>{copy.career.dataOrg}</small></span>
                <span className="experience-time"><b>{copy.career.institutional}</b><small>{copy.career.dataFlow}</small></span>
                <ChevronDown aria-hidden="true" />
              </summary>
              <div className="experience-detail">
                <div className="experience-brief"><BriefcaseBusiness size={22} /><p>{copy.career.dataBrief}</p></div>
              </div>
            </details>

            <details className="experience-card">
              <summary>
                <span className="experience-status">{copy.career.multiple}</span>
                <span className="experience-mark muted-mark"><ServerCog size={21} /></span>
                <span className="experience-role"><b>{copy.career.multiRole}</b><small>{copy.career.multiSub}</small></span>
                <span className="experience-time"><b>{copy.career.practical}</b><small>{copy.career.supportDesign}</small></span>
                <ChevronDown aria-hidden="true" />
              </summary>
              <div className="experience-detail">
                <div className="experience-brief"><Sparkles size={22} /><p>{copy.career.multiBrief}</p></div>
                <div className="experience-tags"><span>Technical Support</span><span>Training</span><span>Graphic Design</span></div>
              </div>
            </details>
            <CustomFields fields={fieldsFor("experience")} language={language} className="experience-custom-fields" />
          </div>
        </section>

        <section className="skills-section" id="skills" aria-labelledby="skills-title">
          <div className="skills-head">
            <SectionLabel number="05" label={copy.skills.section} />
            <h2 id="skills-title">{renderLines(copy.skills.title)}</h2>
          </div>
          <div className="skills-main">
            <div className="skill-group">
              <p className="skill-label">{copy.skills.technical}</p>
              <div className="skill-category-grid">
                {skillCategories.map(category => (
                  <section className="skill-category" key={category.key} aria-label={copy.skills[category.key]}>
                    <p>{copy.skills[category.key]}</p>
                    <div>{category.items.map(item => <b key={item} dir="ltr">{item}</b>)}</div>
                  </section>
                ))}
              </div>
              <p className="skill-sub-label">{copy.skills.systems}</p>
              <div className="skill-cloud">
                {technicalSkills.map((skill, index) => <span className={index < 2 ? "featured-skill" : ""} key={skill}>{skill}</span>)}
              </div>
            </div>
            <div className="skill-group human-skills">
              <p className="skill-label">{copy.skills.professional}</p>
              <div className="skill-list">
                {professionalSkills.map((skill, index) => <p key={skill}><b>{String(index + 1).padStart(2, "0")}</b>{skill}</p>)}
              </div>
            </div>
            <figure className="support-visual">
              <img src={assets.support} alt={language === "ar" ? "رسم تجريدي لدعم المستخدمين وتدريبهم" : "Abstract illustration of user support and training"} />
            </figure>
          </div>
          <CustomFields fields={fieldsFor("skills")} language={language} className="section-custom-fields" />
        </section>

        <section className="education-section" id="education" aria-labelledby="education-title">
          <div className="education-header">
            <SectionLabel number="06" label={copy.education.section} />
            <h2 id="education-title">{renderLines(copy.education.title)}</h2>
            <GraduationCap className="education-icon" size={42} strokeWidth={1.4} aria-hidden="true" />
          </div>
          <div className="education-list">
            <article>
              <p className="year">2022 — 2026</p>
              <div><h3>{copy.education.university}</h3><p>{copy.education.universityInfo}</p></div>
              <span>01</span>
            </article>
            <article>
              <p className="year">2015 — 2016</p>
              <div><h3>{copy.education.institute}</h3><p>{copy.education.instituteInfo}</p></div>
              <span>02</span>
            </article>
            <article>
              <p className="year">2015 — 2016</p>
              <div><h3>{copy.education.school}</h3><p>{copy.education.schoolInfo}</p></div>
              <span>03</span>
            </article>
          </div>
          {portfolio.certificates.length > 0 && <div className="certificate-area">
            <div className="certificate-area-head"><p>{language === "ar" ? "الشهادات والوثائق" : "Certificates & documents"}</p><a className="certificate-area-link" href="/certificates">{language === "ar" ? "كل الشهادات" : "All certificates"}<ArrowUpLeft size={15} aria-hidden="true" /></a><FileText size={19} /></div>
            <div className="certificate-grid">
              {portfolio.certificates.slice(0, 4).map((certificate, index) => {
                const title = localizedText(certificate.title, certificate.titleTranslations, language);
                const issuedBy = certificate.issuedBy ? localizedText(certificate.issuedBy, certificate.issuedByTranslations, language) : undefined;
                return <article className="certificate-card" key={certificate.id}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div><h3>{title}</h3>{(issuedBy || certificate.year) && <p>{[issuedBy, certificate.year].filter(Boolean).join(" · ")}</p>}</div>
                  <a href={certificate.fileUrl} target="_blank" rel="noreferrer" download={certificate.fileUrl.startsWith("/") ? true : undefined}>{certificate.fileUrl.startsWith("/") ? (language === "ar" ? "عرض / تنزيل" : "Open / Download") : (language === "ar" ? "عرض على Coursera" : "View on Coursera")}<ArrowUpLeft size={15} /></a>
                </article>;
              })}
            </div>
          </div>}
          <CustomFields fields={fieldsFor("education")} language={language} className="section-custom-fields" />
        </section>

        <section className="contact-section" id="contact" aria-labelledby="contact-title">
          <div className="contact-orbit" aria-hidden="true"><span>{language === "ar" ? "م.ب" : "MA"}</span><i /><b>CONTACT</b></div>
          <div className="contact-copy">
            <p className="eyebrow"><Mail size={15} /> {copy.contact.eyebrow}</p>
            <h2 id="contact-title">{renderLines(portfolio.contact.title)}</h2>
            <p>{portfolio.contact.description}</p>
          </div>
          <div className="contact-stack">
            <div className="contact-details">
              <a href={profileLinks.github} target="_blank" rel="noreferrer"><Github size={19} /><span><small>GitHub</small><b dir="ltr">github.com/mr1is</b></span><ArrowUpLeft size={18} /></a>
              <a href={profileLinks.linkedin} target="_blank" rel="noreferrer"><Linkedin size={19} /><span><small>LinkedIn</small><b dir="ltr">Mokhtar Albartani</b></span><ArrowUpLeft size={18} /></a>
              <a href={profileLinks.instagram} target="_blank" rel="noreferrer"><Instagram size={19} /><span><small>Instagram</small><b dir="ltr">@mr1is</b></span><ArrowUpLeft size={18} /></a>
              <a href={`mailto:${profileLinks.outlook}`}><Mail size={19} /><span><small>Outlook</small><b dir="ltr">{profileLinks.outlook}</b></span><ArrowUpLeft size={18} /></a>
              <a href={`mailto:${profileLinks.gmail}`}><Mail size={19} /><span><small>{copy.contact.email}</small><b>{profileLinks.gmail}</b></span><ArrowUpLeft size={18} /></a>
              <a href={profileLinks.whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={19} /><span><small>WhatsApp</small><b dir="ltr">{profileLinks.phone}</b></span><ArrowUpLeft size={18} /></a>
              <div><MapPin size={19} /><span><small>{copy.contact.location}</small><b>{copy.contact.locationValue}</b></span></div>
            </div>
            <CustomFields fields={fieldsFor("contact")} language={language} className="contact-custom-fields" />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <p>{copy.footer.copyright}</p>
        <a href="#top">{copy.footer.top} <span>↑</span></a>
        <p>Arabic / English</p>
      </footer>
    </div>
  );
}
