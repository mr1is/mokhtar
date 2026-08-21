import { describe, expect, it, vi } from "vitest";
import { defaultPortfolioContent } from "../shared/portfolioContent";
import { localizePortfolioContent } from "./portfolioTranslation";

describe("ترجمة محتوى البورتفوليو المضاف", () => {
  it("يترجم النصوص الجديدة للشهادات والحقول النصية تلقائياً ويترك الروابط كما هي", async () => {
    const translate = vi.fn(async requests => requests.map(request => ({ key: request.key, translation: { ar: `عربي: ${request.source}`, en: `English: ${request.source}` } })));
    const content = await localizePortfolioContent({
      ...defaultPortfolioContent,
      certificates: [{ id: "certificate-1", title: "شهادة الإنترنت المظلم", issuedBy: "العطاء الرقمية", fileUrl: "/manus-storage/certificate.pdf", contentType: "application/pdf" }],
      customFields: [
        { id: "custom-text-1", label: "مجال التركيز", type: "text", value: "الأمن السيبراني", section: "skills", position: 0 },
        { id: "custom-link-1", label: "موقعي", type: "link", value: "https://example.com", section: "contact", position: 1 },
      ],
    }, translate);

    expect(translate).toHaveBeenCalledTimes(1);
    expect(content.certificates[0]).toMatchObject({ titleTranslations: { en: "English: شهادة الإنترنت المظلم" }, issuedByTranslations: { en: "English: العطاء الرقمية" } });
    expect(content.customFields[0]).toMatchObject({ labelTranslations: { en: "English: مجال التركيز" }, valueTranslations: { en: "English: الأمن السيبراني" } });
    expect(content.customFields[1]).toMatchObject({ labelTranslations: { en: "English: موقعي" }, value: "https://example.com" });
    expect(content.customFields[1].valueTranslations).toBeUndefined();
  });

  it("لا يعيد الترجمة عندما يطابق النص الأصلي إحدى النسختين المحفوظتين", async () => {
    const translate = vi.fn();
    const content = await localizePortfolioContent({
      ...defaultPortfolioContent,
      customFields: [{ id: "custom-text-1", label: "Focus area", labelTranslations: { ar: "مجال التركيز", en: "Focus area" }, type: "text", value: "Cybersecurity", valueTranslations: { ar: "الأمن السيبراني", en: "Cybersecurity" }, section: "skills", position: 0 }],
    }, translate);

    expect(translate).not.toHaveBeenCalled();
    expect(content.customFields[0].labelTranslations?.ar).toBe("مجال التركيز");
  });
});
