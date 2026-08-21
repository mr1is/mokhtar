import { z } from "zod";
import { customFieldSections, customFieldTypes } from "../shared/portfolioContent";

const text = z.string().trim().min(1).max(5000);
const url = z.string().trim().url().max(1000);
const managedStorageUrl = z.string().trim().startsWith("/manus-storage/").max(1000);
const identifier = z.string().trim().regex(/^[a-zA-Z0-9_-]{8,80}$/);
const documentContentType = z.enum(["application/pdf", "image/jpeg", "image/png", "image/webp"]);
const localizedText = z.object({
  ar: text,
  en: text,
}).strict();

export const customFieldSchema = z.object({
  id: identifier,
  label: text.max(160),
  labelTranslations: localizedText.optional(),
  type: z.enum(customFieldTypes),
  value: z.string().trim().min(1).max(5000),
  valueTranslations: localizedText.optional(),
  section: z.enum(customFieldSections),
  position: z.number().int().min(0).max(1000),
}).superRefine((field, ctx) => {
  if (field.type === "link" && !url.safeParse(field.value).success) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["value"], message: "يجب أن تكون قيمة حقل الرابط عنوان URL صالحاً." });
  }
  if (field.type === "file" && !managedStorageUrl.safeParse(field.value).success) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["value"], message: "يجب أن يكون ملف الحقل من التخزين المُدار." });
  }
});

export const certificateSchema = z.object({
  id: identifier,
  title: text.max(200),
  titleTranslations: localizedText.optional(),
  fileUrl: managedStorageUrl,
  issuedBy: z.string().trim().max(200).optional(),
  issuedByTranslations: localizedText.optional(),
  year: z.string().trim().max(32).optional(),
  contentType: documentContentType,
});

export const resumeSchema = z.object({
  fileUrl: managedStorageUrl,
  fileName: text.max(200),
  updatedAt: z.string().datetime({ offset: true }),
});

export const portfolioContentSchema = z.object({
  profile: z.object({ role: text, heroTitle: text, heroDescription: text, city: text, portraitUrl: managedStorageUrl }),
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
  certificates: z.array(certificateSchema).max(30),
  resume: resumeSchema.nullable(),
  customFields: z.array(customFieldSchema).max(50),
});

export type ValidPortfolioContent = z.infer<typeof portfolioContentSchema>;
