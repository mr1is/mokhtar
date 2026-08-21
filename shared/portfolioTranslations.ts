import type { PortfolioContent } from "./portfolioContent";

export type PortfolioLanguage = "ar" | "en";
export type SkillCategoryKey = "frontend" | "backend" | "database" | "frameworks" | "other";

export const englishPortfolioContent: PortfolioContent = {
  profile: {
    role: "Software Engineer · Technology and Technical Support Manager at EMC",
    heroTitle: "I design systems\nthat work clearly.",
    heroDescription: "Mokhtar Abdullah Ahmed Albartani is a software engineer focused on software development and database design. He currently leads technology and technical support at EMC, delivering practical digital solutions that support business and project growth.",
    city: "Sana'a, Yemen",
    portraitUrl: "/manus-storage/mokhtar-portrait_78f6c80c.jpg",
  },
  about: {
    kicker: "I think in systems and work with a designer's eye.",
    title: "Practical engineering\nwith visual thinking.",
    firstParagraph: "I am a software engineer with an academic background in Computer Science from Azal University for Science and Technology. I work on software development and database design, with experience delivering innovative and effective digital-system solutions.",
    secondParagraph: "I also bring over five years of online graphic-design experience, which has strengthened my creative and technical skills. I aim to unite software development and systems design to produce outcomes that support businesses and projects.",
  },
  project: {
    title: "Renewable-energy\nweather station.",
    description: "An integrated software system for a miniature weather station. It reads environmental data and presents it in a live interface, with a focus on clear and understandable information.",
    tags: ["IoT", "Python", "Sensors", "Data Display"],
  },
  skills: {
    programming: ["JavaScript", "TypeScript", "HTML", "CSS", "PHP", "Python", "Java", "C#", "C++", "SQL"],
    frameworks: ["Laravel", "Bootstrap"],
    technical: ["Software Development", "Database Design", "Systems Analysis", "Web Services", "Algorithms", "Backend Systems", "Networking", "CCTV Systems"],
    professional: ["Technical Support", "Problem Solving", "Operations Management", "User Training", "Communication", "Graphic Design"],
  },
  contact: {
    title: "Have a system\nthat needs structure?",
    description: "I welcome collaboration opportunities and technical discussions related to systems, websites, and application development.",
  },
  links: {
    github: "https://github.com/mr1is",
    linkedin: "https://www.linkedin.com/in/Mokhtar-Albartani-455975236",
    instagram: "https://www.instagram.com/mr1is",
    whatsapp: "https://wa.me/967774044182?text=Hello%20Mokhtar%2C%20I%20would%20like%20to%20get%20in%20touch.",
    outlook: "mikhw@outlook.sa",
    gmail: "mekhoo73@gmail.com",
    phone: "+967 774 044 182",
  },
  certificates: [],
  resume: null,
  customFields: [],
};

const frontendLanguages = ["HTML", "CSS", "JavaScript", "TypeScript"];
const backendLanguages = ["PHP", "Python", "Java", "C#", "C++"];
const databaseLanguages = ["SQL"];

export function getSkillCategories(skills: PortfolioContent["skills"]) {
  const categories: Array<{ key: SkillCategoryKey; items: string[] }> = [
    { key: "frontend", items: frontendLanguages.filter(item => skills.programming.includes(item)) },
    { key: "backend", items: backendLanguages.filter(item => skills.programming.includes(item)) },
    { key: "database", items: databaseLanguages.filter(item => skills.programming.includes(item)) },
    { key: "frameworks", items: skills.frameworks },
  ];
  const knownItems = new Set([...frontendLanguages, ...backendLanguages, ...databaseLanguages]);
  const otherItems = skills.programming.filter(item => !knownItems.has(item));

  if (otherItems.length) categories.push({ key: "other", items: otherItems });
  return categories.filter(category => category.items.length > 0);
}

export const portfolioUiCopy = {
  ar: {
    brandName: "مختار البرتاني", brandRole: "مهندس برمجيات", nav: ["نبذة", "المسار", "المهارات", "التعليم"],
    themeLight: "فاتح", themeDark: "ليلي", languageButton: "EN", languageTitle: "Switch to English", directContact: "تواصل مباشر",
    talk: "لنتحدث عن مشروعك", explore: "استكشف المسار المهني", resident: "مقيم في", footnote: ["من الفكرة إلى النظام", "حلول رقمية قابلة للتنفيذ"],
    about: { section: "النبذة", method: "منهجية عملية", flow: "تحليل ← تصميم ← تنفيذ", focus: "مجالات التركيز", web: "تطوير المواقع\nوالتطبيقات", systems: "الأنظمة\nالمؤسسية", support: "الدعم وتدريب\nالمستخدمين", framework: "إطار العمل" },
    project: { section: "تجربة مختارة", description: "مشروع يترجم الاهتمام بالأنظمة المتصلة والطاقة المستدامة إلى حل تطبيقي.", index: "01 / مشروع تطبيقي", tags: "سمات المشروع", caption: "حل هندسي قابل للتوسع" },
    career: { section: "الخبرات المهنية", title: "مسار متحرك،\nيبني الثقة بالنظام.", hint: "اختر أي بطاقة لاستكشاف الدور، نطاق العمل، والأثر التقني.", current: "العمل الحالي", partTime: "دوام جزئي", previous: "خبرة سابقة", multiple: "خبرات متعددة", now: "مارس 2026 — الآن", remote: "اليمن · عن بُعد", onsite: "اليمن · حضوري", institutional: "بيئة مؤسسية", dataFlow: "تنظيم وتدفق البيانات", practical: "حلول عملية", supportDesign: "دعم · تدريب · تصميم", emcSub: "Educational Mastar Central · مستقل", alsaifiSub: "alsaifi company · دوام جزئي", dataRole: "مسؤول إدخال بيانات", dataOrg: "منظمة اتحاد نساء اليمن", multiRole: "الدعم الفني والتدريب والحلول التقنية", multiSub: "خدمات وأنظمة الحاسوب · أعمال تطبيقية مستقلة", emcBrief: "إدارة العمليات التقنية والدعم عن بُعد لمركز Educational Mastar Central في اليمن، لضمان استمرارية الخدمة وكفاءة الأنظمة.", emcPoints: ["تقديم الدعم الفني وحل المشكلات التقنية المعقدة بكفاءة.", "التعاون مع فرق متعددة التخصصات لتحسين أداء البرمجيات وتجربة المستخدم.", "تطوير إجراءات استكشاف الأخطاء لتعزيز سرعة الاستجابة ورضا المستفيدين."], alsaifiBrief: "دور برمجي يركز على تطوير البرمجيات، وتصميم الأنظمة وقواعد البيانات بما يخدم احتياجات الأعمال.", dataBrief: "تنظيم البيانات ودعم تدفق المعلومات ضمن بيئة مؤسسية بهدف الوصول إلى بيانات أكثر موثوقية وسهولة في الاستخدام.", multiBrief: "حل المشكلات التقنية وتدريب المستخدمين، إلى جانب التصميم الجرافيكي وأعمال تقنية ميدانية مثل تركيب وصيانة كاميرات المراقبة." },
    skills: { section: "مجموعة الأدوات", title: "مهارات تخدم\nنظاماً أفضل.", technical: "التقنية", frontend: "الواجهات الأمامية", backend: "الواجهات الخلفية", database: "قواعد البيانات", frameworks: "أطر العمل", other: "لغات إضافية", systems: "الأنظمة والتقنيات", professional: "الإنسانية والمهنية" },
    education: { section: "التعليم", title: "معرفة أكاديمية\nتساند الممارسة.", university: "جامعة آزال للعلوم والتكنولوجيا", universityInfo: "كلية الحاسوب · بكالوريوس علوم الحاسوب", institute: "المعهد الأمريكي الفرنسي", instituteInfo: "دبلوم متوسط لغة إنجليزية ودبلوم سكرتارية", school: "مدرسة الثورة النموذجية", schoolInfo: "ثانوية عامة، القسم العلمي · معدل 83%" },
    contact: { eyebrow: "افتح مساحة للحوار", email: "البريد الإلكتروني", location: "الموقع", locationValue: "صنعاء، اليمن" },
    footer: { copyright: "© 2026 مختار عبدالله أحمد البرتاني", top: "العودة للأعلى" },
  },
  en: {
    brandName: "Mokhtar Albartani", brandRole: "Software Engineer", nav: ["About", "Experience", "Skills", "Education"],
    themeLight: "Light", themeDark: "Dark", languageButton: "ع", languageTitle: "التبديل إلى العربية", directContact: "Get in touch",
    talk: "Let's discuss your project", explore: "Explore my career path", resident: "Based in", footnote: ["From idea to system", "Practical digital solutions"],
    about: { section: "About", method: "Practical approach", flow: "Analyse → Design → Deliver", focus: "Focus areas", web: "Web & app\ndevelopment", systems: "Enterprise\nsystems", support: "Support & user\ntraining", framework: "Framework" },
    project: { section: "Selected work", description: "A project that turns an interest in connected systems and sustainable energy into an applied solution.", index: "01 / Applied project", tags: "Project attributes", caption: "A scalable engineering solution" },
    career: { section: "Professional experience", title: "A moving path,\nbuilding trust in systems.", hint: "Open any card to explore the role, scope of work, and technical impact.", current: "Current role", partTime: "Part-time", previous: "Previous experience", multiple: "Multiple experiences", now: "Mar 2026 — Present", remote: "Yemen · Remote", onsite: "Yemen · On-site", institutional: "Institutional environment", dataFlow: "Data organisation & flow", practical: "Practical solutions", supportDesign: "Support · Training · Design", emcSub: "Educational Mastar Central · Independent", alsaifiSub: "alsaifi company · Part-time", dataRole: "Data Entry Officer", dataOrg: "Yemen Women's Union Organisation", multiRole: "Technical Support, Training & Technology Solutions", multiSub: "Computer services & systems · Independent applied work", emcBrief: "Managing technical operations and remote support for Educational Mastar Central in Yemen to maintain service continuity and system efficiency.", emcPoints: ["Provide technical support and resolve complex technical issues efficiently.", "Collaborate with cross-functional teams to improve software performance and user experience.", "Develop troubleshooting procedures to improve response speed and beneficiary satisfaction."], alsaifiBrief: "A software role focused on software development and systems and database design in support of business needs.", dataBrief: "Organising data and supporting the flow of information in an institutional environment to make data more reliable and easier to use.", multiBrief: "Solving technical issues and training users, alongside graphic design and field work such as CCTV installation and maintenance." },
    skills: { section: "Toolkit", title: "Skills for\nbetter systems.", technical: "Technical", frontend: "Front-end", backend: "Back-end", database: "Databases", frameworks: "Frameworks", other: "Additional languages", systems: "Systems & technology", professional: "Professional" },
    education: { section: "Education", title: "Academic knowledge\nthat supports practice.", university: "Azal University for Science and Technology", universityInfo: "Faculty of Computing · BSc in Computer Science", institute: "American French Institute", instituteInfo: "Intermediate English diploma & secretarial diploma", school: "Al-Thawra Model School", schoolInfo: "General secondary education, science track · 83%" },
    contact: { eyebrow: "Start a conversation", email: "Email", location: "Location", locationValue: "Sana'a, Yemen" },
    footer: { copyright: "© 2026 Mokhtar Abdullah Ahmed Albartani", top: "Back to top" },
  },
} as const;
