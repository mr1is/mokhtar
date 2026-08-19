import { z } from "zod";

const text = z.string().trim().min(1).max(5000);
const url = z.string().trim().url().max(1000);

export const portfolioContentSchema = z.object({
  profile: z.object({ role: text, heroTitle: text, heroDescription: text, city: text, portraitUrl: z.string().startsWith("/manus-storage/").max(1000) }),
  about: z.object({ kicker: text, title: text, firstParagraph: text, secondParagraph: text }),
  project: z.object({ title: text, description: text, tags: z.array(text.max(80)).min(1).max(12) }),
  skills: z.object({
    programming: z.array(text.max(60)).min(1).max(20),
    frameworks: z.array(text.max(60)).min(1).max(12),
    technical: z.array(text.max(100)).min(1).max(40),
    professional: z.array(text.max(100)).min(1).max(40),
  }),
  contact: z.object({ title: text, description: text }),
  links: z.object({ github: url, linkedin: url, instagram: url, whatsapp: url, outlook: z.string().email(), gmail: z.string().email(), phone: text.max(80) }),
});

export type ValidPortfolioContent = z.infer<typeof portfolioContentSchema>;
