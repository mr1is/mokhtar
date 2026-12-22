/**
 * صفحة الشهادات: تعرض الشهادات من بيانات المحتوى القابلة للتحرير في /manage.
 */
import { useEffect, useMemo } from "react";
import { ArrowUpLeft, Download, FileText, Globe2, Moon, Sun } from "lucide-react";
import { lt } from "@shared/siteContent";
import { applySeo, getPublishedCertificates, getSiteContent } from "@/lib/siteDocuments";
import { CustomFields } from "./Home";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";

export default function Certificates() {
  const { language, toggleLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const content = useMemo(() => getSiteContent(), []);
  const ar = language === "ar";
  const t = (value: Parameters<typeof lt>[0]) => lt(value, language);
  const certificates = getPublishedCertificates(content);
  const downloadable = certificates.filter(certificate => certificate.fileUrl.startsWith("/"));
  const page = content.certificatesPage;

  useEffect(() => { applySeo(content, language); }, [content, language]);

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
          {content.identity.logoUrl && <img src={content.identity.logoUrl} alt={t(content.identity.logoAlt)} />}
          <span>
            <b>{t(content.identity.siteName)}</b>
            <small>{t(content.identity.brandRole)}</small>
          </span>
        </a>
        <nav aria-label={ar ? "التنقل الرئيسي" : "Main navigation"}>
          <a href="/">{t(content.ui.homeNav)}</a>
          <a href="/certificates" aria-current="page">{t(content.ui.certificatesNav)}</a>
        </nav>
        <div className="header-actions">
          <button className="theme-toggle" type="button" onClick={toggleTheme}
            aria-label={theme === "dark" ? t(content.ui.themeLight) : t(content.ui.themeDark)}
            title={theme === "dark" ? t(content.ui.themeLight) : t(content.ui.themeDark)}>
            {theme === "dark" ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
            <span>{theme === "dark" ? t(content.ui.themeLight) : t(content.ui.themeDark)}</span>
          </button>
          <button className="language-toggle" type="button" onClick={toggleLanguage}
            aria-label={ar ? "Switch to English" : "التبديل إلى العربية"}
            title={ar ? "Switch to English" : "التبديل إلى العربية"}>
            <Globe2 size={16} aria-hidden="true" />
            <span>{ar ? "EN" : "ع"}</span>
          </button>
          <a className="header-contact" href="/#contact">
            <span>{t(content.ui.directContact)}</span>
            <ArrowUpLeft size={16} strokeWidth={2.2} />
          </a>
        </div>
      </header>

      <main className="certificates-page">
        <p className="eyebrow"><FileText size={15} /> {t(page.eyebrow)}</p>
        <h1>{t(page.title)}</h1>
        <p className="certificates-intro">{t(page.intro).replace("{count}", String(certificates.length))}</p>

        {downloadable.length > 0 && (
          <button className="button-primary certificates-download-all" type="button" onClick={downloadAll}>
            <Download size={16} aria-hidden="true" />
            {t(page.downloadAllLabel)}
          </button>
        )}

        {certificates.length > 0 ? (
          content.certificateCategories.map(section => {
            const items = certificates.filter(certificate => (certificate.category ?? "attaa") === section.key);
            if (!items.length) return null;
            return (
              <section className="certificates-section" key={section.key} aria-label={t(section.title)}>
                <h2 className="certificates-section-title">{t(section.title)} <span>{items.length}</span></h2>
                <div className="certificates-page-grid">
                  {items.map((certificate, index) => {
                    const title = certificate.titleTranslations?.[language]?.trim() || certificate.title;
                    const issuedBy = certificate.issuedByTranslations?.[language]?.trim() || certificate.issuedBy;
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
                            {isFile ? t(page.viewLabel) : t(page.courseraLabel)} <ArrowUpLeft size={15} aria-hidden="true" />
                          </a>
                          {isFile && (
                            <a href={certificate.fileUrl} download={fileName}>
                              {t(page.downloadLabel)} <Download size={15} aria-hidden="true" />
                            </a>
                          )}
                          {certificate.verifyUrl && (
                            <a href={certificate.verifyUrl} target="_blank" rel="noreferrer">
                              {t(page.verifyLabel)} <ArrowUpLeft size={15} aria-hidden="true" />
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
          <p className="certificates-intro">{t(page.emptyLabel)}</p>
        )}

        <CustomFields fields={content.customFields.filter(field => field.section === "education")} language={language} className="section-custom-fields" />

        <p className="certificates-manage-note">
          {t(page.manageNote)}
          <a href="/manage">{t(page.manageLinkLabel)}</a>
          {ar ? " فقط." : " only."}
        </p>
        <a className="text-link" href="/">{t(page.backLabel)} <span>←</span></a>
      </main>

      <footer className="site-footer">
        <p>{t(content.footer.copyright)}</p>
        <a href="/">{t(content.ui.homeNav)} <span>↑</span></a>
        <p>{content.footer.note}</p>
      </footer>
    </div>
  );
}
