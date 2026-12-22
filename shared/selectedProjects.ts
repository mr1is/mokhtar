export type SelectedProject = {
  id: string;
  title: { ar: string; en: string };
  description: { ar: string; en: string };
  tags: string[];
  liveUrl?: string;
  codeUrl?: string;
  privateRepo?: boolean;
};

/** مشاريع مختارة من GitHub بطلب صاحب الموقع. أضف مشروعاً جديداً بعنصر جديد هنا. */
export const selectedProjects: SelectedProject[] = [
  {
    id: "emc-platform",
    title: { ar: "منصة EMC", en: "EMC Platform" },
    description: {
      ar: "مساهمة في منصة Educational Mastar Central: واجهة TypeScript وخلفية PHP، مع ترجمة عربية وإنجليزية وهولندية.",
      en: "Contributions to the Educational Mastar Central platform: a TypeScript front end and PHP back end, with Arabic, English, and Dutch localization.",
    },
    tags: ["TypeScript", "PHP", "i18n"],
    liveUrl: "https://edumc.nl",
    codeUrl: "https://github.com/AbbasCG/emc-frontend",
  },
  {
    id: "athar",
    title: { ar: "أثر | Athar", en: "Athar" },
    description: {
      ar: "منصة بحث معرفي موثّق عربية باتجاه RTL، تعمل عبر خمسة وكلاء: محلّل، باحث، مدقّق، كاتب، ومشرف.",
      en: "An Arabic RTL documented research platform powered by five agents: analyst, researcher, verifier, writer, and supervisor.",
    },
    tags: ["JavaScript", "AI Agents", "RTL"],
    liveUrl: "https://athar-m-4ee0.vercel.app",
    privateRepo: true,
  },
  {
    id: "alf-baa",
    title: { ar: "ألف باء — تعلّم العربية", en: "Alf Baa — Learn Arabic" },
    description: {
      ar: "تطبيق تفاعلي مجاني للمبتدئين في تعلّم العربية: حروف وكلمات وعبارات وألعاب واختبارات قصيرة، بالعربية والإنجليزية.",
      en: "A free interactive app for Arabic beginners: letters, words, phrases, games, and short quizzes, in Arabic and English.",
    },
    tags: ["React", "TypeScript", "Vite"],
    liveUrl: "https://learn-arabic-brown.vercel.app",
    codeUrl: "https://github.com/mr1is/learn-arabic",
  },
  {
    id: "raseed-plus",
    title: { ar: "رصيد | Raseed+", en: "Raseed+" },
    description: {
      ar: "تطبيق إدارة مالية شخصية ثنائي اللغة.",
      en: "A bilingual personal finance management application.",
    },
    tags: ["TypeScript", "Finance", "Bilingual"],
    privateRepo: true,
  },
];
