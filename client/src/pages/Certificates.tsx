/**
 * صفحة الشهادات: تعرض شهادات صاحب الموقع من بيانات المحتوى الحالية
 * (المحفوظة أو الافتراضية) للعرض والتنزيل. الإضافة والرفع من صفحة الإدارة فقط.
 */
import { ArrowUpLeft, Download, FileText, Globe2, Moon, Sun } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { defaultPortfolioContent, type CertificateCategory, type PortfolioCertificate } from "@shared/portfolioContent";
import { portfolioUiCopy } from "@shared/portfolioTranslations";
import { portfolioVisuals } from "@shared/portfolioVisuals";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";

function localizedText(value: string, translations: { ar: string; en: string } | undefined, language: "ar" | "en") {
  return translations?.[language]?.trim() || value;
}

export default function Certificates() {
  const { data: savedContent } = trpc.portfolio.get.useQuery();
  const { language, toggleLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const copy = portfolioUiCopy[language];
  const ar = language === "ar";
  // الشهادات المنشورة في الكود أساسية دائماً، وتُدمج مع أي شهادات محفوظة دون تكرار.
  const certificates: PortfolioCertificate[] = [
    ...defaultPortfolioContent.certificates,
    ...(savedContent?.certificates ?? []).filter(
      saved => !defaultPortfolioContent.certificates.some(item => item.id === saved.id || item.fileUrl === saved.fileUrl),
    ),
  ];
  const downloadable = certificates.filter(certificate => certificate.fileUrl.startsWith("/"));
  const sections: { key: CertificateCategory; ar: string; en: string }[] = [
    { key: "coursera", ar: "شهادات Coursera", en: "Coursera certificates" },
    { key: "emc-english", ar: "معهد EMC للغة الإنجليزية", en: "EMC English Institute" },
    { key: "shiraa", ar: "شِراع 2026", en: "Shiraa 2026" },
    { key: "attaa", ar: "العطاء الرقمية", en: "Digital Giving Initiative" },
    { key: "workshops", ar: "شهادات الورش", en: "Workshop certificates" },
  ];

  const downloadAll = () => {
    downloadable.forEach((certificate, index) => {
      window.setTimeout(() => {
        const link = document.createElement("a");
        link.href = certificate.fileUrl;
        link.download = certificate.fileUrl.split("/").pop() || `certificate-${index + 1}`;
        document.body.appendChild(link);
        link.click();
        link.remove();
      }, index * 600);
    });
  };

  return (
    <div className="portfolio-shell certificates-shell" dir={ar ? "rtl" : "ltr"} lang={language}>
      <header className="site-header">
        <a className="brand" href="/" aria-label={ar ? "العودة للرئيسية" : "Back to home"}>
          <img src={portfolioVisuals.logo} alt={ar ? "رمز علامة مختار البرتاني" : "Mokhtar Albartani brand mark"} />
          <span>
            <b>{copy.brandName}</b>
            <small>{copy.brandRole}</small>
          </span>
        </a>

        <nav aria-label={ar ? "التنقل الرئيسي" : "Main navigation"}>
          <a href="/">{ar ? "الرئيسية" : "Home"}</a>
          <a href="/certificates" aria-current="page">{ar ? "الشهادات" : "Certificates"}</a>
        </nav>

        <div className="header-actions">
          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? copy.themeLight : copy.themeDark}
            title={theme === "dark" ? copy.themeLight : copy.themeDark}
          >
            {theme === "dark" ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
            <span>{theme === "dark" ? copy.themeLight : copy.themeDark}</span>
          </button>
          <button className="language-toggle" type="button" onClick={toggleLanguage} aria-label={copy.languageTitle} title={copy.languageTitle}>
            <Globe2 size={16} aria-hidden="true" />
            <span>{copy.languageButton}</span>
          </button>
          <a className="header-contact" href="/#contact">
            <span>{copy.directContact}</span>
            <ArrowUpLeft size={16} strokeWidth={2.2} />
          </a>
        </div>
      </header>

      <main className="certificates-page">
        <p className="eyebrow"><FileText size={15} /> {ar ? "الشهادات والوثائق" : "Certificates & documents"}</p>
        <h1>{ar ? "شهاداتي" : "My certificates"}</h1>
        <p className="certificates-intro">
          {ar
            ? `كل الشهادات المنشورة (${certificates.length}) في مكان واحد، مجمعة بأقسامها، للعرض أو التنزيل.`
            : `All published certificates (${certificates.length}) in one place, grouped by section, to view or download.`}
        </p>

        {downloadable.length > 0 && (
          <button className="button-primary certificates-download-all" type="button" onClick={downloadAll}>
            <Download size={16} aria-hidden="true" />
            {ar ? "تنزيل الكل" : "Download all"}
          </button>
        )}

        {certificates.length > 0 ? (
          sections.map(section => {
            const items = certificates.filter(certificate => (certificate.category ?? "attaa") === section.key);
            if (!items.length) return null;
            return (
              <section className="certificates-section" key={section.key} aria-label={ar ? section.ar : section.en}>
                <h2 className="certificates-section-title">{ar ? section.ar : section.en} <span>{items.length}</span></h2>
                <div className="certificates-page-grid">
                  {items.map((certificate, index) => {
                    const title = localizedText(certificate.title, certificate.titleTranslations, language);
                    const issuedBy = certificate.issuedBy
                      ? localizedText(certificate.issuedBy, certificate.issuedByTranslations, language)
                      : undefined;
                    const isFile = certificate.fileUrl.startsWith("/");
                    const fileName = certificate.fileUrl.split("/").pop() || `certificate-${index + 1}`;
                    return (
                      <article className="certificates-page-card" key={certificate.id}>
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        <div>
                          <h3>{title}</h3>
                          {(issuedBy || certificate.year) && <p>{[issuedBy, certificate.year].filter(Boolean).join(" · ")}</p>}
                        </div>
                        <div className="certificates-page-actions">
                          <a href={certificate.fileUrl} target="_blank" rel="noreferrer">
                            {isFile ? (ar ? "عرض" : "View") : (ar ? "عرض على Coursera" : "View on Coursera")} <ArrowUpLeft size={15} aria-hidden="true" />
                          </a>
                          {isFile && (
                            <a href={certificate.fileUrl} download={fileName}>
                              {ar ? "تنزيل" : "Download"} <Download size={15} aria-hidden="true" />
                            </a>
                          )}
                          {certificate.verifyUrl && (
                            <a href={certificate.verifyUrl} target="_blank" rel="noreferrer">
                              {ar ? "التحقق" : "Verify"} <ArrowUpLeft size={15} aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })
        ) : (
          <p className="certificates-intro">{ar ? "لا توجد شهادات منشورة بعد." : "No certificates published yet."}</p>
        )}

        <p className="certificates-manage-note">
          {ar ? "إضافة شهادة جديدة تتم من " : "New certificates are added from the "}
          <a href="/manage">{ar ? "صفحة الإدارة" : "management page"}</a>
          {ar ? " فقط." : " only."}
        </p>
        <a className="text-link" href="/">{ar ? "العودة للرئيسية" : "Back to home"} <span>←</span></a>
      </main>

      <footer className="site-footer">
        <p>{copy.footer.copyright}</p>
        <a href="/">{ar ? "الرئيسية" : "Home"} <span>↑</span></a>
        <p>Arabic / English</p>
      </footer>
    </div>
  );
}
