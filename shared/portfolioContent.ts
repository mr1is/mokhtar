export const customFieldTypes = ["text", "link", "file"] as const;
export const customFieldSections = ["hero", "about", "experience", "skills", "education", "contact"] as const;
export type CustomFieldType = (typeof customFieldTypes)[number];
export type CustomFieldSection = (typeof customFieldSections)[number];

/** نص محفوظ باللغتين للعرض وفق لغة الزائر. */
export type LocalizedText = {
  ar: string;
  en: string;
};

export type CertificateCategory = "coursera" | "emc-english" | "shiraa" | "attaa" | "workshops";

export type PortfolioCertificate = {
  id: string;
  category?: CertificateCategory;
  verifyUrl?: string;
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
    linkedin: "https://www.linkedin.com/in/mr1is",
    instagram: "https://www.instagram.com/mr1is",
    whatsapp: "https://wa.me/967774044182?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D9%8B%20%D9%85%D8%AE%D8%AA%D8%A7%D8%B1%D8%8C%20%D8%A3%D8%B1%D8%BA%D8%A8%20%D9%81%D9%8A%20%D8%A7%D9%84%D8%AA%D9%88%D8%A7%D8%B5%D9%84%20%D9%85%D8%B9%D9%83.",
    outlook: "mikhw@outlook.sa",
    gmail: "mekhoo73@gmail.com",
    phone: "+967 774 044 182",
  },
  certificates: [
    {
      id: "coursera-introduction-to-ai",
      category: "coursera",
      title: "Introduction to AI",
      titleTranslations: { ar: "Introduction to AI", en: "Introduction to AI" },
      fileUrl: "https://link.coursera.org/f/a/-sHVPfBEbsbKoU1yvKXD-A~~/AAQRxRA~/bkDXMbFGQfLSMAQhHQq1Y0QPU8CXiLwuTM5GYzUZ99Lm9qaTQhYzXzl8Il5pm5cVCbaJo3IQOaSv9g0e7LZeqbFcoSAqKuHf3cLkUOGvl_UOBxBcz1BQdTB4sVaYnzKwAqJw3VrbEGm-Ry2xrk2koFxx3K2JpaKxTWeT5xt8TDrY-ZLwiMN98ysnltQOi_nxjFzGIWJPa_CJUXo3FbYUDJuUu3fz9rn0RghMT0lM39k~",
      issuedBy: "Coursera",
      issuedByTranslations: { ar: "Coursera", en: "Coursera" },
      year: "2026",
      contentType: "application/pdf",
    },
    {
      id: "coursera-maximize-productivity-ai",
      category: "coursera",
      title: "Maximize Productivity With AI Tools",
      titleTranslations: { ar: "Maximize Productivity With AI Tools", en: "Maximize Productivity With AI Tools" },
      fileUrl: "https://link.coursera.org/f/a/9nb_aUASugonia8s7-Lxmg~~/AAQRxRA~/9dZdpKUHDMge3av2gDSVOQ8Gdl9QKuNIGjL4kTPdsX-8ITynaNIxmWa7UQLpZ__Ql1PAoEZP4_8bnJ5Qs4jXJNTvn5NE8QadZAdyAhWi6D2pm9oRb0YGZ3wIylk_6ORF7I6F9V4vtDbdz-3SEJaYwz3DLwneoNNxCJFMMxSjKpGolxx6PFpeQbpggYadzFEOTmBWd2wYiHIWP7B6oSbDzIDOeYC9CNkneB7WeQGz1UE~",
      issuedBy: "Coursera",
      issuedByTranslations: { ar: "Coursera", en: "Coursera" },
      year: "2026",
      contentType: "application/pdf",
    },
    {
      id: "coursera-discover-art-of-prompting",
      category: "coursera",
      title: "Discover the Art of Prompting",
      titleTranslations: { ar: "Discover the Art of Prompting", en: "Discover the Art of Prompting" },
      fileUrl: "https://link.coursera.org/f/a/t7h_iassczQzihxw6PC6MA~~/AAQRxRA~/mDPnPtdZorl8aMGjQo5-S_kESIIiH08k1LsoiCDyvaMOwUKUgzjZoEuPvPKPSXupoRBQQDTShxbCNSk9K1HHWvk6TNOHYdn81XLgVt0ocWHRQrrs1Cm2gJ6v4x1vQWxSsWh_ypsqx8aSPb5plLs9HeOQT7jFMbPKGgzzXNGl3EDf2og9c4zoyyPscHHH0oDI5A0ow4C8mzVeQz13OmnqhPxxTD8m23tRFoW3rbnPBjQ~",
      issuedBy: "Coursera",
      issuedByTranslations: { ar: "Coursera", en: "Coursera" },
      year: "2026",
      contentType: "application/pdf",
    },
    {
      id: "coursera-use-ai-responsibly",
      category: "coursera",
      title: "Use AI Responsibly",
      titleTranslations: { ar: "Use AI Responsibly", en: "Use AI Responsibly" },
      fileUrl: "https://link.coursera.org/f/a/-rbnMluqCG4DfbecZw1g4Q~~/AAQRxRA~/6EqozaH_puAde7czl6tGI0gWfX6GHbW3jBOjxSvO0e69Li7lregzasaHMgVZMW71sGXOf3keMxF2Cs7IdGUXcGLauon9HBvmJ3ZwDjURGuK2iT6hhP9FqR_ryGQ2uG4mSzS1FvtEYOCD4TnWDH0XbnpTr858wBomdG9TsiAy22CNpfEOUqfZP81UALl-9uIwK7S97Ssge_3rrLi-kZO27l_Z5BdKkSHbr1EO471ZKxQ~",
      issuedBy: "Coursera",
      issuedByTranslations: { ar: "Coursera", en: "Coursera" },
      year: "2026",
      contentType: "application/pdf",
    },
    {
      id: "emc-english-a2-1",
      category: "emc-english",
      title: "المستوى A2.1 · التواصل العملي",
      titleTranslations: { ar: "المستوى A2.1 · التواصل العملي", en: "Level A2.1 · Practical Communication" },
      fileUrl: "/assets/portfolio/certificates/emc-english-a2-1.pdf",
      issuedBy: "معهد EMC للغة الإنجليزية",
      issuedByTranslations: { ar: "معهد EMC للغة الإنجليزية", en: "EMC English Institute" },
      year: "2026",
      contentType: "application/pdf",
    },
    {
      id: "emc-english-a2-2",
      category: "emc-english",
      title: "المستوى A2.2 · الماضي والخطط",
      titleTranslations: { ar: "المستوى A2.2 · الماضي والخطط", en: "Level A2.2 · Past & Plans" },
      fileUrl: "/assets/portfolio/certificates/emc-english-a2-2.pdf",
      issuedBy: "معهد EMC للغة الإنجليزية",
      issuedByTranslations: { ar: "معهد EMC للغة الإنجليزية", en: "EMC English Institute" },
      year: "2026",
      contentType: "application/pdf",
    },
    {
      id: "shiraa-2026-hackathon",
      category: "shiraa",
      verifyUrl: "https://forms.edumc.nl/verify/SHR-2026-HK-0001",
      title: "شهادة إتمام هاكاثون شِراع 2026 · مشروع أثر",
      titleTranslations: { ar: "شهادة إتمام هاكاثون شِراع 2026 · مشروع أثر", en: "Shiraa 2026 Hackathon Completion Certificate · Athar Project" },
      fileUrl: "/assets/portfolio/certificates/shiraa-2026-hackathon.pdf",
      issuedBy: "شِراع 2026 · EMC · فريق الميم · مسار التعليم والتعلّم",
      issuedByTranslations: { ar: "شِراع 2026 · EMC · فريق الميم · مسار التعليم والتعلّم", en: "Shiraa 2026 · EMC · Al-Meem Team · Education & Learning Track" },
      year: "2026",
      contentType: "application/pdf",
    },
    {
      id: "shiraa-2026-webinar",
      category: "shiraa",
      verifyUrl: "https://forms.edumc.nl/verify/SHR-2026-W01-0245",
      title: "ويبينار شِراع «من المشكلة إلى الحلّ»",
      titleTranslations: { ar: "ويبينار شِراع «من المشكلة إلى الحلّ»", en: "Shiraa Webinar: From Problem to Solution" },
      fileUrl: "/assets/portfolio/certificates/shiraa-2026-webinar.pdf",
      issuedBy: "شِراع 2026 · EMC",
      issuedByTranslations: { ar: "شِراع 2026 · EMC", en: "Shiraa 2026 · EMC" },
      year: "2026",
      contentType: "application/pdf",
    },
    {
      id: "5c43c4c0-068b-49e3-b647-092378311183",
      category: "attaa",
      title: "شهادة دورة: الإنترنت المظلم",
      titleTranslations: { ar: "شهادة دورة: الإنترنت المظلم", en: "Dark Web Course Certificate" },
      fileUrl: "/assets/portfolio/certificates/dark-web-course_e0ed5644.jpg",
      issuedBy: "العطاء الرقمية",
      issuedByTranslations: { ar: "العطاء الرقمية", en: "Digital Giving Initiative" },
      year: "2022",
      contentType: "image/jpeg",
    },
    {
      id: "b75310ac-3248-4b9b-98e2-52b5b6495010",
      category: "attaa",
      title: "شهادة دورة: مهارات التصميم التعليمي",
      titleTranslations: {
        ar: "شهادة دورة: مهارات التصميم التعليمي",
        en: "Instructional Design Skills Course Certificate",
      },
      fileUrl: "/assets/portfolio/certificates/instructional-design_3933b681.jpg",
      issuedBy: "العطاء الرقمية",
      issuedByTranslations: { ar: "العطاء الرقمية", en: "Digital Giving Initiative" },
      year: "2022",
      contentType: "image/jpeg",
    },
    {
      id: "attaa-design-posts",
      category: "attaa",
      title: "شهادة دورة: صمم منشوراتك بدون مصمم",
      titleTranslations: { ar: "شهادة دورة: صمم منشوراتك بدون مصمم", en: "Design Your Posts Without a Designer Certificate" },
      fileUrl: "/assets/portfolio/certificates/attaa-design-posts-2022.jpg",
      issuedBy: "العطاء الرقمية",
      issuedByTranslations: { ar: "العطاء الرقمية", en: "Digital Giving Initiative" },
      year: "2022",
      contentType: "image/jpeg",
    },
    {
      id: "workshop-prompt-engineering",
      category: "workshops",
      title: "هندسة الأوامر",
      titleTranslations: { ar: "هندسة الأوامر", en: "Prompt Engineering" },
      fileUrl: "/assets/portfolio/certificates/workshop-prompt-engineering.pdf",
      issuedBy: "معسكر EMC الصيفي",
      issuedByTranslations: { ar: "معسكر EMC الصيفي", en: "EMC Summer Camp" },
      year: "2026",
      contentType: "application/pdf",
    },
    {
      id: "workshop-time-management-ai",
      category: "workshops",
      title: "تنظيم وقتك بالذكاء الاصطناعي",
      titleTranslations: { ar: "تنظيم وقتك بالذكاء الاصطناعي", en: "Organizing Your Time with AI" },
      fileUrl: "/assets/portfolio/certificates/workshop-time-management-ai.pdf",
      issuedBy: "معسكر EMC",
      issuedByTranslations: { ar: "معسكر EMC", en: "EMC Camp" },
      year: "2026",
      contentType: "application/pdf",
    },
    {
      id: "workshop-personal-brand-content",
      category: "workshops",
      title: "بناء هويتك وصناعة محتواك",
      titleTranslations: { ar: "بناء هويتك وصناعة محتواك", en: "Building Your Identity & Creating Your Content" },
      fileUrl: "/assets/portfolio/certificates/workshop-personal-brand-content.pdf",
      issuedBy: "معسكر EMC",
      issuedByTranslations: { ar: "معسكر EMC", en: "EMC Camp" },
      year: "2026",
      contentType: "application/pdf",
    },
    {
      id: "workshop-ai-study-research",
      category: "workshops",
      title: "الذكاء الاصطناعي في الدراسة والبحث الأكاديمي",
      titleTranslations: { ar: "الذكاء الاصطناعي في الدراسة والبحث الأكاديمي", en: "AI in Study & Academic Research" },
      fileUrl: "/assets/portfolio/certificates/workshop-ai-study-research.pdf",
      issuedBy: "معسكر EMC",
      issuedByTranslations: { ar: "معسكر EMC", en: "EMC Camp" },
      year: "2026",
      contentType: "application/pdf",
    },
    {
      id: "workshop-future-of-professions",
      category: "workshops",
      title: "مستقبل المهن",
      titleTranslations: { ar: "مستقبل المهن", en: "The Future of Professions" },
      fileUrl: "/assets/portfolio/certificates/workshop-future-of-professions.pdf",
      issuedBy: "المعسكر المهني EMC",
      issuedByTranslations: { ar: "المعسكر المهني EMC", en: "EMC Career Camp" },
      year: "2026",
      contentType: "application/pdf",
    },
  ],
  resume: {
    fileUrl: "/assets/portfolio/resume/Moktar_CV1.pdf",
    fileName: "Moktar_CV1.pdf",
    updatedAt: "2026-12-01T13:36:18.506Z",
  },
  customFields: [],
};
