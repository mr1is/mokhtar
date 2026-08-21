import { z } from "zod";
import type { LocalizedText, PortfolioContent } from "../shared/portfolioContent";
import { invokeLLM } from "./_core/llm";

type TranslationRequest = { key: string; source: string };
type TranslationResult = { key: string; translation: LocalizedText };
type TranslateBatch = (requests: TranslationRequest[]) => Promise<TranslationResult[]>;

const translationResponseSchema = z.object({
  translations: z.array(z.object({
    key: z.string().min(1),
    ar: z.string().min(1),
    en: z.string().min(1),
  }).strict()),
}).strict();

const normalize = (value: string) => value.trim().replace(/\s+/g, " ");

const requiresTranslation = (source: string | undefined, saved?: LocalizedText) => {
  const value = normalize(source || "");
  return Boolean(value) && (!saved || (value !== normalize(saved.ar) && value !== normalize(saved.en)));
};

const buildRequests = (content: PortfolioContent): TranslationRequest[] => {
  const requests: TranslationRequest[] = [];
  content.certificates.forEach((certificate, index) => {
    if (requiresTranslation(certificate.title, certificate.titleTranslations)) requests.push({ key: `certificate:${index}:title`, source: certificate.title });
    if (requiresTranslation(certificate.issuedBy, certificate.issuedByTranslations)) requests.push({ key: `certificate:${index}:issuer`, source: certificate.issuedBy! });
  });
  content.customFields.forEach((field, index) => {
    if (requiresTranslation(field.label, field.labelTranslations)) requests.push({ key: `field:${index}:label`, source: field.label });
    if (field.type === "text" && requiresTranslation(field.value, field.valueTranslations)) requests.push({ key: `field:${index}:value`, source: field.value });
  });
  return requests;
};

const translateBatchWithModel: TranslateBatch = async requests => {
  if (requests.length > 24) throw new Error("أضف أو عدّل عدداً أقل من الحقول في كل عملية حفظ حتى تكتمل الترجمة التلقائية بدقة.");
  if (requests.reduce((total, request) => total + request.source.length, 0) > 12_000) throw new Error("حجم النصوص الجديدة كبير للترجمة التلقائية في عملية واحدة. قسّم التعديلات إلى دفعات أصغر.");

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "You translate short professional portfolio metadata between Arabic and English. For every requested source string, return polished Arabic and English equivalents. Preserve proper names, product names, acronyms, years, and technical identifiers when translation is not appropriate. Do not add commentary, formatting, or information not present in the source.",
      },
      { role: "user", content: JSON.stringify({ requests }) },
    ],
    max_tokens: 4_000,
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "portfolio_translation_batch",
        strict: true,
        schema: {
          type: "object",
          properties: {
            translations: {
              type: "array",
              items: {
                type: "object",
                properties: { key: { type: "string" }, ar: { type: "string" }, en: { type: "string" } },
                required: ["key", "ar", "en"],
                additionalProperties: false,
              },
            },
          },
          required: ["translations"],
          additionalProperties: false,
        },
      },
    },
  });

  const message = response.choices[0]?.message.content;
  if (typeof message !== "string") throw new Error("تعذر استلام الترجمة التلقائية. حاول الحفظ مرة أخرى.");
  const parsed = translationResponseSchema.parse(JSON.parse(message));
  const received = new Map(parsed.translations.map(item => [item.key, { ar: normalize(item.ar), en: normalize(item.en) }]));
  if (requests.some(request => !received.has(request.key))) throw new Error("لم تكتمل ترجمة جميع الحقول. حاول الحفظ مرة أخرى.");
  return requests.map(request => ({ key: request.key, translation: received.get(request.key)! }));
};

/** يضيف الترجمات الناقصة أو يعيد إنشائها عندما يُغيّر المالك النص الأصلي. */
export async function localizePortfolioContent(content: PortfolioContent, translate: TranslateBatch = translateBatchWithModel): Promise<PortfolioContent> {
  const requests = buildRequests(content);
  if (requests.length === 0) return content;

  let translated: TranslationResult[];
  try {
    translated = await translate(requests);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("أضف") || error instanceof Error && error.message.startsWith("حجم") || error instanceof Error && error.message.startsWith("لم تكتمل")) throw error;
    throw new Error("تعذرت الترجمة التلقائية الآن، لذلك لم تُحفظ التعديلات. حاول مجدداً بعد لحظات.");
  }

  const translations = new Map(translated.map(item => [item.key, item.translation]));
  return {
    ...content,
    certificates: content.certificates.map((certificate, index) => ({
      ...certificate,
      ...(translations.has(`certificate:${index}:title`) ? { titleTranslations: translations.get(`certificate:${index}:title`) } : {}),
      ...(translations.has(`certificate:${index}:issuer`) ? { issuedByTranslations: translations.get(`certificate:${index}:issuer`) } : {}),
    })),
    customFields: content.customFields.map((field, index) => ({
      ...field,
      ...(translations.has(`field:${index}:label`) ? { labelTranslations: translations.get(`field:${index}:label`) } : {}),
      ...(translations.has(`field:${index}:value`) ? { valueTranslations: translations.get(`field:${index}:value`) } : {}),
    })),
  };
}
