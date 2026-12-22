import {
  defaultPortfolioContent,
  type LocalizedText,
  type PortfolioCertificate,
  type PortfolioResume,
} from "./portfolioContent";
import { englishPortfolioContent, getSkillCategories, portfolioUiCopy } from "./portfolioTranslations";
import { portfolioVisuals } from "./portfolioVisuals";
import { selectedProjects } from "./selectedProjects";

export type { LocalizedText };
export type Lang = "ar" | "en";
export const L = (ar: string, en = ar): LocalizedText => ({ ar, en });
export const lt = (value: LocalizedText | undefined, lang: Lang, fallback = "") =>
  value?.[lang]?.trim() || value?.ar?.trim() || value?.en?.trim() || fallback;

export const customFieldSections = [
  "hero", "about", "projects", "experience", "skills", "education", "contact", "footer",
] as const;
export type SiteCustomFieldSection = (typeof customFieldSections)[number];
export type SiteCustomField = {
  id: string;
  label: LocalizedText;
  type: "text" | "link" | "file" | "image";
  value: LocalizedText;
  section: SiteCustomFieldSection;
};

export type SiteProject = {
  id: string;
  featured: boolean;
  indexLabel: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  tags: string[];
  imageUrl: string;
  imageAlt: LocalizedText;
  caption: LocalizedText;
  liveUrl: string;
  privateRepo: boolean;
  extraFields: SiteCustomField[];
};

export type SiteExperience = {
  id: string;
  status: LocalizedText;
  role: LocalizedText;
  organization: LocalizedText;
  period: LocalizedText;
  location: LocalizedText;
  brief: LocalizedText;
  bullets: LocalizedText[];
  tags: string[];
  logoUrl: string;
  markText: string;
  open: boolean;
  extraFields: SiteCustomField[];
};

export type SiteCertificate = PortfolioCertificate & { hidden?: boolean };

export type SiteContent = {
  version: 1;
  identity: {
    siteName: LocalizedText;
    brandRole: LocalizedText;
    logoUrl: string;
    logoAlt: LocalizedText;
    faviconUrl: string;
    seoTitle: LocalizedText;
    seoDescription: LocalizedText;
  };
  nav: { id: string; label: LocalizedText; href: string }[];
  ui: {
    themeLight: LocalizedText;
    themeDark: LocalizedText;
    directContact: LocalizedText;
    certificatesNav: LocalizedText;
    homeNav: LocalizedText;
  };
  profile: {
    name: LocalizedText;
    role: LocalizedText;
    heroTitle: LocalizedText;
    heroDescription: LocalizedText;
    city: LocalizedText;
    portraitUrl: string;
    portraitAlt: LocalizedText;
    stamp: LocalizedText;
    residentLabel: LocalizedText;
    railLabel: string;
    footnote: LocalizedText[];
    primaryButton: { label: LocalizedText; href: string };
    secondaryButton: { label: LocalizedText; href: string };
    resumeLabel: LocalizedText;
  };
  about: {
    sectionLabel: LocalizedText;
    method: LocalizedText;
    flow: LocalizedText;
    kicker: LocalizedText;
    title: LocalizedText;
    firstParagraph: LocalizedText;
    secondParagraph: LocalizedText;
    focusLabel: LocalizedText;
    miniStats: { id: string; title: LocalizedText }[];
    blueprintUrl: string;
    blueprintAlt: LocalizedText;
    frameworkLabel: LocalizedText;
    frameworkValue: string;
  };
  projectsSection: {
    sectionLabel: LocalizedText;
    description: LocalizedText;
    moreTitle: LocalizedText;
    tagsLabel: LocalizedText;
    liveLabel: LocalizedText;
    privateLabel: LocalizedText;
  };
  projects: SiteProject[];
  experienceSection: { sectionLabel: LocalizedText; title: LocalizedText; hint: LocalizedText };
  experience: SiteExperience[];
  skills: {
    sectionLabel: LocalizedText;
    title: LocalizedText;
    technicalLabel: LocalizedText;
    systemsLabel: LocalizedText;
    professionalLabel: LocalizedText;
    categories: { id: string; title: LocalizedText; items: string[] }[];
    technical: LocalizedText[];
    professional: LocalizedText[];
    supportImageUrl: string;
    supportImageAlt: LocalizedText;
  };
  education: {
    sectionLabel: LocalizedText;
    title: LocalizedText;
    entries: { id: string; year: string; title: LocalizedText; info: LocalizedText }[];
    certificatesTitle: LocalizedText;
    allCertificatesLabel: LocalizedText;
    certificateLinkLabel: LocalizedText;
    courseraLinkLabel: LocalizedText;
  };
  certificateCategories: { key: string; title: LocalizedText }[];
  certificatesPage: {
    eyebrow: LocalizedText;
    title: LocalizedText;
    intro: LocalizedText;
    downloadAllLabel: LocalizedText;
    viewLabel: LocalizedText;
    courseraLabel: LocalizedText;
    downloadLabel: LocalizedText;
    verifyLabel: LocalizedText;
    emptyLabel: LocalizedText;
    manageNote: LocalizedText;
    manageLinkLabel: LocalizedText;
    backLabel: LocalizedText;
  };
  certificates: SiteCertificate[];
  resume: PortfolioResume | null;
  contact: {
    eyebrow: LocalizedText;
    title: LocalizedText;
    description: LocalizedText;
    stamp: LocalizedText;
    links: { id: string; label: LocalizedText; value: string; href: string; icon: string }[];
    locationLabel: LocalizedText;
    locationValue: LocalizedText;
  };
  footer: { copyright: LocalizedText; topLabel: LocalizedText; note: string };
  customFields: SiteCustomField[];
};

const ar = portfolioUiCopy.ar;
const en = portfolioUiCopy.en;
const pair = (a: string, e: string) => L(a, e);
const zipL = (a: string[], e: string[]) => a.map((value, i) => L(value, e[i] ?? value));

export function defaultSiteContent(): SiteContent {
  const d = defaultPortfolioContent;
  const e = englishPortfolioContent;
  const categories = getSkillCategories(d.skills).map(category => ({
    id: category.key,
    title: pair(ar.skills[category.key], en.skills[category.key]),
    items: [...category.items],
  }));
  return {
    version: 1,
    identity: {
      siteName: pair(ar.brandName, en.brandName),
      brandRole: pair(ar.brandRole, en.brandRole),
      logoUrl: portfolioVisuals.logo,
      logoAlt: pair("رمز علامة مختار البرتاني", "Mokhtar Albartani brand mark"),
      faviconUrl: "/assets/portfolio/mokhtar-m-pwa-192_77fa2378.png",
      seoTitle: pair(
        "مختار البرتاني | Mokhtar Al-Bartani — مهندس برمجيات",
        "Mokhtar Albartani — Software Engineer",
      ),
      seoDescription: pair(
        "الموقع الشخصي لمختار عبدالله أحمد البرتاني (Mokhtar Al-Bartani / Mokhtar Albartani)، مهندس برمجيات ومطور مواقع وتطبيقات ومحلل نظم، ومدير التقنية والدعم الفني في مركز EMC، صنعاء، اليمن.",
        "Personal website of Mokhtar Abdullah Ahmed Albartani, software engineer and Technology and Technical Support Manager at EMC, Sana'a, Yemen.",
      ),
    },
    nav: [
      { id: "about", label: pair(ar.nav[0], en.nav[0]), href: "#about" },
      { id: "experience", label: pair(ar.nav[1], en.nav[1]), href: "#experience" },
      { id: "skills", label: pair(ar.nav[2], en.nav[2]), href: "#skills" },
      { id: "education", label: pair(ar.nav[3], en.nav[3]), href: "#education" },
    ],
    ui: {
      themeLight: pair(ar.themeLight, en.themeLight),
      themeDark: pair(ar.themeDark, en.themeDark),
      directContact: pair(ar.directContact, en.directContact),
      certificatesNav: pair("الشهادات", "Certificates"),
      homeNav: pair("الرئيسية", "Home"),
    },
    profile: {
      name: pair("مختار عبدالله أحمد البرتاني", "Mokhtar Abdullah Ahmed Albartani"),
      role: pair(d.profile.role, e.profile.role),
      heroTitle: pair(d.profile.heroTitle, e.profile.heroTitle),
      heroDescription: pair(d.profile.heroDescription, e.profile.heroDescription),
      city: pair(d.profile.city, e.profile.city),
      portraitUrl: d.profile.portraitUrl,
      portraitAlt: pair("مختار عبدالله أحمد البرتاني", "Mokhtar Abdullah Ahmed Albartani"),
      stamp: pair("م.ب", "MA"),
      residentLabel: pair(ar.resident, en.resident),
      railLabel: "PROFILE / 2026",
      footnote: [pair(ar.footnote[0], en.footnote[0]), pair(ar.footnote[1], en.footnote[1])],
      primaryButton: { label: pair(ar.talk, en.talk), href: "#contact" },
      secondaryButton: { label: pair(ar.explore, en.explore), href: "#experience" },
      resumeLabel: pair("تنزيل السيرة الذاتية", "Download résumé"),
    },
    about: {
      sectionLabel: pair(ar.about.section, en.about.section),
      method: pair(ar.about.method, en.about.method),
      flow: pair(ar.about.flow, en.about.flow),
      kicker: pair(d.about.kicker, e.about.kicker),
      title: pair(d.about.title, e.about.title),
      firstParagraph: pair(d.about.firstParagraph, e.about.firstParagraph),
      secondParagraph: pair(d.about.secondParagraph, e.about.secondParagraph),
      focusLabel: pair(ar.about.focus, en.about.focus),
      miniStats: [
        { id: "web", title: pair(ar.about.web, en.about.web) },
        { id: "systems", title: pair(ar.about.systems, en.about.systems) },
        { id: "support", title: pair(ar.about.support, en.about.support) },
      ],
      blueprintUrl: portfolioVisuals.blueprint,
      blueprintAlt: pair("رسم تجريدي لنظام مؤسسي مترابط", "Abstract diagram of an interconnected enterprise system"),
      frameworkLabel: pair(ar.about.framework, en.about.framework),
      frameworkValue: "Systems / Thinking",
    },
    projectsSection: {
      sectionLabel: pair(ar.project.section, en.project.section),
      description: pair(ar.project.description, en.project.description),
      moreTitle: pair("مشاريع أخرى من GitHub", "More projects from GitHub"),
      tagsLabel: pair(ar.project.tags, en.project.tags),
      liveLabel: pair("الموقع الحي", "Live site"),
      privateLabel: pair("مستودع خاص", "Private repository"),
    },
    projects: [
      {
        id: "weather-station",
        featured: true,
        indexLabel: pair(ar.project.index, en.project.index),
        title: pair(d.project.title, e.project.title),
        description: pair(d.project.description, e.project.description),
        tags: [...d.project.tags],
        imageUrl: portfolioVisuals.weather,
        imageAlt: pair("تمثيل بصري لمحطة مناخه تعمل بالطاقة المتجددة", "Visual representation of a renewable-energy weather station"),
        caption: pair(ar.project.caption, en.project.caption),
        liveUrl: "",
        privateRepo: false,
        extraFields: [],
      },
      ...selectedProjects.map(project => ({
        id: project.id,
        featured: false,
        indexLabel: L("", ""),
        title: { ...project.title },
        description: { ...project.description },
        tags: [...project.tags],
        imageUrl: "",
        imageAlt: { ...project.title },
        caption: L("", ""),
        liveUrl: project.liveUrl ?? "",
        privateRepo: Boolean(project.privateRepo),
        extraFields: [],
      })),
    ],
    experienceSection: {
      sectionLabel: pair(ar.career.section, en.career.section),
      title: pair(ar.career.title, en.career.title),
      hint: pair(ar.career.hint, en.career.hint),
    },
    experience: [
      {
        id: "emc",
        status: pair(ar.career.current, en.career.current),
        role: L("Technical Support Manager"),
        organization: pair(ar.career.emcSub, en.career.emcSub),
        period: pair(ar.career.now, en.career.now),
        location: pair(ar.career.remote, en.career.remote),
        brief: pair(ar.career.emcBrief, en.career.emcBrief),
        bullets: zipL([...ar.career.emcPoints], [...en.career.emcPoints]),
        tags: ["Remote Support", "Operations", "UX"],
        logoUrl: portfolioVisuals.emcLogo,
        markText: "EMC",
        open: true,
        extraFields: [],
      },
      {
        id: "alsaifi",
        status: pair(ar.career.partTime, en.career.partTime),
        role: L("Software Engineer | Systems & Database Designer"),
        organization: pair(ar.career.alsaifiSub, en.career.alsaifiSub),
        period: pair("ديسمبر 2025 — الآن", "Dec 2025 — Present"),
        location: pair(ar.career.onsite, en.career.onsite),
        brief: pair(ar.career.alsaifiBrief, en.career.alsaifiBrief),
        bullets: [],
        tags: ["Software Development", "Systems Design", "Databases"],
        logoUrl: "",
        markText: "</>",
        open: false,
        extraFields: [],
      },
      {
        id: "data-entry",
        status: pair(ar.career.previous, en.career.previous),
        role: pair(ar.career.dataRole, en.career.dataRole),
        organization: pair(ar.career.dataOrg, en.career.dataOrg),
        period: pair(ar.career.institutional, en.career.institutional),
        location: pair(ar.career.dataFlow, en.career.dataFlow),
        brief: pair(ar.career.dataBrief, en.career.dataBrief),
        bullets: [],
        tags: [],
        logoUrl: "",
        markText: "▦",
        open: false,
        extraFields: [],
      },
      {
        id: "multi",
        status: pair(ar.career.multiple, en.career.multiple),
        role: pair(ar.career.multiRole, en.career.multiRole),
        organization: pair(ar.career.multiSub, en.career.multiSub),
        period: pair(ar.career.practical, en.career.practical),
        location: pair(ar.career.supportDesign, en.career.supportDesign),
        brief: pair(ar.career.multiBrief, en.career.multiBrief),
        bullets: [],
        tags: ["Technical Support", "Training", "Graphic Design"],
        logoUrl: "",
        markText: "⚙",
        open: false,
        extraFields: [],
      },
    ],
    skills: {
      sectionLabel: pair(ar.skills.section, en.skills.section),
      title: pair(ar.skills.title, en.skills.title),
      technicalLabel: pair(ar.skills.technical, en.skills.technical),
      systemsLabel: pair(ar.skills.systems, en.skills.systems),
      professionalLabel: pair(ar.skills.professional, en.skills.professional),
      categories,
      technical: zipL(d.skills.technical, e.skills.technical),
      professional: zipL(d.skills.professional, e.skills.professional),
      supportImageUrl: portfolioVisuals.support,
      supportImageAlt: pair("رسم تجريدي لدعم المستخدمين وتدريبهم", "Abstract illustration of user support and training"),
    },
    education: {
      sectionLabel: pair(ar.education.section, en.education.section),
      title: pair(ar.education.title, en.education.title),
      entries: [
        { id: "university", year: "2022 — 2026", title: pair(ar.education.university, en.education.university), info: pair(ar.education.universityInfo, en.education.universityInfo) },
        { id: "institute", year: "2015 — 2016", title: pair(ar.education.institute, en.education.institute), info: pair(ar.education.instituteInfo, en.education.instituteInfo) },
        { id: "school", year: "2015 — 2016", title: pair(ar.education.school, en.education.school), info: pair(ar.education.schoolInfo, en.education.schoolInfo) },
      ],
      certificatesTitle: pair("الشهادات والوثائق", "Certificates & documents"),
      allCertificatesLabel: pair("كل الشهادات", "All certificates"),
      certificateLinkLabel: pair("عرض / تنزيل", "Open / Download"),
      courseraLinkLabel: pair("عرض على Coursera", "View on Coursera"),
    },
    certificateCategories: [
      { key: "coursera", title: pair("شهادات Coursera", "Coursera certificates") },
      { key: "emc-english", title: pair("معهد EMC للغة الإنجليزية", "EMC English Institute") },
      { key: "shiraa", title: pair("شِراع 2026", "Shiraa 2026") },
      { key: "attaa", title: pair("العطاء الرقمية", "Digital Giving Initiative") },
      { key: "workshops", title: pair("شهادات الورش", "Workshop certificates") },
    ],
    certificatesPage: {
      eyebrow: pair("الشهادات والوثائق", "Certificates & documents"),
      title: pair("شهاداتي", "My certificates"),
      intro: pair(
        "كل الشهادات المنشورة ({count}) في مكان واحد، مجمعة بأقسامها، للعرض أو التنزيل.",
        "All published certificates ({count}) in one place, grouped by section, to view or download.",
      ),
      downloadAllLabel: pair("تنزيل الكل", "Download all"),
      viewLabel: pair("عرض", "View"),
      courseraLabel: pair("عرض على Coursera", "View on Coursera"),
      downloadLabel: pair("تنزيل", "Download"),
      verifyLabel: pair("التحقق", "Verify"),
      emptyLabel: pair("لا توجد شهادات منشورة بعد.", "No certificates published yet."),
      manageNote: pair("إضافة شهادة جديدة تتم من ", "New certificates are added from the "),
      manageLinkLabel: pair("صفحة الإدارة", "management page"),
      backLabel: pair("العودة للرئيسية", "Back to home"),
    },
    certificates: d.certificates.map(certificate => ({ ...certificate })),
    resume: d.resume ? { ...d.resume } : null,
    contact: {
      eyebrow: pair(ar.contact.eyebrow, en.contact.eyebrow),
      title: pair(d.contact.title, e.contact.title),
      description: pair(d.contact.description, e.contact.description),
      stamp: pair("م.ب", "MA"),
      links: [
        { id: "github", label: L("GitHub"), value: "github.com/mr1is", href: d.links.github, icon: "github" },
        { id: "linkedin", label: L("LinkedIn"), value: "Mokhtar Albartani", href: d.links.linkedin, icon: "linkedin" },
        { id: "instagram", label: L("Instagram"), value: "@mr1is", href: d.links.instagram, icon: "instagram" },
        { id: "outlook", label: L("Outlook"), value: d.links.outlook, href: `mailto:${d.links.outlook}`, icon: "mail" },
        { id: "gmail", label: pair(ar.contact.email, en.contact.email), value: d.links.gmail, href: `mailto:${d.links.gmail}`, icon: "mail" },
        { id: "whatsapp", label: L("WhatsApp"), value: d.links.phone, href: d.links.whatsapp, icon: "whatsapp" },
      ],
      locationLabel: pair(ar.contact.location, en.contact.location),
      locationValue: pair(ar.contact.locationValue, en.contact.locationValue),
    },
    footer: {
      copyright: pair(ar.footer.copyright, en.footer.copyright),
      topLabel: pair(ar.footer.top, en.footer.top),
      note: "Arabic / English",
    },
    customFields: [],
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/** دمج عميق: المحفوظ يعلو الافتراضي، والقوائم المحفوظة تُستخدم كما هي. */
export function mergeSiteContent(saved: unknown): SiteContent {
  const defaults = defaultSiteContent();
  if (!isObject(saved)) return defaults;
  const merge = (base: any, next: any): any => {
    if (Array.isArray(next)) return next;
    if (isObject(base) && isObject(next)) {
      const out: Record<string, unknown> = { ...base };
      for (const [key, value] of Object.entries(next)) out[key] = merge(base[key], value);
      return out;
    }
    return next === undefined ? base : next;
  };
  const merged = merge(defaults, saved) as SiteContent;
  merged.version = 1;
  return merged;
}
