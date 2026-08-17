/**
 * اتجاه التصميم: «دفتر المهندس» — ملف مهني تحريري عربي، بخط قياس نحاسي وبنية غير متماثلة.
 * القرار البصري: الصورة الشخصية دليل إنساني واضح بجانب سرد تقني منظم، لا خلفية نصية.
 */
import {
  ArrowDownLeft,
  ArrowUpLeft,
  BriefcaseBusiness,
  Code2,
  Database,
  Github,
  GraduationCap,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  ServerCog,
  Sparkles,
  UserRoundCheck,
} from "lucide-react";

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

const technicalSkills = ["Python", "PHP", "Java", "الخوارزميات", "Backend", "تحليل النظم", "الأنظمة المؤسسية", "الدعم الفني"];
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
            <p className="eyebrow"><Sparkles size={15} /> مهندس برمجيات · مطور مواقع وتطبيقات</p>
            <h1 id="hero-title">أصمّم أنظمةٍ<br />تعمل بوضوح.</h1>
            <p className="hero-description">
              مختار عبدالله أحمد البرتاني — مهندس برمجيات ومحلل نظم، أعمل حالياً في مركز EMC على تحويل احتياجات المؤسسات إلى حلول رقمية عملية ومنظمة، مع تركيز على الخوارزميات وتطوير الأنظمة الخلفية.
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
                  مهندس برمجيات حاصل على بكالوريوس علوم الحاسوب، أمتلك شغفاً وخبرة في تصميم وتطوير الأنظمة الداخلية للشركات، وأنظمة الموارد البشرية والأنظمة المصرفية والعقارية.
                </p>
                <p>
                  أوازن بين البرمجة وتحليل المتطلبات والدعم الفني وتدريب المستخدمين، لأقدّم حلولاً تقنية واضحة تساعد الفرق على العمل بكفاءة أكبر.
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
            <SectionLabel number="04" label="المسار المهني" />
            <h2 id="career-title">أدوار تجمع بين<br /><em>الدقة</em> وخدمة المستخدم.</h2>
          </div>
          <div className="career-list">
            <article className="career-item">
              <span className="career-code">A / الآن</span>
              <div><h3>مركز EMC</h3><p>العمل الحالي</p></div>
              <p className="career-note">أعمل حالياً ضمن مركز EMC، مساهماً في بيئة تقنية متخصصة.</p>
              <BriefcaseBusiness size={22} aria-hidden="true" />
            </article>
            <article className="career-item">
              <span className="career-code">A / 01</span>
              <div><h3>مسؤول إدخال بيانات</h3><p>منظمة اتحاد نساء اليمن</p></div>
              <p className="career-note">تنظيم البيانات ودعم تدفق المعلومات ضمن بيئة مؤسسية.</p>
              <BriefcaseBusiness size={22} aria-hidden="true" />
            </article>
            <article className="career-item">
              <span className="career-code">A / 02</span>
              <div><h3>دعم فني وتدريب مستخدمين</h3><p>خدمات وأنظمة الحاسوب</p></div>
              <p className="career-note">حل المشكلات، التعامل مع الاستفسارات، وتدريب المستخدمين والموظفين الجدد.</p>
              <ServerCog size={22} aria-hidden="true" />
            </article>
            <article className="career-item">
              <span className="career-code">A / 03</span>
              <div><h3>تصميم وحلول تقنية</h3><p>مشاريع مستقلة وتطبيقية</p></div>
              <p className="career-note">تصميم جرافيك باستخدام Adobe، وتركيب وصيانة كاميرات المراقبة في مدرسة خاصة.</p>
              <Sparkles size={22} aria-hidden="true" />
            </article>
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
              <div className="skill-cloud">
                {technicalSkills.map((skill, index) => <span className={index < 3 ? "featured-skill" : ""} key={skill}>{skill}</span>)}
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
          <div className="contact-details">
            <a href={profileLinks.github} target="_blank" rel="noreferrer"><Github size={19} /><span><small>GitHub</small><b dir="ltr">github.com/mr1is</b></span><ArrowUpLeft size={18} /></a>
            <a href={profileLinks.linkedin} target="_blank" rel="noreferrer"><Linkedin size={19} /><span><small>LinkedIn</small><b dir="ltr">Mokhtar Albartani</b></span><ArrowUpLeft size={18} /></a>
            <a href={profileLinks.instagram} target="_blank" rel="noreferrer"><Instagram size={19} /><span><small>Instagram</small><b dir="ltr">@mr1is</b></span><ArrowUpLeft size={18} /></a>
            <a href="mailto:mekhoo73@gmail.com"><Mail size={19} /><span><small>البريد الإلكتروني</small><b>mekhoo73@gmail.com</b></span><ArrowUpLeft size={18} /></a>
            <a href={profileLinks.whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={19} /><span><small>WhatsApp</small><b dir="ltr">+967 774 044 182</b></span><ArrowUpLeft size={18} /></a>
            <div><MapPin size={19} /><span><small>الموقع</small><b>صنعاء، اليمن</b></span></div>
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
