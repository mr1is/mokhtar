import siteDocumentsData from "../data/siteDocuments.json";
import {
  defaultPortfolioContent,
  type PortfolioCertificate,
  type PortfolioResume,
} from "@shared/portfolioContent";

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

/**
 * الشهادات الأساسية المنشورة في الكود تبقى كما هي، وتُضاف إليها الشهادات
 * المرفوعة من صفحة الإدارة (المحفوظة في siteDocuments.json داخل المستودع).
 * إخفاء شهادة أساسية يتم عبر hiddenCertificateIds دون حذف ملفها.
 */
export function getPublishedCertificates(): PortfolioCertificate[] {
  const hidden = new Set(siteDocuments.hiddenCertificateIds ?? []);
  const uploaded = (siteDocuments.certificates ?? []).filter(
    certificate =>
      !hidden.has(certificate.id) &&
      !defaultPortfolioContent.certificates.some(
        item => item.id === certificate.id || item.fileUrl === certificate.fileUrl,
      ),
  );
  return [
    ...defaultPortfolioContent.certificates.filter(certificate => !hidden.has(certificate.id)),
    ...uploaded,
  ];
}

export function getPublishedResume(): PortfolioResume | null {
  return siteDocuments.resume ?? defaultPortfolioContent.resume;
}
