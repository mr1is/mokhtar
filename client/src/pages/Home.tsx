/**
 * اتجاه التصميم: «دفتر المهندس» — ملف مهني تحريري عربي، بخط قياس نحاسي وبنية غير متماثلة.
 * كل النصوص والصور والقوائم تأتي من بيانات المحتوى القابلة للتحرير في /manage.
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
  ServerCog,
  Sparkles,
  Sun,
  UserRoundCheck,
} from "lucide-react";
import React, { useEffect, useMemo } from "react";
import { lt, type Lang, type SiteCustomField, type SiteCustomFieldSection } from "@shared/siteContent";
import { portfolioVisuals } from "@shared/portfolioVisuals";
import { applySeo, getPublishedCertificates, getSiteContent } from "@/lib/siteDocuments";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";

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

export function CustomFields({ fields, language, className = "" }: { fields: SiteCustomField[]; language: Lang; className?: string }) {
  if (!fields.length) return null;
  const title = language === "ar" ? "تفاصيل إضافية" : "Additional details";
  const open = language === "ar" ? "عرض" : "Open";
  const download = language === "ar" ? "تنزيل" : "Download";
  return <aside className={`portfolio-custom-fields ${className}`} aria-label={title}>
    <p className="custom-fields-title"><i />{title}</p>
    <div className="custom-fields-grid">
      {fields.map(field => {
        const label = lt(field.label, language);
        const value = lt(field.value, language);
        if (!label && !value) return null;
        return <div className="custom-field-item" key={field.id}>
          <small>{label}</small>
          {field.type === "text" ? <p>{value}</p>
            : field.type === "image" ? <img src={value} alt={label} style={{ maxWidth: "100%", display: "block" }} />
            : <a href={value} target="_blank" rel="noreferrer" download={field.type === "file" ? true : undefined}><span>{field.type === "file" ? <FileText size={15} /> : <ArrowUpLeft size={15} />}{field.type === "file" ? download : open}</span><ArrowUpLeft size={14} aria-hidden="true" /></a>}
        </div>;
      })}
    </div>
  </aside>;
}

const contactIcons: Record<string, React.ReactNode> = {
  github: <Github size={19} />,
  linkedin: <Linkedin size={19} />,
  instagram: <Instagram size={19} />,
  mail: <Mail size={19} />,
  whatsapp: <MessageCircle size={19} />,
  globe: <Globe2 size={19} />,
  link: <ArrowUpLeft size={19} />,
};

export default function Home() {
  const { language, toggleLanguage } = useLanguage();
  const content = useMemo(() => getSiteContent(), []);
  const certificates = getPublishedCertificates(content);
  const { theme, toggleTheme } = useTheme();
  const t = (value: Parameters<typeof lt>[0]) => lt(value, language);
  const fieldsFor = (section: SiteCustomFieldSection) => content.customFields.filter(field => field.section === section);
  const featured = content.projects.find(project => project.featured) ?? content.projects[0];
  const otherProjects = content.projects.filter(project => project !== featured);
  const miniIcons = [<Code2 size={20} />, <Database size={20} />, <UserRoundCheck size={20} />];

  useEffect(() => { applySeo(content, language); }, [content, language]);

  useEffect(() => {
    const cards = Array.from(document.querySelectorAll<HTMLElement>(".experience-card"));
    if (!("IntersectionObserver" in window)) {
      cards.forEach(card => card.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18 });
    cards.forEach(card => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="portfolio-shell" dir={language === "ar" ? "rtl" : "ltr"} lang={language}>
      <header className="site-header">
        <a className="brand" href="#top" aria-label={t(content.footer.topLabel)}>
          {content.identity.logoUrl && <img src={content.identity.logoUrl} alt={t(content.identity.logoAlt)} />}
          <span>
            <b>{t(content.identity.siteName)}</b>
            <small>{t(content.identity.brandRole)}</small>
          </span>
        </a>
        <nav aria-label={language === "ar" ? "التنقل الرئيسي" : "Main navigation"}>
          {content.nav.map(item => <a href={item.href} key={item.id}>{t(item.label)}</a>)}
          <a href="/certificates">{t(content.ui.certificatesNav)}</a>
        </nav>
        <div className="header-actions">
          <button className="theme-toggle" type="button" onClick={toggleTheme}
            aria-label={theme === "dark" ? t(content.ui.themeLight) : t(content.ui.themeDark)}
            title={theme === "dark" ? t(content.ui.themeLight) : t(content.ui.themeDark)}>
            {theme === "dark" ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
            <span>{theme === "dark" ? t(content.ui.themeLight) : t(content.ui.themeDark)}</span>
          </button>
          <button className="language-toggle" type="button" onClick={toggleLanguage}
            aria-label={language === "ar" ? "Switch to English" : "التبديل إلى العربية"}
            title={language === "ar" ? "Switch to English" : "التبديل إلى العربية"}>
            <Globe2 size={16} aria-hidden="true" />
            <span>{language === "ar" ? "EN" : "ع"}</span>
          </button>
          <a className="header-contact" href="#contact">
            <span>{t(content.ui.directContact)}</span>
            <ArrowUpLeft size={16} strokeWidth={2.2} />
          </a>
        </div>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-grid" style={{ backgroundImage: `url(${portfolioVisuals.grid})` }} />
          <div className="hero-rail" aria-hidden="true">
            <span>01</span><i /><small>{content.profile.railLabel}</small>
          </div>
          <div className="hero-copy reveal">
            <p className="eyebrow"><Sparkles size={15} /> {t(content.profile.role)}</p>
            <h1 id="hero-title">{renderLines(t(content.profile.heroTitle))}</h1>
            <p className="hero-description">{t(content.profile.heroDescription)}</p>
            <CustomFields fields={fieldsFor("hero")} language={language} className="hero-custom-fields" />
            <div className="hero-actions">
              <a className="button-primary" href={content.profile.primaryButton.href}>
                {t(content.profile.primaryButton.label)} <ArrowDownLeft size={18} />
              </a>
              <a className="text-link" href={content.profile.secondaryButton.href}>{t(content.profile.secondaryButton.label)} <span>←</span></a>
              {content.resume && <a className="resume-download" href={content.resume.fileUrl} download={content.resume.fileName}><Download size={16} />{t(content.profile.resumeLabel)}</a>}
            </div>
          </div>
          <div className="hero-portrait reveal reveal-delay">
            <div className="portrait-frame">
              {content.profile.portraitUrl && <img src={content.profile.portraitUrl} alt={t(content.profile.portraitAlt)} />}
              <div className="portrait-stamp"><span>{t(content.profile.stamp)}</span><i>·</i><b>01</b></div>
            </div>
            <p className="portrait-caption"><span>{t(content.profile.residentLabel)}</span> {t(content.profile.city)} <i /></p>
          </div>
          <div className="hero-footnote">
            <span>{t(content.profile.footnote[0])}</span><i /><span>{t(content.profile.footnote[1])}</span>
          </div>
        </section>

        <section className="about-section" id="about" aria-labelledby="about-title">
          <div className="number-watermark" aria-hidden="true">02</div>
          <div className="wide-layout">
            <aside className="side-meta">
              <SectionLabel number="02" label={t(content.about.sectionLabel)} />
              <p>{t(content.about.method)}</p>
              <span>{t(content.about.flow)}</span>
            </aside>
            <div className="about-content">
              <p className="intro-kicker">{t(content.about.kicker)}</p>
              <h2 id="about-title">{renderLines(t(content.about.title))}</h2>
              <div className="about-columns">
                <p>{t(content.about.firstParagraph)}</p>
                <p>{t(content.about.secondParagraph)}</p>
              </div>
              <div className="mini-stats" aria-label={t(content.about.focusLabel)}>
                {content.about.miniStats.map((stat, index) => (
                  <div key={stat.id}>{miniIcons[index % miniIcons.length]}<span>{renderLines(t(stat.title))}</span></div>
                ))}
              </div>
              <CustomFields fields={fieldsFor("about")} language={language} className="about-custom-fields" />
            </div>
            <figure className="blueprint-card">
              {content.about.blueprintUrl && <img src={content.about.blueprintUrl} alt={t(content.about.blueprintAlt)} />}
              <figcaption><span>{t(content.about.frameworkLabel)}</span><b>{content.about.frameworkValue}</b></figcaption>
            </figure>
          </div>
        </section>

        <section className="project-section" id="work" aria-labelledby="project-title">
          <div className="project-heading">
            <SectionLabel number="03" label={t(content.projectsSection.sectionLabel)} />
            <p>{t(content.projectsSection.description)}</p>
          </div>
          {featured && (
            <article className="featured-project">
              <div className="project-copy">
                <span className="project-index">{t(featured.indexLabel)}</span>
                <h2 id="project-title">{renderLines(t(featured.title))}</h2>
                <p>{t(featured.description)}</p>
                <div className="project-tags" aria-label={t(content.projectsSection.tagsLabel)}>
                  {featured.tags.map(tag => <span key={tag}>{tag}</span>)}
                </div>
                <CustomFields fields={featured.extraFields} language={language} />
                <div className="selected-project-links">
                  {featured.liveUrl && <a href={featured.liveUrl} target="_blank" rel="noreferrer">{t(content.projectsSection.liveLabel)}<ArrowUpLeft size={15} aria-hidden="true" /></a>}
                  {featured.privateRepo && <span className="private-repo-badge">{t(content.projectsSection.privateLabel)}</span>}
                </div>
              </div>
              <figure className="project-visual">
                {featured.imageUrl && <img src={featured.imageUrl} alt={t(featured.imageAlt)} />}
                <figcaption><i /> {t(featured.caption)}</figcaption>
              </figure>
            </article>
          )}
          {otherProjects.length > 0 && (
            <div className="selected-projects">
              <p className="selected-projects-title">{t(content.projectsSection.moreTitle)}</p>
              <div className="selected-projects-grid">
                {otherProjects.map((project, index) => (
                  <article className="selected-project-card" key={project.id}>
                    <span className="selected-project-index">{String(index + 2).padStart(2, "0")}</span>
                    {project.imageUrl && <img src={project.imageUrl} alt={t(project.imageAlt)} style={{ width: "100%", aspectRatio: "16/9", objectFit: "cover", display: "block" }} />}
                    <h3>{t(project.title)}</h3>
                    <p>{t(project.description)}</p>
                    <div className="project-tags" aria-label={t(content.projectsSection.tagsLabel)}>
                      {project.tags.map(tag => <span key={tag}>{tag}</span>)}
                    </div>
                    <CustomFields fields={project.extraFields} language={language} />
                    <div className="selected-project-links">
                      {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">{t(content.projectsSection.liveLabel)}<ArrowUpLeft size={15} aria-hidden="true" /></a>}
                      {project.privateRepo && <span className="private-repo-badge">{t(content.projectsSection.privateLabel)}</span>}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
          <CustomFields fields={fieldsFor("projects")} language={language} className="section-custom-fields" />
        </section>

        <section className="career-section" id="experience" aria-labelledby="career-title">
          <div className="career-title-block">
            <SectionLabel number="04" label={t(content.experienceSection.sectionLabel)} />
            <h2 id="career-title">{renderLines(t(content.experienceSection.title))}</h2>
            <p className="experience-hint">{t(content.experienceSection.hint)}</p>
            <div className="career-rail" aria-hidden="true"><span>NOW</span><i /><b>2026</b></div>
          </div>
          <div className="experience-list">
            {content.experience.map((item, index) => (
              <details className={`experience-card${index === 0 ? " current" : ""}`} key={item.id} open={item.open || undefined}>
                <summary>
                  <span className="experience-status">{index === 0 && <i />}{t(item.status)}</span>
                  <span className={`experience-mark${item.logoUrl ? " emc-mark" : " muted-mark"}`}>
                    {item.logoUrl
                      ? <img className="emc-logo-image" src={item.logoUrl} alt={t(item.organization)} />
                      : item.markText === "</>" ? <Code2 size={21} />
                      : item.markText === "⚙" ? <ServerCog size={21} />
                      : item.markText ? <span>{item.markText}</span>
                      : <BriefcaseBusiness size={21} />}
                  </span>
                  <span className="experience-role"><b>{t(item.role)}</b><small>{t(item.organization)}</small></span>
                  <span className="experience-time"><b>{t(item.period)}</b><small>{t(item.location)}</small></span>
                  <ChevronDown aria-hidden="true" />
                </summary>
                <div className="experience-detail">
                  <div className="experience-brief"><BriefcaseBusiness size={22} /><p>{t(item.brief)}</p></div>
                  {item.bullets.length > 0 && <ul>{item.bullets.map((bullet, i) => <li key={i}>{t(bullet)}</li>)}</ul>}
                  {item.tags.length > 0 && <div className="experience-tags">{item.tags.map(tag => <span key={tag}>{tag}</span>)}</div>}
                  <CustomFields fields={item.extraFields} language={language} />
                </div>
              </details>
            ))}
            <CustomFields fields={fieldsFor("experience")} language={language} className="experience-custom-fields" />
          </div>
        </section>

        <section className="skills-section" id="skills" aria-labelledby="skills-title">
          <div className="skills-head">
            <SectionLabel number="05" label={t(content.skills.sectionLabel)} />
            <h2 id="skills-title">{renderLines(t(content.skills.title))}</h2>
          </div>
          <div className="skills-main">
            <div className="skill-group">
              <p className="skill-label">{t(content.skills.technicalLabel)}</p>
              <div className="skill-category-grid">
                {content.skills.categories.filter(category => category.items.length).map(category => (
                  <section className="skill-category" key={category.id} aria-label={t(category.title)}>
                    <p>{t(category.title)}</p>
                    <div>{category.items.map(item => <b key={item} dir="ltr">{item}</b>)}</div>
                  </section>
                ))}
              </div>
              <p className="skill-sub-label">{t(content.skills.systemsLabel)}</p>
              <div className="skill-cloud">
                {content.skills.technical.map((skill, index) => <span className={index < 2 ? "featured-skill" : ""} key={index}>{t(skill)}</span>)}
              </div>
            </div>
            <div className="skill-group human-skills">
              <p className="skill-label">{t(content.skills.professionalLabel)}</p>
              <div className="skill-list">
                {content.skills.professional.map((skill, index) => <p key={index}><b>{String(index + 1).padStart(2, "0")}</b>{t(skill)}</p>)}
              </div>
            </div>
            <figure className="support-visual">
              {content.skills.supportImageUrl && <img src={content.skills.supportImageUrl} alt={t(content.skills.supportImageAlt)} />}
            </figure>
          </div>
          <CustomFields fields={fieldsFor("skills")} language={language} className="section-custom-fields" />
        </section>

        <section className="education-section" id="education" aria-labelledby="education-title">
          <div className="education-header">
            <SectionLabel number="06" label={t(content.education.sectionLabel)} />
            <h2 id="education-title">{renderLines(t(content.education.title))}</h2>
            <GraduationCap className="education-icon" size={42} strokeWidth={1.4} aria-hidden="true" />
          </div>
          <div className="education-list">
            {content.education.entries.map((entry, index) => (
              <article key={entry.id}>
                <p className="year">{entry.year}</p>
                <div><h3>{t(entry.title)}</h3><p>{t(entry.info)}</p></div>
                <span>{String(index + 1).padStart(2, "0")}</span>
              </article>
            ))}
          </div>
          {certificates.length > 0 && <div className="certificate-area">
            <div className="certificate-area-head"><p>{t(content.education.certificatesTitle)}</p><a className="certificate-area-link" href="/certificates">{t(content.education.allCertificatesLabel)}<ArrowUpLeft size={15} aria-hidden="true" /></a><FileText size={19} /></div>
            <div className="certificate-grid">
              {certificates.slice(0, 4).map((certificate, index) => {
                const title = certificate.titleTranslations?.[language]?.trim() || certificate.title;
                const issuedBy = certificate.issuedByTranslations?.[language]?.trim() || certificate.issuedBy;
                return <article className="certificate-card" key={certificate.id}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div><h3>{title}</h3>{(issuedBy || certificate.year) && <p>{[issuedBy, certificate.year].filter(Boolean).join(" · ")}</p>}</div>
                  <a href={certificate.fileUrl} target="_blank" rel="noreferrer" download={certificate.fileUrl.startsWith("/") ? true : undefined}>{certificate.fileUrl.startsWith("/") ? t(content.education.certificateLinkLabel) : t(content.education.courseraLinkLabel)}<ArrowUpLeft size={15} /></a>
                </article>;
              })}
            </div>
          </div>}
          <CustomFields fields={fieldsFor("education")} language={language} className="section-custom-fields" />
        </section>

        <section className="contact-section" id="contact" aria-labelledby="contact-title">
          <div className="contact-orbit" aria-hidden="true"><span>{t(content.contact.stamp)}</span><i /><b>CONTACT</b></div>
          <div className="contact-copy">
            <p className="eyebrow"><Mail size={15} /> {t(content.contact.eyebrow)}</p>
            <h2 id="contact-title">{renderLines(t(content.contact.title))}</h2>
            <p>{t(content.contact.description)}</p>
          </div>
          <div className="contact-stack">
            <div className="contact-details">
              {content.contact.links.map(link => (
                <a href={link.href} key={link.id} {...(link.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
                  {contactIcons[link.icon] ?? contactIcons.link}
                  <span><small>{t(link.label)}</small><b dir="ltr">{link.value}</b></span>
                  <ArrowUpLeft size={18} />
                </a>
              ))}
              <div><MapPin size={19} /><span><small>{t(content.contact.locationLabel)}</small><b>{t(content.contact.locationValue)}</b></span></div>
            </div>
            <CustomFields fields={fieldsFor("contact")} language={language} className="contact-custom-fields" />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <p>{t(content.footer.copyright)}</p>
        <a href="#top">{t(content.footer.topLabel)} <span>↑</span></a>
        <p>{content.footer.note}</p>
      </footer>
      <CustomFields fields={fieldsFor("footer")} language={language} className="section-custom-fields" />
    </div>
  );
}
