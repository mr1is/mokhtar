export const customFieldTypes = ["text", "link", "file"] as const;
export const customFieldSections = ["hero", "about", "experience", "skills", "education", "contact"] as const;

export type CustomFieldType = (typeof customFieldTypes)[number];
export type CustomFieldSection = (typeof customFieldSections)[number];

/** نص محفوظ باللغتين للعرض وفق لغة الزائر. */
export type LocalizedText = {
  ar: string;
  en: string;
};

export type PortfolioCertificate = {
  id: string;
  title: string;
  titleTranslations?: LocalizedText;
  fileUrl: string;
  issuedBy?: string;
  issuedByTranslations?: LocalizedText;
  year?: string;
  contentType: "application/pdf" | "image/jpeg" | "image/png" | "image/webp";
};

export type PortfolioResume = {
  fileUrl: string;
  fileName: string;
  updatedAt: string;
};

export type PortfolioCustomField = {
  id: string;
  label: string;
  labelTranslations?: LocalizedText;
  type: CustomFieldType;
  value: string;
  valueTranslations?: LocalizedText;
  section: CustomFieldSection;
  position: number;
};

export type PortfolioContent = {
  profile: { role: string; heroTitle: string; heroDescription: string; city: string; portraitUrl: string };
  about: { kicker: string; title: string; firstParagraph: string; secondParagraph: string };
  project: { title: string; description: string; tags: string[] };
  skills: { programming: string[]; frameworks: string[]; technical: string[]; professional: string[] };
  contact: { title: string; description: string };
  links: { github: string; linkedin: string; instagram: string; whatsapp: string; outlook: string; gmail: string; phone: string };
  certificates: PortfolioCertificate[];
  resume: PortfolioResume | null;
  customFields: PortfolioCustomField[];
};

export const defaultPortfolioContent: PortfolioContent = {
  profile: {
    role: "مهندس برمجيات · مدير التقنية والدعم الفني في EMC",
    heroTitle: "أصمّم أنظمة\nتعمل بوضوح.",
    heroDescription: "مختار عبدالله أحمد البرتاني — مهندس برمجيات أعمل على تطوير البرمجيات وتصميم قواعد البيانات، وأدير حالياً التقنية والدعم الفني في مركز EMC؛ لأقدّم حلولاً رقمية فعّالة تدعم تطور الأعمال والمشاريع.",
    city: "صنعاء، اليمن",
    portraitUrl: "/assets/portfolio/mokhtar-portrait_78f6c80c.jpg",
  },
  about: {
    kicker: "أفكر من منظور النظام، وأعمل بعين المصمم.",
    title: "هندسة عملية\nبتفكير بصري.",
    firstParagraph: "أعمل كمهندس برمجيات، مع خلفية أكاديمية في علوم الحاسوب من جامعة آزال للعلوم والتكنولوجيا. أعمل حالياً على تطوير البرمجيات وتصميم قواعد البيانات، مع خبرة في تقديم حلول مبتكرة وفعالة للأنظمة الرقمية.",
    secondParagraph: "إلى جانب ذلك، لدي خبرة تزيد عن خمس سنوات كمصمم جرافيك مع عمل أونلاين؛ مما عزز مهاراتي الإبداعية والتقنية. أسعى إلى دمج تطوير البرمجيات وتصميم الأنظمة لتحقيق نتائج متميزة تدعم الأعمال والمشاريع.",
  },
  project: {
    title: "محطة مناخه\nللطاقة المتجددة.",
    description: "نظام برمجي متكامل لمحطة مناخه مصغّرة، يقرأ بيانات البيئة ويعرضها ضمن واجهة تتابع التحولات في الوقت الفعلي، مع تركيز على وضوح البيانات وسهولة فهمها.",
    tags: ["IoT", "Python", "Sensors", "Data Display"],
  },
  skills: {
    programming: ["JavaScript", "TypeScript", "HTML", "CSS", "PHP", "Python", "Java", "C#", "C++", "SQL"],
    frameworks: ["Laravel", "Bootstrap"],
    technical: ["تطوير البرمجيات", "تصميم قواعد البيانات", "تحليل الأنظمة", "خدمات الويب", "الخوارزميات", "الأنظمة الخلفية", "الشبكات", "كاميرات المراقبة"],
    professional: ["الدعم الفني", "حل المشكلات", "إدارة العمليات", "تدريب المستخدمين", "التواصل", "التصميم الجرافيكي"],
  },
  contact: {
    title: "هل لديك نظام\nيحتاج إلى ترتيب؟",
    description: "يسعدني استقبال فرص التعاون والنقاشات التقنية المتعلقة بتطوير الأنظمة والمواقع والتطبيقات.",
  },
  links: {
    github: "https://github.com/mr1is",
    linkedin: "https://www.linkedin.com/in/Mokhtar-Albartani-455975236",
    instagram: "https://www.instagram.com/mr1is",
    whatsapp: "https://wa.me/967774044182?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D9%8B%20%D9%85%D8%AE%D8%AA%D8%A7%D8%B1%D8%8C%20%D8%A3%D8%B1%D8%BA%D8%A8%20%D9%81%D9%8A%20%D8%A7%D9%84%D8%AA%D9%88%D8%A7%D8%B5%D9%84%20%D9%85%D8%B9%D9%83.",
    outlook: "mikhw@outlook.sa",
    gmail: "mekhoo73@gmail.com",
    phone: "+967 774 044 182",
  },
  certificates: [
    {
      id: "5c43c4c0-068b-49e3-b647-092378311183",
      title: "شهادة دورة: الإنترنت المظلم",
      titleTranslations: { ar: "شهادة دورة: الإنترنت المظلم", en: "Dark Web Course Certificate" },
      fileUrl: "/assets/portfolio/certificates/dark-web-course_e0ed5644.jpg",
      issuedBy: "العطاء الرقمية",
      issuedByTranslations: { ar: "العطاء الرقمية", en: "Digital Giving Initiative" },
      contentType: "image/jpeg",
    },
    {
      id: "b75310ac-3248-4b9b-98e2-52b5b6495010",
      title: "شهادة دورة: مهارات التصميم التعليمي",
      titleTranslations: {
        ar: "شهادة دورة: مهارات التصميم التعليمي",
        en: "Instructional Design Skills Course Certificate",
      },
      fileUrl: "/assets/portfolio/certificates/instructional-design_3933b681.jpg",
      issuedBy: "العطاء الرقمية",
      issuedByTranslations: { ar: "العطاء الرقمية", en: "Digital Giving Initiative" },
      contentType: "image/jpeg",
    },
  ],
  resume: {
    fileUrl: "/assets/portfolio/resume/Moktar_CV1.pdf",
    fileName: "Moktar_CV1.pdf",
    updatedAt: "2026-12-01T13:36:18.506Z",
  },
  customFields: [],
};
