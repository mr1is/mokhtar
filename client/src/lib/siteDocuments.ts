import siteDocumentsData from "../data/siteDocuments.json";
import siteContentData from "../data/siteContent.json";
import type { PortfolioCertificate, PortfolioResume } from "@shared/portfolioContent";
import { mergeSiteContent, type SiteContent } from "@shared/siteContent";

export type SiteDocument = {
  id: string;
  title: string;
  fileUrl: string;
  uploadedAt: string;
};

export type SiteDocumentsOverlay = {
  certificates: PortfolioCertificate[];
  hiddenCertificateIds: string[];
  resume: PortfolioResume | null;
  documents: SiteDocument[];
};

export const siteDocuments = siteDocumentsData as SiteDocumentsOverlay;

export function getSiteContent(): SiteContent {
  const content = mergeSiteContent((siteContentData as { content?: unknown }).content);
  // توافق خلفي: شهادات/سيرة رُفعت باللوحة السابقة ولم تُدمج بعد في المحتوى.
  const hidden = new Set(siteDocuments.hiddenCertificateIds ?? []);
  const known = new Set(content.certificates.map(certificate => certificate.id));
  for (const certificate of siteDocuments.certificates ?? []) {
    if (!known.has(certificate.id)) content.certificates.push({ ...certificate, hidden: hidden.has(certificate.id) });
  }
  content.certificates = content.certificates.map(certificate =>
    hidden.has(certificate.id) ? { ...certificate, hidden: true } : certificate,
  );
  if (siteDocuments.resume) content.resume = siteDocuments.resume;
  return content;
}

export function getPublishedCertificates(content: SiteContent = getSiteContent()) {
  return content.certificates.filter(certificate => !certificate.hidden);
}

export function getPublishedResume(content: SiteContent = getSiteContent()): PortfolioResume | null {
  return content.resume;
}

/** تحديث عنوان الصفحة ووصف SEO والأيقونة من بيانات المحتوى القابلة للتحرير. */
export function applySeo(content: SiteContent, language: "ar" | "en") {
  const title = content.identity.seoTitle[language] || content.identity.seoTitle.ar;
  const description = content.identity.seoDescription[language] || content.identity.seoDescription.ar;
  if (title) document.title = title;
  const setMeta = (selector: string, value: string) => {
    const el = document.querySelector<HTMLMetaElement>(selector);
    if (el && value) el.content = value;
  };
  setMeta('meta[name="description"]', description);
  setMeta('meta[property="og:title"]', title);
  setMeta('meta[property="og:description"]', description);
  setMeta('meta[name="twitter:title"]', title);
  setMeta('meta[name="twitter:description"]', description);
  if (content.identity.faviconUrl) {
    document.querySelectorAll<HTMLLinkElement>('link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]')
      .forEach(link => { link.href = content.identity.faviconUrl; });
  }
}
