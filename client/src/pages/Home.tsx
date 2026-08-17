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
  Github,
  GraduationCap,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Headphones,
  Send,
  ServerCog,
  Sparkles,
  UserRoundCheck,
} from "lucide-react";
import { FormEvent, useEffect } from "react";
import { buildContactMailto } from "../lib/contactMail";

const portraitUrl = "/manus-storage/mokhtar-portrait_78f6c80c.jpg";
const profileLinks = {
  github: "https://github.com/mr1is",
  linkedin: "https://www.linkedin.com/in/%F0%9D%90%8C%F0%9D%90%A8%F0%9D%90%A4%F0%9D%90%A1%F0%9D%90%AD%F0%9D%90%9A%F0%9D%90%AB-%F0%9D%90%80%F0%9D%90%A5%F0%9D%90%9B%F0%9D%90%9A%F0%9D%90%AB%F0%9D%90%AD%F0%9D%90%9A%F0%9D%90%A7%F0%9D%90%A2-455975236?utm_source=share_via&utm_content=profile&utm_medium=member_android",
  instagram: "https://www.instagram.com/mr1is?igsh=MXViejgwcnptMXVmag==",
  whatsapp: "https://wa.me/967774044182?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D9%8B%20%D9%85%D8%AE%D8%AA%D8%A7%D8%B1%D8%8C%20%D8%A7%D8%B7%D9%84%D8%B9%D8%AA%20%D8%B9%D9%84%D9%89%20%D8%A8%D9%88%D8%B1%D8%AA%D9%81%D9%88%D9%84%D9%8A%D9%88%D9%83%20%D9%88%D8%A3%D8%B1%D8%BA%D8%A8%20%D9%81%D9%8A%20%D8%A7%D9%84%D8%AA%D9%88%D8%A7%D8%B5%D9%84%20%D9%85%D8%B9%D9%83%20%D8%A8%D8%AE%D8%B5%D9%88%D8%B5%20%D9%81%D8%B1%D8%B5%D8%A9%20%D8%AA%D8%B9%D8%A7%D9%88%D9%86.",
};
const assets = {
  logo: "/manus-storage/mokhtar-logo_907dba07.png",
  blueprint: "/manus-storage/systems-blueprint_653dbdba.png",
  weather: "/manus-storage/weather-station_fc2894df.png",
  support: "/manus-storage/human-centered-support_f95f61e3.png",
  grid: "/manus-storage/engineering-grid_8e87ce6a.png",
};

const programmingLanguages = ["Python", "PHP", "Java"];
const technicalSkills = ["الخوارزميات", "Backend", "تحليل النظم", "الأنظمة المؤسسية", "الدعم الفني"];
const professionalSkills = ["حل المشكلات", "التواصل الفعال", "إدارة الوقت", "المرونة والتكيف", "العمل تحت الضغط", "تدريب المستخدمين"];

const navItems = [
  ["نبذة", "#about"],
  ["المسار", "#experience"],
  ["المهارات", "#skills"],
  ["التعليم", "#education"],
];

function SectionLabel({ number, label }: { number: string; label: string }) {
  return (
    <div className="section-label" aria-label={`القسم ${number}: ${label}`}>
      <span>{number}</span>
      <i />
      <p>{label}</p>
    </div>
  );
}

export default function Home() {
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

  const handleContactSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    window.location.href = buildContactMailto({ name, email, message });
  };

  return (
    <div className="portfolio-shell" dir="rtl">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="العودة إلى بداية الصفحة">
          <img src={assets.logo} alt="رمز علامة مختار البرتاني" />
          <span>
            <b>مختار البرتاني</b>
            <small>Software Engineer</small>
          </span>
        </a>

        <nav aria-label="التنقل الرئيسي">
          {navItems.map(([label, href]) => (
            <a href={href} key={href}>{label}</a>
          ))}
        </nav>

        <a className="header-contact" href="#contact">
          <span>تواصل مباشر</span>
          <ArrowUpLeft size={16} strokeWidth={2.2} />
        </a>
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
            <p className="eyebrow"><Sparkles size={15} /> مهندس برمجيات · مدير دعم فني</p>
            <h1 id="hero-title">أصمّم أنظمةٍ<br />تعمل بوضوح.</h1>
            <p className="hero-description">
              مختار عبدالله أحمد البرتاني — مهندس برمجيات أعمل على تطوير البرمجيات وتصميم قواعد البيانات، وأدير حالياً الدعم الفني في مركز EMC؛ لأقدّم حلولاً رقمية فعّالة تدعم تطور الأعمال والمشاريع.
            </p>
            <div className="hero-actions">
              <a className="button-primary" href="#contact">
                لنتحدث عن مشروعك <ArrowDownLeft size={18} />
              </a>
              <a className="text-link" href="#experience">استكشف المسار المهني <span>←</span></a>
            </div>
          </div>

          <div className="hero-portrait reveal reveal-delay">
            <div className="portrait-frame">
              <img src={portraitUrl} alt="مختار عبدالله أحمد البرتاني" />
              <div className="portrait-stamp"><span>م.ب</span><i>·</i><b>01</b></div>
            </div>
            <p className="portrait-caption"><span>مقيم في</span> صنعاء، اليمن <i /></p>
          </div>

          <div className="hero-footnote">
            <span>من الفكرة إلى النظام</span>
            <i />
            <span>حلول رقمية قابلة للتنفيذ</span>
          </div>
        </section>

        <section className="about-section" id="about" aria-labelledby="about-title">
          <div className="number-watermark" aria-hidden="true">02</div>
          <div className="wide-layout">
            <aside className="side-meta">
              <SectionLabel number="02" label="النبذة" />
              <p>منهجية عملية</p>
              <span>تحليل → تصميم → تنفيذ</span>
            </aside>
            <div className="about-content">
              <p className="intro-kicker">مختصر مهني</p>
              <h2 id="about-title">تقنية منضبطة،<br />وقيمة ملموسة للفريق.</h2>
              <div className="about-columns">
                <p>
                  أعمل كمهندس برمجيات، مع خلفية أكاديمية في علوم الحاسوب من جامعة آزال للعلوم والتكنولوجيا. أركز على تطوير البرمجيات وتصميم قواعد البيانات، وتقديم حلول مبتكرة وفعالة للأنظمة الرقمية.
                </p>
                <p>
                  أمتلك خبرة تزيد على خمس سنوات في التصميم الجرافيكي والعمل عن بُعد، ما عزّز مهاراتي الإبداعية والتقنية. أسعى إلى دمج تطوير البرمجيات وتصميم الأنظمة لتحقيق نتائج متميزة تدعم الأعمال والمشاريع.
                </p>
              </div>
              <div className="mini-stats" aria-label="مجالات التركيز">
                <div><Code2 size={20} /><span>تطوير المواقع<br />والتطبيقات</span></div>
                <div><Database size={20} /><span>الأنظمة<br />المؤسسية</span></div>
                <div><UserRoundCheck size={20} /><span>الدعم وتدريب<br />المستخدمين</span></div>
              </div>
            </div>
            <figure className="blueprint-card">
              <img src={assets.blueprint} alt="رسم تجريدي لنظام مؤسسي مترابط" />
              <figcaption><span>إطار العمل</span><b>Systems / Thinking</b></figcaption>
            </figure>
          </div>
        </section>

        <section className="project-section" id="experience" aria-labelledby="project-title">
          <div className="project-heading">
            <SectionLabel number="03" label="تجربة مختارة" />
            <p>مشروع يترجم الاهتمام بالأنظمة المتصلة والطاقة المستدامة إلى حل تطبيقي.</p>
          </div>
          <article className="featured-project">
            <div className="project-copy">
              <span className="project-index">01 / مشروع تطبيقي</span>
              <h2 id="project-title">نظام محطة مناخية<br />للطاقة المتجددة</h2>
              <p>
                إنشاء نظام لمحطة مناخية للطاقة الكهربائية بالطاقة المتجددة؛ مشروع موثق وموجّه لاحتياج سوق العمل.
              </p>
              <div className="project-tags" aria-label="سمات المشروع">
                <span>أنظمة متصلة</span><span>طاقة متجددة</span><span>توثيق</span>
              </div>
            </div>
            <figure className="project-visual">
              <img src={assets.weather} alt="تمثيل بصري لمحطة مناخية تعمل بالطاقة المتجددة" />
              <figcaption><i /> حل هندسي قابل للتوسع</figcaption>
            </figure>
          </article>
        </section>

        <section className="career-section" aria-labelledby="career-title">
          <div className="career-title-block">
            <SectionLabel number="04" label="الخبرات المهنية" />
            <h2 id="career-title">مسار متحرك،<br />يبني <em>الثقة</em> بالنظام.</h2>
            <p className="experience-hint">اختر أي بطاقة لاستكشاف الدور، نطاق العمل، والأثر التقني.</p>
            <div className="career-rail" aria-hidden="true"><span>NOW</span><i /><b>2026</b></div>
          </div>
          <div className="experience-list">
            <details className="experience-card current" open>
              <summary>
                <span className="experience-status"><i />العمل الحالي</span>
                <span className="experience-mark">EMC</span>
                <span className="experience-role"><b>Technical Support Manager</b><small>Educational Mastar Central · مستقل</small></span>
                <span className="experience-time"><b>مارس 2026 — الآن</b><small>اليمن · عن بُعد</small></span>
                <ChevronDown aria-hidden="true" />
              </summary>
              <div className="experience-detail">
                <div className="experience-brief"><Headphones size={22} /><p>إدارة العمليات التقنية والدعم عن بُعد لمركز Educational Mastar Central في اليمن، لضمان استمرارية الخدمة وكفاءة الأنظمة.</p></div>
                <ul>
                  <li>تقديم الدعم الفني وحل المشكلات التقنية المعقدة بكفاءة.</li>
                  <li>التعاون مع فرق متعددة التخصصات لتحسين أداء البرمجيات وتجربة المستخدم.</li>
                  <li>تطوير إجراءات استكشاف الأخطاء لتعزيز سرعة الاستجابة ورضا المستفيدين.</li>
                </ul>
                <div className="experience-tags"><span>Remote Support</span><span>Operations</span><span>UX</span></div>
              </div>
            </details>

            <details className="experience-card">
              <summary>
                <span className="experience-status">دوام جزئي</span>
                <span className="experience-mark muted-mark"><Code2 size={21} /></span>
                <span className="experience-role"><b>Software Engineer | Systems &amp; Database Designer</b><small>alsaifi company · دوام جزئي</small></span>
                <span className="experience-time"><b>ديسمبر 2025 — الآن</b><small>اليمن · حضوري</small></span>
                <ChevronDown aria-hidden="true" />
              </summary>
              <div className="experience-detail">
                <div className="experience-brief"><Database size={22} /><p>دور برمجي يركز على تطوير البرمجيات، وتصميم الأنظمة وقواعد البيانات بما يخدم احتياجات الأعمال.</p></div>
                <div className="experience-tags"><span>Software Development</span><span>Systems Design</span><span>Databases</span></div>
              </div>
            </details>

            <details className="experience-card">
              <summary>
                <span className="experience-status">خبرة سابقة</span>
                <span className="experience-mark muted-mark"><BriefcaseBusiness size={21} /></span>
                <span className="experience-role"><b>مسؤول إدخال بيانات</b><small>منظمة اتحاد نساء اليمن</small></span>
                <span className="experience-time"><b>بيئة مؤسسية</b><small>تنظيم وتدفق البيانات</small></span>
                <ChevronDown aria-hidden="true" />
              </summary>
              <div className="experience-detail">
                <div className="experience-brief"><BriefcaseBusiness size={22} /><p>تنظيم البيانات ودعم تدفق المعلومات ضمن بيئة مؤسسية بهدف الوصول إلى بيانات أكثر موثوقية وسهولة في الاستخدام.</p></div>
              </div>
            </details>

            <details className="experience-card">
              <summary>
                <span className="experience-status">خبرات متعددة</span>
                <span className="experience-mark muted-mark"><ServerCog size={21} /></span>
                <span className="experience-role"><b>الدعم الفني والتدريب والحلول التقنية</b><small>خدمات وأنظمة الحاسوب · أعمال تطبيقية مستقلة</small></span>
                <span className="experience-time"><b>حلول عملية</b><small>دعم · تدريب · تصميم</small></span>
                <ChevronDown aria-hidden="true" />
              </summary>
              <div className="experience-detail">
                <div className="experience-brief"><Sparkles size={22} /><p>حل المشكلات التقنية وتدريب المستخدمين، إلى جانب التصميم الجرافيكي وأعمال تقنية ميدانية مثل تركيب وصيانة كاميرات المراقبة.</p></div>
                <div className="experience-tags"><span>Technical Support</span><span>Training</span><span>Graphic Design</span></div>
              </div>
            </details>
          </div>
        </section>

        <section className="skills-section" id="skills" aria-labelledby="skills-title">
          <div className="skills-head">
            <SectionLabel number="05" label="مجموعة الأدوات" />
            <h2 id="skills-title">مهارات تخدم<br />نظاماً أفضل.</h2>
          </div>
          <div className="skills-main">
            <div className="skill-group">
              <p className="skill-label">التقنية</p>
              <div className="language-strip" aria-label="لغات البرمجة">
                <span>لغات البرمجة</span>
                <div>{programmingLanguages.map((language) => <b key={language} dir="ltr">{language}</b>)}</div>
              </div>
              <div className="skill-cloud">
                {technicalSkills.map((skill, index) => <span className={index < 2 ? "featured-skill" : ""} key={skill}>{skill}</span>)}
              </div>
            </div>
            <div className="skill-group human-skills">
              <p className="skill-label">الإنسانية والمهنية</p>
              <div className="skill-list">
                {professionalSkills.map((skill, index) => <p key={skill}><b>{String(index + 1).padStart(2, "0")}</b>{skill}</p>)}
              </div>
            </div>
            <figure className="support-visual">
              <img src={assets.support} alt="رسم تجريدي لدعم المستخدمين وتدريبهم" />
            </figure>
          </div>
        </section>

        <section className="education-section" id="education" aria-labelledby="education-title">
          <div className="education-header">
            <SectionLabel number="06" label="التعليم" />
            <h2 id="education-title">معرفة أكاديمية<br />تساند الممارسة.</h2>
            <GraduationCap className="education-icon" size={42} strokeWidth={1.4} aria-hidden="true" />
          </div>
          <div className="education-list">
            <article>
              <p className="year">2022 — 2026</p>
              <div><h3>جامعة آزال للعلوم والتكنولوجيا</h3><p>كلية الحاسوب · بكالوريوس علوم الحاسوب</p></div>
              <span>01</span>
            </article>
            <article>
              <p className="year">2015 — 2016</p>
              <div><h3>المعهد الأمريكي الفرنسي</h3><p>دبلوم متوسط لغة إنجليزية ودبلوم سكرتارية</p></div>
              <span>02</span>
            </article>
            <article>
              <p className="year">2015 — 2016</p>
              <div><h3>مدرسة الثورة النموذجية</h3><p>ثانوية عامة، القسم العلمي · معدل 83%</p></div>
              <span>03</span>
            </article>
          </div>
        </section>

        <section className="contact-section" id="contact" aria-labelledby="contact-title">
          <div className="contact-orbit" aria-hidden="true"><span>م.ب</span><i /><b>CONTACT</b></div>
          <div className="contact-copy">
            <p className="eyebrow"><Mail size={15} /> افتح مساحة للحوار</p>
            <h2 id="contact-title">هل لديك نظام<br />يحتاج إلى ترتيب؟</h2>
            <p>يسعدني استقبال فرص التعاون والنقاشات التقنية المتعلقة بتطوير الأنظمة والمواقع والتطبيقات.</p>
          </div>
          <div className="contact-stack">
            <form className="contact-form" onSubmit={handleContactSubmit}>
              <div className="form-heading"><span>01 / رسالة جديدة</span><b>أرسل رسالة عبر البريد</b></div>
              <div className="form-row">
                <label className="contact-field"><span>الاسم</span><input name="name" type="text" autoComplete="name" placeholder="اسمك الكامل" required /></label>
                <label className="contact-field"><span>بريدك الإلكتروني</span><input name="email" type="email" autoComplete="email" dir="ltr" placeholder="name@email.com" required /></label>
              </div>
              <label className="contact-field"><span>الرسالة</span><textarea name="message" rows={4} placeholder="كيف يمكنني مساعدتك؟" required /></label>
              <button className="contact-submit" type="submit"><span>جهّز رسالة البريد</span><Send size={16} aria-hidden="true" /></button>
              <p className="form-note">سيُفتح تطبيق البريد في جهازك برسالة موجهة إلى مختار عبر Outlook أو أي تطبيق بريد متاح.</p>
            </form>
            <div className="contact-details">
              <a href={profileLinks.github} target="_blank" rel="noreferrer"><Github size={19} /><span><small>GitHub</small><b dir="ltr">github.com/mr1is</b></span><ArrowUpLeft size={18} /></a>
              <a href={profileLinks.linkedin} target="_blank" rel="noreferrer"><Linkedin size={19} /><span><small>LinkedIn</small><b dir="ltr">Mokhtar Albartani</b></span><ArrowUpLeft size={18} /></a>
              <a href={profileLinks.instagram} target="_blank" rel="noreferrer"><Instagram size={19} /><span><small>Instagram</small><b dir="ltr">@mr1is</b></span><ArrowUpLeft size={18} /></a>
              <a href="mailto:mikhw@outlook.sa"><Mail size={19} /><span><small>Outlook</small><b dir="ltr">mikhw@outlook.sa</b></span><ArrowUpLeft size={18} /></a>
              <a href="mailto:mekhoo73@gmail.com"><Mail size={19} /><span><small>البريد الإلكتروني</small><b>mekhoo73@gmail.com</b></span><ArrowUpLeft size={18} /></a>
              <a href={profileLinks.whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={19} /><span><small>WhatsApp</small><b dir="ltr">+967 774 044 182</b></span><ArrowUpLeft size={18} /></a>
              <div><MapPin size={19} /><span><small>الموقع</small><b>صنعاء، اليمن</b></span></div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <p>© 2026 مختار عبدالله أحمد البرتاني</p>
        <a href="#top">العودة للأعلى <span>↑</span></a>
        <p>Arabic / English</p>
      </footer>
    </div>
  );
}
