/**
 * لوحة إدارة كاملة لمحتوى الموقع، مقيدة ببريد صاحب الموقع فقط:
 * دخول Google، تحقق خادمي، وحفظ ذرّي في GitHub ثم نشر Vercel.
 * كل أقسام الموقع قابلة للتحرير بالعربية والإنجليزية مع إضافة حقول وصور.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { PortfolioCertificate } from "@shared/portfolioContent";
import {
  customFieldSections,
  defaultSiteContent,
  mergeSiteContent,
  type LocalizedText,
  type SiteContent,
  type SiteCustomField,
} from "@shared/siteContent";
import { getSiteContent, siteDocuments, type SiteDocument } from "@/lib/siteDocuments";

const MAX_BYTES = 3 * 1024 * 1024;
const CV_REPO_PATH = "client/public/assets/portfolio/resume/Moktar_CV1.pdf";
const CV_PUBLIC_URL = "/assets/portfolio/resume/Moktar_CV1.pdf";

type Status = { kind: "info" | "success" | "error"; text: string; commitUrl?: string } | null;
type PendingFile = { path: string; base64: string; previewUrl: string };
type SectionKey = "identity" | "hero" | "about" | "projects" | "experience" | "skills" | "education" | "certificates" | "contact" | "footer" | "custom" | "files";

const SECTIONS: { key: SectionKey; label: string }[] = [
  { key: "identity", label: "الهوية والشعار وSEO" },
  { key: "hero", label: "الواجهة والصورة الشخصية" },
  { key: "about", label: "النبذة" },
  { key: "projects", label: "المشاريع" },
  { key: "experience", label: "الخبرات" },
  { key: "skills", label: "المهارات" },
  { key: "education", label: "التعليم" },
  { key: "certificates", label: "الشهادات" },
  { key: "contact", label: "التواصل والروابط" },
  { key: "footer", label: "التذييل والتنقل" },
  { key: "custom", label: "حقول إضافية" },
  { key: "files", label: "السيرة والملفات" },
];

const CUSTOM_SECTION_LABELS: Record<string, string> = {
  hero: "الواجهة", about: "النبذة", projects: "المشاريع", experience: "الخبرات",
  skills: "المهارات", education: "التعليم والشهادات", contact: "التواصل", footer: "التذييل",
};

const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value));

function slugify(value: string): string {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "file";
}

async function detectContentType(file: File): Promise<PortfolioCertificate["contentType"] | null> {
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const ascii = String.fromCharCode(...head);
  if (ascii.startsWith("%PDF")) return "application/pdf";
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return "image/jpeg";
  if (head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47) return "image/png";
  if (ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP") return "image/webp";
  return null;
}
const extFor = (type: string) => ({ "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as Record<string, string>)[type];

async function fileToBase64(file: File): Promise<string> {
  const buffer = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  for (let i = 0; i < buffer.length; i += 0x8000) binary += String.fromCharCode(...buffer.subarray(i, i + 0x8000));
  return btoa(binary);
}

async function adminApi(path: string, init: RequestInit = {}): Promise<any> {
  const response = await fetch(path, {
    ...init,
    credentials: "same-origin",
    headers: { "x-admin-request": "1", ...(init.body ? { "Content-Type": "application/json" } : {}), ...(init.headers ?? {}) },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error || `خطأ في الخادم (${response.status})`);
  return data;
}

const styles: Record<string, CSSProperties> = {
  page: { minHeight: "100vh", background: "#f6f1e7", color: "#17324a", fontFamily: "system-ui, 'Segoe UI', Tahoma, Arial, sans-serif", padding: "24px 16px 110px" },
  wrap: { maxWidth: 980, margin: "0 auto" },
  card: { background: "#fffdf8", border: "1px solid #e3d7c3", borderRadius: 16, padding: 20, marginBottom: 18, boxShadow: "0 8px 30px rgba(23,50,74,.06)" },
  itemCard: { border: "1px solid #e3d7c3", borderRadius: 12, padding: 16, marginBottom: 14, background: "#fff" },
  h1: { fontSize: 30, margin: "8px 0 6px" },
  h2: { fontSize: 21, margin: "0 0 6px" },
  h3: { fontSize: 16, margin: "0 0 8px" },
  muted: { color: "#5d6b78", lineHeight: 1.8, fontSize: 14 },
  label: { display: "block", fontWeight: 700, margin: "12px 0 6px", fontSize: 14 },
  input: { width: "100%", boxSizing: "border-box", padding: "10px 12px", border: "1px solid #cbbfa8", borderRadius: 10, background: "#fff", fontSize: 15, fontFamily: "inherit" },
  button: { background: "#b46a2b", color: "#fff", border: 0, borderRadius: 10, padding: "11px 18px", fontWeight: 800, cursor: "pointer", fontSize: 15 },
  ghost: { background: "transparent", color: "#17324a", border: "1px solid #cbbfa8", borderRadius: 10, padding: "9px 14px", fontWeight: 700, cursor: "pointer", fontSize: 14 },
  small: { background: "transparent", color: "#17324a", border: "1px solid #cbbfa8", borderRadius: 8, padding: "5px 10px", fontWeight: 700, cursor: "pointer", fontSize: 13 },
  danger: { background: "transparent", color: "#a42318", border: "1px solid #e0aaa4", borderRadius: 8, padding: "5px 10px", fontWeight: 700, cursor: "pointer", fontSize: 13 },
  row: { display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" },
  grid2: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 12 },
  navBtn: { border: "1px solid #cbbfa8", background: "#fffdf8", borderRadius: 999, padding: "8px 14px", fontWeight: 700, cursor: "pointer", fontSize: 14 },
  navBtnActive: { border: "1px solid #b46a2b", background: "#b46a2b", color: "#fff", borderRadius: 999, padding: "8px 14px", fontWeight: 800, cursor: "pointer", fontSize: 14 },
  badge: { display: "inline-block", background: "#f0e4cf", borderRadius: 999, padding: "2px 10px", fontSize: 12, fontWeight: 700 },
  saveBar: { position: "fixed", insetInline: 0, bottom: 0, background: "#17324a", color: "#fff", padding: "12px 16px", zIndex: 50, boxShadow: "0 -6px 24px rgba(0,0,0,.18)" },
};

declare global { interface Window { google?: any } }

/* ---------- مكوّنات تحرير عامة ---------- */

function LField({ label, value, onChange, area = false, dir }: {
  label: string; value: LocalizedText; onChange: (value: LocalizedText) => void; area?: boolean; dir?: string;
}) {
  const input = (lang: "ar" | "en") => area
    ? <textarea style={{ ...styles.input, minHeight: 84, lineHeight: 1.8 }} dir={lang === "en" ? "ltr" : dir} value={value?.[lang] ?? ""} onChange={e => onChange({ ar: value?.ar ?? "", en: value?.en ?? "", [lang]: e.target.value })} />
    : <input style={styles.input} dir={lang === "en" ? "ltr" : dir} value={value?.[lang] ?? ""} onChange={e => onChange({ ar: value?.ar ?? "", en: value?.en ?? "", [lang]: e.target.value })} />;
  return (
    <div>
      <span style={styles.label}>{label}</span>
      <div style={styles.grid2}>
        <label><small style={styles.muted}>العربية</small>{input("ar")}</label>
        <label><small style={styles.muted}>English</small>{input("en")}</label>
      </div>
    </div>
  );
}

function SField({ label, value, onChange, dir, placeholder }: {
  label: string; value: string; onChange: (value: string) => void; dir?: string; placeholder?: string;
}) {
  return <label style={{ display: "block" }}><span style={styles.label}>{label}</span>
    <input style={styles.input} dir={dir} placeholder={placeholder} value={value ?? ""} onChange={e => onChange(e.target.value)} /></label>;
}

function ItemControls({ index, total, onMove, onDelete, deleteLabel = "حذف" }: {
  index: number; total: number; onMove: (dir: -1 | 1) => void; onDelete: () => void; deleteLabel?: string;
}) {
  return <div style={styles.row}>
    <button type="button" style={styles.small} disabled={index === 0} onClick={() => onMove(-1)}>↑ رفع</button>
    <button type="button" style={styles.small} disabled={index === total - 1} onClick={() => onMove(1)}>↓ خفض</button>
    <button type="button" style={styles.danger} onClick={() => { if (window.confirm("حذف هذا العنصر نهائياً من المسودة؟ سيُحذف من الموقع عند الحفظ.")) onDelete(); }}>{deleteLabel}</button>
  </div>;
}

function moveItem<T>(list: T[], index: number, dir: -1 | 1): T[] {
  const next = [...list];
  const target = index + dir;
  if (target < 0 || target >= next.length) return list;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

function StringList({ label, items, onChange, addLabel }: {
  label: string; items: string[]; onChange: (items: string[]) => void; addLabel: string;
}) {
  return <div>
    <span style={styles.label}>{label}</span>
    {items.map((item, index) => (
      <div key={index} style={{ ...styles.row, marginBottom: 8 }}>
        <input style={{ ...styles.input, flex: 1, minWidth: 160 }} value={item} onChange={e => onChange(items.map((v, i) => i === index ? e.target.value : v))} />
        <ItemControls index={index} total={items.length} onMove={dir => onChange(moveItem(items, index, dir))} onDelete={() => onChange(items.filter((_, i) => i !== index))} />
      </div>
    ))}
    <button type="button" style={styles.small} onClick={() => onChange([...items, ""])}>+ {addLabel}</button>
  </div>;
}

function LocalizedList({ label, items, onChange, addLabel, area = false }: {
  label: string; items: LocalizedText[]; onChange: (items: LocalizedText[]) => void; addLabel: string; area?: boolean;
}) {
  return <div>
    <span style={styles.label}>{label}</span>
    {items.map((item, index) => (
      <div key={index} style={styles.itemCard}>
        <LField label={`${label} ${index + 1}`} value={item} area={area} onChange={value => onChange(items.map((v, i) => i === index ? value : v))} />
        <div style={{ marginTop: 10 }}>
          <ItemControls index={index} total={items.length} onMove={dir => onChange(moveItem(items, index, dir))} onDelete={() => onChange(items.filter((_, i) => i !== index))} />
        </div>
      </div>
    ))}
    <button type="button" style={styles.small} onClick={() => onChange([...items, { ar: "", en: "" }])}>+ {addLabel}</button>
  </div>;
}

type StageFile = (file: File, kind: "images" | "certificates" | "uploads", nameHint: string) => Promise<{ publicUrl: string; contentType: PortfolioCertificate["contentType"] } | null>;

function ImageField({ label, value, onChange, stage, previewFor, fallbackLabel = "إزالة الصورة (رجوع للافتراضية عند الحفظ إن تُركت فارغة)" }: {
  label: string; value: string; onChange: (value: string) => void; stage: StageFile;
  previewFor: (url: string) => string; fallbackLabel?: string;
}) {
  const [error, setError] = useState("");
  const pick = async (file: File | undefined) => {
    setError("");
    if (!file) return;
    const result = await stage(file, "images", label);
    if (!result) { setError("اختر صورة JPG أو PNG أو WebP صحيحة حتى 3MB."); return; }
    onChange(result.publicUrl);
  };
  return <div>
    <span style={styles.label}>{label}</span>
    <div style={{ ...styles.row, alignItems: "flex-start" }}>
      {value
        ? <img src={previewFor(value)} alt={label} style={{ width: 110, height: 110, objectFit: "contain", border: "1px solid #e3d7c3", borderRadius: 10, background: "#fff" }} />
        : <div style={{ width: 110, height: 110, border: "1px dashed #cbbfa8", borderRadius: 10, display: "grid", placeItems: "center", color: "#5d6b78", fontSize: 13 }}>لا صورة</div>}
      <div style={{ flex: 1, minWidth: 220 }}>
        <input style={styles.input} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={e => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
        <SField label="أو رابط/مسار الصورة" value={value} dir="ltr" onChange={onChange} placeholder="/assets/portfolio/… أو https://…" />
        {value && <button type="button" style={{ ...styles.danger, marginTop: 8 }} onClick={() => { if (window.confirm(fallbackLabel + "؟")) onChange(""); }}>إزالة الصورة</button>}
        {error && <p style={{ color: "#a42318", margin: "8px 0 0" }}>{error}</p>}
        <p style={styles.muted}>الصورة المرفوعة تُحفظ مع زر «حفظ ونشر» أسفل الصفحة.</p>
      </div>
    </div>
  </div>;
}

function CustomFieldsEditor({ fields, onChange, stage, previewFor, fixedSection }: {
  fields: SiteCustomField[]; onChange: (fields: SiteCustomField[]) => void;
  stage: StageFile; previewFor: (url: string) => string; fixedSection?: SiteCustomField["section"];
}) {
  const [error, setError] = useState("");
  const patch = (index: number, next: Partial<SiteCustomField>) =>
    onChange(fields.map((field, i) => i === index ? { ...field, ...next } : field));
  return <div>
    {fields.map((field, index) => (
      <div key={field.id} style={styles.itemCard}>
        <LField label="تسمية الحقل" value={field.label} onChange={label => patch(index, { label })} />
        <div style={styles.grid2}>
          <label><span style={styles.label}>النوع</span>
            <select style={styles.input} value={field.type} onChange={e => patch(index, { type: e.target.value as SiteCustomField["type"] })}>
              <option value="text">نص</option><option value="link">رابط</option>
              <option value="file">ملف للتنزيل</option><option value="image">صورة</option>
            </select></label>
          {!fixedSection && <label><span style={styles.label}>القسم الذي يظهر فيه</span>
            <select style={styles.input} value={field.section} onChange={e => patch(index, { section: e.target.value as SiteCustomField["section"] })}>
              {customFieldSections.map(section => <option key={section} value={section}>{CUSTOM_SECTION_LABELS[section]}</option>)}
            </select></label>}
        </div>
        {field.type === "text"
          ? <LField label="القيمة" value={field.value} area onChange={value => patch(index, { value })} />
          : field.type === "image"
            ? <ImageField label="الصورة" value={field.value.ar} stage={stage} previewFor={previewFor} onChange={url => patch(index, { value: { ar: url, en: url } })} />
            : <div>
                <SField label={field.type === "link" ? "الرابط" : "رابط/مسار الملف"} value={field.value.ar} dir="ltr" placeholder="https://…"
                  onChange={url => patch(index, { value: { ar: url, en: url } })} />
                {field.type === "file" && <input style={{ ...styles.input, marginTop: 8 }} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                  onChange={async e => {
                    const file = e.target.files?.[0]; e.target.value = ""; setError("");
                    if (!file) return;
                    const result = await stage(file, "uploads", field.label.ar || "field-file");
                    if (!result) { setError("اختر ملف PDF أو JPG أو PNG أو WebP صحيحاً حتى 3MB."); return; }
                    patch(index, { value: { ar: result.publicUrl, en: result.publicUrl } });
                  }} />}
              </div>}
        <div style={{ marginTop: 10 }}>
          <ItemControls index={index} total={fields.length} onMove={dir => onChange(moveItem(fields, index, dir))} onDelete={() => onChange(fields.filter((_, i) => i !== index))} />
        </div>
      </div>
    ))}
    {error && <p style={{ color: "#a42318" }}>{error}</p>}
    <button type="button" style={styles.small} onClick={() => onChange([...fields, {
      id: uid(), label: { ar: "", en: "" }, type: "text", value: { ar: "", en: "" },
      section: fixedSection ?? "about",
    }])}>+ إضافة حقل</button>
  </div>;
}

export default function GitHubAdmin() {
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [googleClientId, setGoogleClientId] = useState<string | null>(null);
  const googleButtonRef = useRef<HTMLDivElement | null>(null);
  const googleInitializedFor = useRef<string | null>(null);
  const [busy, setBusy] = useState("");
  const [status, setStatus] = useState<Status>(null);
  const [deployNote, setDeployNote] = useState("");
  const pollTimer = useRef<number | null>(null);
  const [section, setSection] = useState<SectionKey>("identity");

  const [content, setContent] = useState<SiteContent>(() => getSiteContent());
  const [savedContent, setSavedContent] = useState<SiteContent>(() => getSiteContent());
  const [documents, setDocuments] = useState<SiteDocument[]>(() => clone(siteDocuments.documents ?? []));
  const [savedDocuments, setSavedDocuments] = useState<SiteDocument[]>(() => clone(siteDocuments.documents ?? []));
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const [pendingDeletes, setPendingDeletes] = useState<string[]>([]);

  const dirty = useMemo(() =>
    JSON.stringify(content) !== JSON.stringify(savedContent) ||
    JSON.stringify(documents) !== JSON.stringify(savedDocuments) ||
    pendingFiles.length > 0 || pendingDeletes.length > 0,
  [content, savedContent, documents, savedDocuments, pendingFiles, pendingDeletes]);

  useEffect(() => {
    document.title = "إدارة الموقع | مختار البرتاني";
    const meta = document.createElement("meta");
    meta.name = "robots"; meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => { meta.remove(); if (pollTimer.current) window.clearInterval(pollTimer.current); };
  }, []);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (dirty) event.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const loadLatest = useCallback(async () => {
    const data = await adminApi("/api/admin/content");
    const merged = mergeSiteContent(data?.content);
    const overlay = data?.overlay ?? {};
    const hidden = new Set<string>(overlay.hiddenCertificateIds ?? []);
    const known = new Set(merged.certificates.map(c => c.id));
    for (const certificate of overlay.certificates ?? []) {
      if (!known.has(certificate.id)) merged.certificates.push({ ...certificate, hidden: hidden.has(certificate.id) });
    }
    merged.certificates = merged.certificates.map(c => hidden.has(c.id) ? { ...c, hidden: true } : c);
    if (overlay.resume) merged.resume = overlay.resume;
    setContent(clone(merged));
    setSavedContent(clone(merged));
    setDocuments(clone(overlay.documents ?? []));
    setSavedDocuments(clone(overlay.documents ?? []));
    setPendingFiles([]); setPendingDeletes([]);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await adminApi("/api/admin/session");
        if (cancelled) return;
        setConfigured(Boolean(data.configured));
        setGoogleClientId(typeof data.googleClientId === "string" ? data.googleClientId : null);
        setSessionEmail(data.authenticated ? data.email : null);
        if (data.authenticated) await loadLatest();
      } catch (error) {
        if (!cancelled) setStatus({ kind: "error", text: error instanceof Error ? error.message : "حدث خطأ." });
      }
    })();
    return () => { cancelled = true; };
  }, [loadLatest]);

  const handleGoogleCredential = useCallback(async (response: { credential?: string }) => {
    if (!response?.credential) { setStatus({ kind: "error", text: "لم يصل تأكيد Google. حاول مجدداً." }); return; }
    setBusy("connect"); setStatus(null);
    try {
      const data = await adminApi("/api/admin/google-login", { method: "POST", body: JSON.stringify({ credential: response.credential }) });
      setSessionEmail(data.email);
      setStatus({ kind: "success", text: "تم تسجيل الدخول بحساب Google المسموح. يمكنك الآن تحرير كل بيانات الموقع." });
      await loadLatest();
    } catch (error) {
      setStatus({ kind: "error", text: error instanceof Error ? error.message : "حدث خطأ." });
    } finally { setBusy(""); }
  }, [loadLatest]);

  useEffect(() => {
    if (sessionEmail || !configured || !googleClientId || !googleButtonRef.current) return;
    let cancelled = false;
    const renderButton = () => {
      if (cancelled || !window.google?.accounts?.id || !googleButtonRef.current) return;
      if (googleInitializedFor.current !== googleClientId) {
        window.google.accounts.id.initialize({ client_id: googleClientId, callback: handleGoogleCredential, auto_select: false, cancel_on_tap_outside: true });
        googleInitializedFor.current = googleClientId;
      }
      googleButtonRef.current.replaceChildren();
      window.google.accounts.id.renderButton(googleButtonRef.current, {
        type: "standard", theme: "outline", size: "large", text: "signin_with",
        shape: "rectangular", logo_alignment: "left", width: 320, locale: "ar",
      });
    };
    if (window.google?.accounts?.id) renderButton();
    else {
      const existing = document.querySelector<HTMLScriptElement>('script[src="https://accounts.google.com/gsi/client"]');
      const script = existing ?? document.createElement("script");
      script.addEventListener("load", renderButton, { once: true });
      script.addEventListener("error", () => { if (!cancelled) setStatus({ kind: "error", text: "تعذّر تحميل تسجيل دخول Google." }); }, { once: true });
      if (!existing) { script.src = "https://accounts.google.com/gsi/client"; script.async = true; script.defer = true; document.head.appendChild(script); }
    }
    return () => { cancelled = true; };
  }, [configured, googleClientId, handleGoogleCredential, sessionEmail]);

  const logout = async () => {
    if (dirty && !window.confirm("لديك تعديلات غير محفوظة. تسجيل الخروج سيفقدها. متابعة؟")) return;
    try { await adminApi("/api/admin/logout", { method: "POST", body: "{}" }); } catch { /* ignore */ }
    window.google?.accounts?.id?.disableAutoSelect?.();
    googleInitializedFor.current = null;
    setSessionEmail(null);
    setStatus({ kind: "info", text: "تم تسجيل الخروج." });
  };

  const pollDeployment = useCallback((sha: string) => {
    if (pollTimer.current) window.clearInterval(pollTimer.current);
    setDeployNote("تم الحفظ في GitHub. جارٍ متابعة حالة النشر على Vercel…");
    let tries = 0;
    pollTimer.current = window.setInterval(async () => {
      tries += 1;
      try {
        const vercel = await adminApi(`/api/admin/deployment?sha=${sha}`);
        if (vercel?.status === "completed") {
          setDeployNote(vercel.conclusion === "success"
            ? "اكتمل النشر على Vercel. حدّث الموقع لرؤية التغيير."
            : "انتهى فحص النشر دون نجاح. افتح رابط الـ commit لمراجعة التفاصيل.");
          if (pollTimer.current) window.clearInterval(pollTimer.current);
          return;
        }
      } catch { /* اختيارية */ }
      if (tries >= 18) {
        setDeployNote("النشر يستغرق عادة دقيقة أو دقيقتين. حدّث الموقع بعد قليل للتحقق.");
        if (pollTimer.current) window.clearInterval(pollTimer.current);
      }
    }, 10000);
  }, []);

  const stage: StageFile = useCallback(async (file, kind, nameHint) => {
    if (file.size > MAX_BYTES) return null;
    const contentType = await detectContentType(file);
    if (!contentType) return null;
    if (kind === "images" && !contentType.startsWith("image/")) return null;
    const fileName = `${slugify(nameHint)}-${uid()}.${extFor(contentType)}`;
    const path = `client/public/assets/portfolio/${kind}/${fileName}`;
    const base64 = await fileToBase64(file);
    const previewUrl = URL.createObjectURL(file);
    setPendingFiles(current => [...current.filter(item => item.path !== path), { path, base64, previewUrl }]);
    return { publicUrl: `/assets/portfolio/${kind}/${fileName}`, contentType };
  }, []);

  const previewFor = useCallback((url: string) => {
    const pending = pendingFiles.find(item => `/assets/portfolio/${item.path.split("/assets/portfolio/")[1]}` === url);
    return pending?.previewUrl ?? url;
  }, [pendingFiles]);

  const validate = (): string | null => {
    if (!content.identity.siteName.ar.trim()) return "اسم الموقع بالعربية مطلوب (قسم الهوية).";
    if (!content.profile.name.ar.trim()) return "الاسم الشخصي بالعربية مطلوب (قسم الواجهة).";
    const urls: string[] = [];
    const walk = (value: unknown) => {
      if (typeof value === "string") { if (/^(https?:|\/|#|mailto:)/.test(value)) urls.push(value); }
      else if (Array.isArray(value)) value.forEach(walk);
      else if (value && typeof value === "object") Object.values(value).forEach(walk);
    };
    walk(content);
    const bad = urls.find(url => /^https?:/i.test(url) && !/^https:\/\//i.test(url) && !url.startsWith("http://localhost"));
    if (bad) return `رابط يجب أن يبدأ بـ https:// : ${bad}`;
    for (const project of content.projects) {
      if (!project.title.ar.trim() && !project.title.en.trim()) return "كل مشروع يحتاج عنواناً.";
    }
    for (const certificate of content.certificates) {
      if (!certificate.title.trim() || !certificate.fileUrl.trim()) return "كل شهادة تحتاج عنواناً وملفاً/رابطاً.";
    }
    return null;
  };

  const save = async () => {
    const problem = validate();
    if (problem) { setStatus({ kind: "error", text: problem }); return; }
    setBusy("save"); setStatus(null); setDeployNote("");
    try {
      const result = await adminApi("/api/admin/commit", {
        method: "POST",
        body: JSON.stringify({ operation: {
          type: "saveContent",
          content,
          documents,
          files: pendingFiles.map(({ path, base64 }) => ({ path, base64 })),
          deletes: pendingDeletes,
        } }),
      });
      setSavedContent(clone(content));
      setSavedDocuments(clone(documents));
      setPendingFiles([]); setPendingDeletes([]);
      setStatus({ kind: "success", text: "تم حفظ كل التعديلات في GitHub. ستظهر على الموقع بعد اكتمال النشر.", commitUrl: result.url });
      pollDeployment(result.sha);
    } catch (error) {
      setStatus({ kind: "error", text: error instanceof Error ? error.message : "حدث خطأ أثناء الحفظ." });
    } finally { setBusy(""); }
  };

  const discard = () => {
    if (!window.confirm("تجاهل كل التعديلات غير المحفوظة والرجوع لآخر نسخة محفوظة؟")) return;
    setContent(clone(savedContent));
    setDocuments(clone(savedDocuments));
    setPendingFiles([]); setPendingDeletes([]);
    setStatus({ kind: "info", text: "تم الرجوع لآخر نسخة محفوظة." });
  };

  const resetDefaults = () => {
    if (!window.confirm("استعادة بيانات الموقع الافتراضية الأصلية في المسودة؟ لن يتغير الموقع حتى تضغط حفظ ونشر.")) return;
    setContent(defaultSiteContent());
    setStatus({ kind: "info", text: "المسودة الآن بالبيانات الافتراضية. راجعها ثم احفظ إن أردت تطبيقها." });
  };

  const patch = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) =>
    setContent(current => ({ ...current, [key]: value }));

  const visibleCerts = content.certificates.filter(c => !c.hidden).length;

  const renderSection = (): ReactNode => {
    switch (section) {
      case "identity": return (
        <section style={styles.card}>
          <h2 style={styles.h2}>الهوية والشعار وSEO</h2>
          <p style={styles.muted}>الشعار يظهر في رأس الموقع وصفحة الشهادات. الأيقونة هي أيقونة تبويب المتصفح.</p>
          <LField label="اسم الموقع / الاسم في الرأس" value={content.identity.siteName} onChange={v => patch("identity", { ...content.identity, siteName: v })} />
          <LField label="الدور تحت الاسم" value={content.identity.brandRole} onChange={v => patch("identity", { ...content.identity, brandRole: v })} />
          <ImageField label="الشعار (Logo)" value={content.identity.logoUrl} stage={stage} previewFor={previewFor}
            onChange={url => patch("identity", { ...content.identity, logoUrl: url })} />
          <LField label="النص البديل للشعار" value={content.identity.logoAlt} onChange={v => patch("identity", { ...content.identity, logoAlt: v })} />
          <ImageField label="أيقونة المتصفح (Favicon)" value={content.identity.faviconUrl} stage={stage} previewFor={previewFor}
            onChange={url => patch("identity", { ...content.identity, faviconUrl: url })} />
          <LField label="عنوان SEO (عنوان تبويب المتصفح ونتائج البحث)" value={content.identity.seoTitle} onChange={v => patch("identity", { ...content.identity, seoTitle: v })} />
          <LField label="وصف SEO" value={content.identity.seoDescription} area onChange={v => patch("identity", { ...content.identity, seoDescription: v })} />
        </section>
      );
      case "hero": return (
        <section style={styles.card}>
          <h2 style={styles.h2}>الواجهة والصورة الشخصية</h2>
          <ImageField label="الصورة الشخصية" value={content.profile.portraitUrl} stage={stage} previewFor={previewFor}
            onChange={url => patch("profile", { ...content.profile, portraitUrl: url })} />
          <LField label="الاسم الكامل" value={content.profile.name} onChange={v => patch("profile", { ...content.profile, name: v })} />
          <LField label="المسمى المهني" value={content.profile.role} onChange={v => patch("profile", { ...content.profile, role: v })} />
          <LField label="العنوان الرئيسي (سطر جديد = تقسيم العنوان)" value={content.profile.heroTitle} area onChange={v => patch("profile", { ...content.profile, heroTitle: v })} />
          <LField label="وصف الواجهة" value={content.profile.heroDescription} area onChange={v => patch("profile", { ...content.profile, heroDescription: v })} />
          <LField label="المدينة / الموقع" value={content.profile.city} onChange={v => patch("profile", { ...content.profile, city: v })} />
          <LField label="النص البديل للصورة" value={content.profile.portraitAlt} onChange={v => patch("profile", { ...content.profile, portraitAlt: v })} />
          <div style={styles.grid2}>
            <LField label="ختم الصورة" value={content.profile.stamp} onChange={v => patch("profile", { ...content.profile, stamp: v })} />
            <LField label="نص «مقيم في»" value={content.profile.residentLabel} onChange={v => patch("profile", { ...content.profile, residentLabel: v })} />
          </div>
          <SField label="نص الشريط الجانبي" value={content.profile.railLabel} dir="ltr" onChange={v => patch("profile", { ...content.profile, railLabel: v })} />
          <LocalizedList label="سطرا أسفل الواجهة" items={content.profile.footnote} addLabel="إضافة سطر"
            onChange={items => patch("profile", { ...content.profile, footnote: items })} />
          <h3 style={{ ...styles.h3, marginTop: 18 }}>الأزرار</h3>
          <LField label="الزر الرئيسي" value={content.profile.primaryButton.label}
            onChange={v => patch("profile", { ...content.profile, primaryButton: { ...content.profile.primaryButton, label: v } })} />
          <SField label="رابط الزر الرئيسي" value={content.profile.primaryButton.href} dir="ltr"
            onChange={v => patch("profile", { ...content.profile, primaryButton: { ...content.profile.primaryButton, href: v } })} />
          <LField label="الرابط الثانوي" value={content.profile.secondaryButton.label}
            onChange={v => patch("profile", { ...content.profile, secondaryButton: { ...content.profile.secondaryButton, label: v } })} />
          <SField label="رابط الرابط الثانوي" value={content.profile.secondaryButton.href} dir="ltr"
            onChange={v => patch("profile", { ...content.profile, secondaryButton: { ...content.profile.secondaryButton, href: v } })} />
          <LField label="نص زر تنزيل السيرة" value={content.profile.resumeLabel} onChange={v => patch("profile", { ...content.profile, resumeLabel: v })} />
        </section>
      );
      case "about": return (
        <section style={styles.card}>
          <h2 style={styles.h2}>النبذة</h2>
          <LField label="عنوان القسم" value={content.about.sectionLabel} onChange={v => patch("about", { ...content.about, sectionLabel: v })} />
          <LField label="المنهجية" value={content.about.method} onChange={v => patch("about", { ...content.about, method: v })} />
          <LField label="التدفق" value={content.about.flow} onChange={v => patch("about", { ...content.about, flow: v })} />
          <LField label="التمهيد" value={content.about.kicker} onChange={v => patch("about", { ...content.about, kicker: v })} />
          <LField label="العنوان" value={content.about.title} area onChange={v => patch("about", { ...content.about, title: v })} />
          <LField label="الفقرة الأولى" value={content.about.firstParagraph} area onChange={v => patch("about", { ...content.about, firstParagraph: v })} />
          <LField label="الفقرة الثانية" value={content.about.secondParagraph} area onChange={v => patch("about", { ...content.about, secondParagraph: v })} />
          <LField label="عنوان مجالات التركيز" value={content.about.focusLabel} onChange={v => patch("about", { ...content.about, focusLabel: v })} />
          <span style={styles.label}>بطاقات التركيز</span>
          {content.about.miniStats.map((stat, index) => (
            <div key={stat.id} style={styles.itemCard}>
              <LField label={`بطاقة ${index + 1}`} value={stat.title} area
                onChange={v => patch("about", { ...content.about, miniStats: content.about.miniStats.map((s, i) => i === index ? { ...s, title: v } : s) })} />
              <div style={{ marginTop: 10 }}>
                <ItemControls index={index} total={content.about.miniStats.length}
                  onMove={dir => patch("about", { ...content.about, miniStats: moveItem(content.about.miniStats, index, dir) })}
                  onDelete={() => patch("about", { ...content.about, miniStats: content.about.miniStats.filter((_, i) => i !== index) })} />
              </div>
            </div>
          ))}
          <button type="button" style={styles.small} onClick={() => patch("about", { ...content.about, miniStats: [...content.about.miniStats, { id: uid(), title: { ar: "", en: "" } }] })}>+ إضافة بطاقة</button>
          <ImageField label="صورة النبذة (المخطط)" value={content.about.blueprintUrl} stage={stage} previewFor={previewFor}
            onChange={url => patch("about", { ...content.about, blueprintUrl: url })} />
          <LField label="النص البديل لصورة النبذة" value={content.about.blueprintAlt} onChange={v => patch("about", { ...content.about, blueprintAlt: v })} />
          <div style={styles.grid2}>
            <LField label="تسمية إطار العمل" value={content.about.frameworkLabel} onChange={v => patch("about", { ...content.about, frameworkLabel: v })} />
            <SField label="قيمة إطار العمل" value={content.about.frameworkValue} dir="ltr" onChange={v => patch("about", { ...content.about, frameworkValue: v })} />
          </div>
        </section>
      );
      case "projects": return (
        <section style={styles.card}>
          <h2 style={styles.h2}>المشاريع ({content.projects.length})</h2>
          <p style={styles.muted}>المشروع المعلَّم «مميز» يظهر كبيراً أولاً، والباقي في الشبكة. لا توجد أزرار كود؛ الموقع الحي والشارة الخاصة فقط كما هو حالياً.</p>
          <LField label="عنوان القسم" value={content.projectsSection.sectionLabel} onChange={v => patch("projectsSection", { ...content.projectsSection, sectionLabel: v })} />
          <LField label="وصف القسم" value={content.projectsSection.description} area onChange={v => patch("projectsSection", { ...content.projectsSection, description: v })} />
          <LField label="عنوان بقية المشاريع" value={content.projectsSection.moreTitle} onChange={v => patch("projectsSection", { ...content.projectsSection, moreTitle: v })} />
          <div style={styles.grid2}>
            <LField label="نص زر الموقع الحي" value={content.projectsSection.liveLabel} onChange={v => patch("projectsSection", { ...content.projectsSection, liveLabel: v })} />
            <LField label="نص شارة المستودع الخاص" value={content.projectsSection.privateLabel} onChange={v => patch("projectsSection", { ...content.projectsSection, privateLabel: v })} />
          </div>
          {content.projects.map((project, index) => {
            const set = (next: Partial<typeof project>) =>
              patch("projects", content.projects.map((p, i) => i === index ? { ...p, ...next } : p));
            return (
              <div key={project.id} style={styles.itemCard}>
                <div style={{ ...styles.row, justifyContent: "space-between" }}>
                  <h3 style={styles.h3}>{project.title.ar || project.title.en || `مشروع ${index + 1}`}</h3>
                  <label style={styles.row}>
                    <input type="checkbox" checked={project.featured}
                      onChange={e => patch("projects", content.projects.map((p, i) => ({ ...p, featured: i === index ? e.target.checked : (e.target.checked ? false : p.featured) })))} />
                    مشروع مميز (كبير)
                  </label>
                </div>
                <LField label="العنوان" value={project.title} area onChange={v => set({ title: v })} />
                <LField label="الوصف" value={project.description} area onChange={v => set({ description: v })} />
                <StringList label="الوسوم" items={project.tags} addLabel="إضافة وسم" onChange={tags => set({ tags })} />
                <ImageField label="صورة المشروع" value={project.imageUrl} stage={stage} previewFor={previewFor} onChange={url => set({ imageUrl: url })} />
                <LField label="النص البديل للصورة" value={project.imageAlt} onChange={v => set({ imageAlt: v })} />
                <LField label="تعليق الصورة (للمميز)" value={project.caption} onChange={v => set({ caption: v })} />
                <LField label="ترقيم المشروع المميز" value={project.indexLabel} onChange={v => set({ indexLabel: v })} />
                <SField label="رابط الموقع الحي (اتركه فارغاً لإخفائه)" value={project.liveUrl} dir="ltr" placeholder="https://…" onChange={v => set({ liveUrl: v })} />
                <label style={{ ...styles.row, marginTop: 12 }}>
                  <input type="checkbox" checked={project.privateRepo} onChange={e => set({ privateRepo: e.target.checked })} />
                  إظهار شارة «مستودع خاص»
                </label>
                <span style={styles.label}>حقول إضافية لهذا المشروع</span>
                <CustomFieldsEditor fields={project.extraFields} stage={stage} previewFor={previewFor} fixedSection="projects"
                  onChange={fields => set({ extraFields: fields })} />
                <div style={{ marginTop: 12 }}>
                  <ItemControls index={index} total={content.projects.length}
                    onMove={dir => patch("projects", moveItem(content.projects, index, dir))}
                    onDelete={() => patch("projects", content.projects.filter((_, i) => i !== index))} />
                </div>
              </div>
            );
          })}
          <button type="button" style={styles.button} onClick={() => patch("projects", [...content.projects, {
            id: uid(), featured: false, indexLabel: { ar: "", en: "" }, title: { ar: "", en: "" },
            description: { ar: "", en: "" }, tags: [], imageUrl: "", imageAlt: { ar: "", en: "" },
            caption: { ar: "", en: "" }, liveUrl: "", privateRepo: false, extraFields: [],
          }])}>+ إضافة مشروع</button>
        </section>
      );

      case "experience": return (
        <section style={styles.card}>
          <h2 style={styles.h2}>الخبرات ({content.experience.length})</h2>
          <LField label="عنوان القسم" value={content.experienceSection.sectionLabel} onChange={v => patch("experienceSection", { ...content.experienceSection, sectionLabel: v })} />
          <LField label="العنوان الكبير" value={content.experienceSection.title} area onChange={v => patch("experienceSection", { ...content.experienceSection, title: v })} />
          <LField label="التلميح" value={content.experienceSection.hint} onChange={v => patch("experienceSection", { ...content.experienceSection, hint: v })} />
          {content.experience.map((item, index) => {
            const set = (next: Partial<typeof item>) =>
              patch("experience", content.experience.map((p, i) => i === index ? { ...p, ...next } : p));
            return (
              <div key={item.id} style={styles.itemCard}>
                <h3 style={styles.h3}>{item.role.ar || item.role.en || `خبرة ${index + 1}`}</h3>
                <LField label="الحالة (الحالي/سابق…)" value={item.status} onChange={v => set({ status: v })} />
                <LField label="المسمى الوظيفي" value={item.role} onChange={v => set({ role: v })} />
                <LField label="الجهة" value={item.organization} onChange={v => set({ organization: v })} />
                <div style={styles.grid2}>
                  <LField label="الفترة" value={item.period} onChange={v => set({ period: v })} />
                  <LField label="المكان / نمط العمل" value={item.location} onChange={v => set({ location: v })} />
                </div>
                <LField label="الوصف المختصر" value={item.brief} area onChange={v => set({ brief: v })} />
                <LocalizedList label="النقاط" items={item.bullets} addLabel="إضافة نقطة" area onChange={bullets => set({ bullets })} />
                <StringList label="الوسوم" items={item.tags} addLabel="إضافة وسم" onChange={tags => set({ tags })} />
                <ImageField label="شعار الجهة" value={item.logoUrl} stage={stage} previewFor={previewFor} onChange={url => set({ logoUrl: url })} />
                <SField label="نص العلامة عند غياب الشعار" value={item.markText} onChange={v => set({ markText: v })} />
                <label style={{ ...styles.row, marginTop: 12 }}>
                  <input type="checkbox" checked={item.open} onChange={e => set({ open: e.target.checked })} />
                  البطاقة مفتوحة افتراضياً
                </label>
                <span style={styles.label}>حقول إضافية لهذه الخبرة</span>
                <CustomFieldsEditor fields={item.extraFields} stage={stage} previewFor={previewFor} fixedSection="experience"
                  onChange={fields => set({ extraFields: fields })} />
                <div style={{ marginTop: 12 }}>
                  <ItemControls index={index} total={content.experience.length}
                    onMove={dir => patch("experience", moveItem(content.experience, index, dir))}
                    onDelete={() => patch("experience", content.experience.filter((_, i) => i !== index))} />
                </div>
              </div>
            );
          })}
          <button type="button" style={styles.button} onClick={() => patch("experience", [...content.experience, {
            id: uid(), status: { ar: "", en: "" }, role: { ar: "", en: "" }, organization: { ar: "", en: "" },
            period: { ar: "", en: "" }, location: { ar: "", en: "" }, brief: { ar: "", en: "" },
            bullets: [], tags: [], logoUrl: "", markText: "", open: false, extraFields: [],
          }])}>+ إضافة خبرة</button>
        </section>
      );
      case "skills": return (
        <section style={styles.card}>
          <h2 style={styles.h2}>المهارات</h2>
          <LField label="عنوان القسم" value={content.skills.sectionLabel} onChange={v => patch("skills", { ...content.skills, sectionLabel: v })} />
          <LField label="العنوان الكبير" value={content.skills.title} area onChange={v => patch("skills", { ...content.skills, title: v })} />
          <div style={styles.grid2}>
            <LField label="عنوان التقنية" value={content.skills.technicalLabel} onChange={v => patch("skills", { ...content.skills, technicalLabel: v })} />
            <LField label="عنوان الأنظمة" value={content.skills.systemsLabel} onChange={v => patch("skills", { ...content.skills, systemsLabel: v })} />
            <LField label="عنوان المهنية" value={content.skills.professionalLabel} onChange={v => patch("skills", { ...content.skills, professionalLabel: v })} />
          </div>
          <span style={styles.label}>فئات المهارات</span>
          {content.skills.categories.map((category, index) => (
            <div key={category.id} style={styles.itemCard}>
              <LField label="اسم الفئة" value={category.title}
                onChange={v => patch("skills", { ...content.skills, categories: content.skills.categories.map((c, i) => i === index ? { ...c, title: v } : c) })} />
              <StringList label="عناصر الفئة" items={category.items} addLabel="إضافة مهارة"
                onChange={items => patch("skills", { ...content.skills, categories: content.skills.categories.map((c, i) => i === index ? { ...c, items } : c) })} />
              <div style={{ marginTop: 10 }}>
                <ItemControls index={index} total={content.skills.categories.length}
                  onMove={dir => patch("skills", { ...content.skills, categories: moveItem(content.skills.categories, index, dir) })}
                  onDelete={() => patch("skills", { ...content.skills, categories: content.skills.categories.filter((_, i) => i !== index) })} />
              </div>
            </div>
          ))}
          <button type="button" style={styles.small} onClick={() => patch("skills", { ...content.skills, categories: [...content.skills.categories, { id: uid(), title: { ar: "", en: "" }, items: [] }] })}>+ إضافة فئة مهارات</button>
          <LocalizedList label="مهارات الأنظمة والتقنيات" items={content.skills.technical} addLabel="إضافة مهارة"
            onChange={items => patch("skills", { ...content.skills, technical: items })} />
          <LocalizedList label="المهارات المهنية" items={content.skills.professional} addLabel="إضافة مهارة"
            onChange={items => patch("skills", { ...content.skills, professional: items })} />
          <ImageField label="صورة قسم المهارات" value={content.skills.supportImageUrl} stage={stage} previewFor={previewFor}
            onChange={url => patch("skills", { ...content.skills, supportImageUrl: url })} />
          <LField label="النص البديل لصورة المهارات" value={content.skills.supportImageAlt} onChange={v => patch("skills", { ...content.skills, supportImageAlt: v })} />
        </section>
      );
      case "education": return (
        <section style={styles.card}>
          <h2 style={styles.h2}>التعليم</h2>
          <LField label="عنوان القسم" value={content.education.sectionLabel} onChange={v => patch("education", { ...content.education, sectionLabel: v })} />
          <LField label="العنوان الكبير" value={content.education.title} area onChange={v => patch("education", { ...content.education, title: v })} />
          {content.education.entries.map((entry, index) => {
            const set = (next: Partial<typeof entry>) =>
              patch("education", { ...content.education, entries: content.education.entries.map((p, i) => i === index ? { ...p, ...next } : p) });
            return (
              <div key={entry.id} style={styles.itemCard}>
                <SField label="السنوات" value={entry.year} dir="ltr" onChange={v => set({ year: v })} />
                <LField label="الجهة / المؤسسة" value={entry.title} onChange={v => set({ title: v })} />
                <LField label="التفاصيل" value={entry.info} onChange={v => set({ info: v })} />
                <div style={{ marginTop: 10 }}>
                  <ItemControls index={index} total={content.education.entries.length}
                    onMove={dir => patch("education", { ...content.education, entries: moveItem(content.education.entries, index, dir) })}
                    onDelete={() => patch("education", { ...content.education, entries: content.education.entries.filter((_, i) => i !== index) })} />
                </div>
              </div>
            );
          })}
          <button type="button" style={styles.small} onClick={() => patch("education", { ...content.education, entries: [...content.education.entries, { id: uid(), year: "", title: { ar: "", en: "" }, info: { ar: "", en: "" } }] })}>+ إضافة مؤهل</button>
          <h3 style={{ ...styles.h3, marginTop: 20 }}>نصوص الشهادات في الرئيسية</h3>
          <LField label="عنوان منطقة الشهادات" value={content.education.certificatesTitle} onChange={v => patch("education", { ...content.education, certificatesTitle: v })} />
          <LField label="رابط كل الشهادات" value={content.education.allCertificatesLabel} onChange={v => patch("education", { ...content.education, allCertificatesLabel: v })} />
          <div style={styles.grid2}>
            <LField label="نص رابط الشهادة" value={content.education.certificateLinkLabel} onChange={v => patch("education", { ...content.education, certificateLinkLabel: v })} />
            <LField label="نص رابط Coursera" value={content.education.courseraLinkLabel} onChange={v => patch("education", { ...content.education, courseraLinkLabel: v })} />
          </div>
        </section>
      );

      case "certificates": return (
        <section style={styles.card}>
          <h2 style={styles.h2}>الشهادات ({visibleCerts} ظاهرة من {content.certificates.length})</h2>
          <p style={styles.muted}>عدّل أي شهادة أو أخفها أو احذفها أو أعد ترتيبها، وأضف شهادة برفع ملف أو برابط خارجي. الحذف النهائي لملف مرفوع من الإدارة يحذف ملفه أيضاً عند الحفظ.</p>
          <h3 style={styles.h3}>أقسام الشهادات</h3>
          {content.certificateCategories.map((category, index) => (
            <div key={category.key} style={styles.itemCard}>
              <LField label={`قسم ${index + 1}`} value={category.title}
                onChange={v => patch("certificateCategories", content.certificateCategories.map((c, i) => i === index ? { ...c, title: v } : c))} />
              <div style={{ marginTop: 10 }}>
                <ItemControls index={index} total={content.certificateCategories.length}
                  onMove={dir => patch("certificateCategories", moveItem(content.certificateCategories, index, dir))}
                  onDelete={() => patch("certificateCategories", content.certificateCategories.filter((_, i) => i !== index))} />
              </div>
            </div>
          ))}
          <button type="button" style={styles.small} onClick={() => patch("certificateCategories", [...content.certificateCategories, { key: `section-${uid()}`, title: { ar: "", en: "" } }])}>+ إضافة قسم شهادات</button>

          <h3 style={{ ...styles.h3, marginTop: 22 }}>نصوص صفحة الشهادات</h3>
          {(["eyebrow", "title", "intro", "downloadAllLabel", "viewLabel", "courseraLabel", "downloadLabel", "verifyLabel", "emptyLabel", "manageNote", "manageLinkLabel", "backLabel"] as const).map(key => (
            <LField key={key} label={{ eyebrow: "التمهيد", title: "العنوان", intro: "المقدمة ({count} = العدد)", downloadAllLabel: "زر تنزيل الكل", viewLabel: "عرض", courseraLabel: "عرض على Coursera", downloadLabel: "تنزيل", verifyLabel: "التحقق", emptyLabel: "لا شهادات", manageNote: "ملاحظة الإدارة", manageLinkLabel: "رابط الإدارة", backLabel: "العودة للرئيسية" }[key]}
              value={content.certificatesPage[key]} area={key === "intro"}
              onChange={v => patch("certificatesPage", { ...content.certificatesPage, [key]: v })} />
          ))}

          <h3 style={{ ...styles.h3, marginTop: 22 }}>كل الشهادات</h3>
          {content.certificates.map((certificate, index) => {
            const set = (next: Partial<typeof certificate>) =>
              patch("certificates", content.certificates.map((p, i) => i === index ? { ...p, ...next } : p));
            return (
              <div key={certificate.id} style={styles.itemCard}>
                <div style={{ ...styles.row, justifyContent: "space-between" }}>
                  <h3 style={styles.h3}>{certificate.titleTranslations?.ar || certificate.title}</h3>
                  {certificate.hidden && <span style={{ ...styles.badge, background: "#f3d2cd" }}>مخفية</span>}
                </div>
                <LField label="العنوان" value={certificate.titleTranslations ?? { ar: certificate.title, en: certificate.title }}
                  onChange={v => set({ title: v.ar || v.en, titleTranslations: v })} />
                <LField label="الجهة المانحة" value={certificate.issuedByTranslations ?? { ar: certificate.issuedBy ?? "", en: certificate.issuedBy ?? "" }}
                  onChange={v => set({ issuedBy: v.ar || undefined, issuedByTranslations: v })} />
                <div style={styles.grid2}>
                  <SField label="السنة" value={certificate.year ?? ""} onChange={v => set({ year: v || undefined })} />
                  <label><span style={styles.label}>القسم</span>
                    <select style={styles.input} value={certificate.category ?? "attaa"}
                      onChange={e => set({ category: e.target.value as typeof certificate.category })}>
                      {content.certificateCategories.map(category => <option key={category.key} value={category.key}>{category.title.ar || category.key}</option>)}
                    </select></label>
                </div>
                <SField label="رابط/مسار ملف الشهادة" value={certificate.fileUrl} dir="ltr" onChange={v => set({ fileUrl: v })} />
                <label style={{ display: "block" }}><span style={styles.label}>استبدال ملف الشهادة (PDF/JPG/PNG/WebP حتى 3MB)</span>
                  <input style={styles.input} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                    onChange={async e => {
                      const file = e.target.files?.[0]; e.target.value = "";
                      if (!file) return;
                      const result = await stage(file, "certificates", certificate.title);
                      if (!result) { setStatus({ kind: "error", text: "اختر ملف شهادة صحيحاً حتى 3MB." }); return; }
                      set({ fileUrl: result.publicUrl, contentType: result.contentType });
                    }} /></label>
                <SField label="رابط التحقق (اختياري)" value={certificate.verifyUrl ?? ""} dir="ltr" placeholder="https://…"
                  onChange={v => set({ verifyUrl: v || undefined })} />
                <div style={{ ...styles.row, marginTop: 12 }}>
                  <button type="button" style={styles.small} onClick={() => set({ hidden: !certificate.hidden })}>
                    {certificate.hidden ? "إظهار" : "إخفاء"}
                  </button>
                  <a href={previewFor(certificate.fileUrl)} target="_blank" rel="noreferrer">عرض الشهادة</a>
                  <ItemControls index={index} total={content.certificates.length}
                    onMove={dir => patch("certificates", moveItem(content.certificates, index, dir))}
                    onDelete={() => {
                      if (certificate.fileUrl.startsWith("/assets/portfolio/certificates/")) {
                        setPendingDeletes(current => [...current, `client/public${certificate.fileUrl}`]);
                      }
                      patch("certificates", content.certificates.filter((_, i) => i !== index));
                    }} />
                </div>
              </div>
            );
          })}
          <button type="button" style={styles.button} onClick={() => patch("certificates", [...content.certificates, {
            id: uid(), category: (content.certificateCategories[0]?.key ?? "workshops") as never,
            title: "", titleTranslations: { ar: "", en: "" }, fileUrl: "",
            issuedBy: "", issuedByTranslations: { ar: "", en: "" }, year: String(new Date().getFullYear()),
            contentType: "application/pdf",
          }])}>+ إضافة شهادة (ثم ارفع ملفها أو ضع رابطها)</button>
        </section>
      );
      case "contact": return (
        <section style={styles.card}>
          <h2 style={styles.h2}>التواصل والروابط</h2>
          <LField label="التمهيد" value={content.contact.eyebrow} onChange={v => patch("contact", { ...content.contact, eyebrow: v })} />
          <LField label="العنوان" value={content.contact.title} area onChange={v => patch("contact", { ...content.contact, title: v })} />
          <LField label="الوصف" value={content.contact.description} area onChange={v => patch("contact", { ...content.contact, description: v })} />
          <LField label="ختم التواصل" value={content.contact.stamp} onChange={v => patch("contact", { ...content.contact, stamp: v })} />
          <span style={styles.label}>روابط التواصل والاجتماعي</span>
          {content.contact.links.map((link, index) => {
            const set = (next: Partial<typeof link>) =>
              patch("contact", { ...content.contact, links: content.contact.links.map((p, i) => i === index ? { ...p, ...next } : p) });
            return (
              <div key={link.id} style={styles.itemCard}>
                <LField label="التسمية" value={link.label} onChange={v => set({ label: v })} />
                <SField label="القيمة المعروضة (إيميل/رقم/حساب)" value={link.value} dir="ltr" onChange={v => set({ value: v })} />
                <SField label="الرابط" value={link.href} dir="ltr" placeholder="https://… أو mailto:…" onChange={v => set({ href: v })} />
                <label><span style={styles.label}>الأيقونة</span>
                  <select style={styles.input} value={link.icon} onChange={e => set({ icon: e.target.value })}>
                    <option value="github">GitHub</option><option value="linkedin">LinkedIn</option>
                    <option value="instagram">Instagram</option><option value="mail">بريد</option>
                    <option value="whatsapp">WhatsApp</option><option value="globe">موقع</option><option value="link">رابط عام</option>
                  </select></label>
                <div style={{ marginTop: 10 }}>
                  <ItemControls index={index} total={content.contact.links.length}
                    onMove={dir => patch("contact", { ...content.contact, links: moveItem(content.contact.links, index, dir) })}
                    onDelete={() => patch("contact", { ...content.contact, links: content.contact.links.filter((_, i) => i !== index) })} />
                </div>
              </div>
            );
          })}
          <button type="button" style={styles.small} onClick={() => patch("contact", { ...content.contact, links: [...content.contact.links, { id: uid(), label: { ar: "", en: "" }, value: "", href: "", icon: "link" }] })}>+ إضافة رابط تواصل</button>
          <div style={styles.grid2}>
            <LField label="تسمية الموقع" value={content.contact.locationLabel} onChange={v => patch("contact", { ...content.contact, locationLabel: v })} />
            <LField label="قيمة الموقع" value={content.contact.locationValue} onChange={v => patch("contact", { ...content.contact, locationValue: v })} />
          </div>
        </section>
      );
      case "footer": return (
        <section style={styles.card}>
          <h2 style={styles.h2}>التذييل والتنقل</h2>
          <span style={styles.label}>روابط التنقل في الرأس</span>
          {content.nav.map((item, index) => (
            <div key={item.id} style={styles.itemCard}>
              <LField label="التسمية" value={item.label}
                onChange={v => patch("nav", content.nav.map((p, i) => i === index ? { ...p, label: v } : p))} />
              <SField label="الرابط" value={item.href} dir="ltr" placeholder="#about أو https://…"
                onChange={v => patch("nav", content.nav.map((p, i) => i === index ? { ...p, href: v } : p))} />
              <div style={{ marginTop: 10 }}>
                <ItemControls index={index} total={content.nav.length}
                  onMove={dir => patch("nav", moveItem(content.nav, index, dir))}
                  onDelete={() => patch("nav", content.nav.filter((_, i) => i !== index))} />
              </div>
            </div>
          ))}
          <button type="button" style={styles.small} onClick={() => patch("nav", [...content.nav, { id: uid(), label: { ar: "", en: "" }, href: "#" }])}>+ إضافة رابط تنقل</button>
          <h3 style={{ ...styles.h3, marginTop: 20 }}>نصوص الواجهة</h3>
          <div style={styles.grid2}>
            <LField label="زر التواصل المباشر" value={content.ui.directContact} onChange={v => patch("ui", { ...content.ui, directContact: v })} />
            <LField label="رابط الشهادات" value={content.ui.certificatesNav} onChange={v => patch("ui", { ...content.ui, certificatesNav: v })} />
            <LField label="رابط الرئيسية" value={content.ui.homeNav} onChange={v => patch("ui", { ...content.ui, homeNav: v })} />
            <LField label="الوضع الفاتح" value={content.ui.themeLight} onChange={v => patch("ui", { ...content.ui, themeLight: v })} />
            <LField label="الوضع الليلي" value={content.ui.themeDark} onChange={v => patch("ui", { ...content.ui, themeDark: v })} />
          </div>
          <h3 style={{ ...styles.h3, marginTop: 20 }}>التذييل</h3>
          <LField label="حقوق النشر" value={content.footer.copyright} onChange={v => patch("footer", { ...content.footer, copyright: v })} />
          <LField label="رابط العودة للأعلى" value={content.footer.topLabel} onChange={v => patch("footer", { ...content.footer, topLabel: v })} />
          <SField label="ملاحظة التذييل" value={content.footer.note} onChange={v => patch("footer", { ...content.footer, note: v })} />
        </section>
      );
      case "custom": return (
        <section style={styles.card}>
          <h2 style={styles.h2}>حقول إضافية</h2>
          <p style={styles.muted}>أضف حقل نص أو رابط أو ملف أو صورة واختر القسم الذي يظهر فيه على الموقع، بالعربية والإنجليزية، مع إعادة الترتيب والحذف.</p>
          <CustomFieldsEditor fields={content.customFields} stage={stage} previewFor={previewFor}
            onChange={fields => patch("customFields", fields)} />
        </section>
      );
      case "files": return (
        <section style={styles.card}>
          <h2 style={styles.h2}>السيرة الذاتية والملفات العامة</h2>
          <h3 style={styles.h3}>السيرة الذاتية</h3>
          <p style={styles.muted}>
            الرابط الحالي: {content.resume
              ? <a href={previewFor(content.resume.fileUrl)} target="_blank" rel="noreferrer" dir="ltr">{content.resume.fileUrl}</a>
              : "لا توجد سيرة منشورة"}
            {content.resume?.updatedAt ? ` · آخر تحديث: ${new Date(content.resume.updatedAt).toLocaleString("ar")}` : ""}
          </p>
          <label style={{ display: "block" }}><span style={styles.label}>استبدال السيرة (PDF حتى 3MB)</span>
            <input style={styles.input} type="file" accept=".pdf,application/pdf" onChange={async e => {
              const file = e.target.files?.[0]; e.target.value = "";
              if (!file) return;
              if (file.size > MAX_BYTES || (await detectContentType(file)) !== "application/pdf") {
                setStatus({ kind: "error", text: "السيرة يجب أن تكون PDF صحيحاً لا يتجاوز 3MB." }); return;
              }
              const base64 = await fileToBase64(file);
              setPendingFiles(current => [...current.filter(item => item.path !== CV_REPO_PATH),
                { path: CV_REPO_PATH, base64, previewUrl: URL.createObjectURL(file) }]);
              patch("resume", { fileUrl: CV_PUBLIC_URL, fileName: file.name.slice(0, 200) || "Mokhtar_CV.pdf", updatedAt: new Date().toISOString() });
              setStatus({ kind: "info", text: "تم تجهيز السيرة الجديدة. اضغط «حفظ ونشر» لتطبيقها." });
            }} /></label>
          {content.resume && <button type="button" style={{ ...styles.danger, marginTop: 10 }}
            onClick={() => { if (window.confirm("إخفاء زر تنزيل السيرة من الموقع؟")) patch("resume", null); }}>إخفاء السيرة من الموقع</button>}

          <h3 style={{ ...styles.h3, marginTop: 24 }}>ملفات عامة ({documents.length})</h3>
          <p style={styles.muted}>ملفات PDF أو صور برابط عام على موقعك، لا تظهر تلقائياً في الصفحات.</p>
          {documents.map((documentItem, index) => (
            <div key={documentItem.id} style={styles.itemCard}>
              <SField label="عنوان الملف" value={documentItem.title}
                onChange={v => setDocuments(documents.map((d, i) => i === index ? { ...d, title: v } : d))} />
              <p style={styles.muted}><a href={previewFor(documentItem.fileUrl)} target="_blank" rel="noreferrer" dir="ltr">{documentItem.fileUrl}</a></p>
              <ItemControls index={index} total={documents.length}
                onMove={dir => setDocuments(moveItem(documents, index, dir))}
                onDelete={() => {
                  setPendingDeletes(current => [...current, `client/public${documentItem.fileUrl}`]);
                  setDocuments(documents.filter((_, i) => i !== index));
                }} />
            </div>
          ))}
          <label style={{ display: "block" }}><span style={styles.label}>رفع ملف عام جديد (حتى 3MB)</span>
            <input style={styles.input} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
              onChange={async e => {
                const file = e.target.files?.[0]; e.target.value = "";
                if (!file) return;
                const title = file.name.replace(/\.[^.]+$/, "");
                const result = await stage(file, "uploads", title);
                if (!result) { setStatus({ kind: "error", text: "اختر ملف PDF أو JPG أو PNG أو WebP صحيحاً حتى 3MB." }); return; }
                setDocuments(current => [...current, { id: uid(), title, fileUrl: result.publicUrl, uploadedAt: new Date().toISOString() }]);
              }} /></label>
        </section>
      );
      default: return null;
    }
  };

  return (
    <div style={styles.page} dir="rtl" lang="ar">
      <main style={styles.wrap}>
        <p style={{ ...styles.muted, margin: 0 }}>مختار البرتاني · إدارة مقيدة ببريد صاحب الموقع</p>
        <h1 style={styles.h1}>إدارة كل بيانات الموقع</h1>
        <p style={styles.muted}>
          عدّل الهوية والشعار والصورة وكل الأقسام والمشاريع والخبرات والمهارات والتعليم والشهادات
          والروابط، وأضف حقولاً وصوراً وملفات. كل حفظ يُنفَّذ خادمياً كـ commit في مستودع
          <b dir="ltr"> mr1is/mokhtar </b> على فرع main، ثم ينشر Vercel الموقع تلقائياً.
          حد كل ملف مرفوع 3MB؛ إن رفعت ملفات كبيرة عدة احفظ على دفعات.
        </p>
        <div style={{ ...styles.row, marginBottom: 18 }}>
          <a href="/">الرئيسية</a>
          <a href="/certificates">صفحة الشهادات ({visibleCerts} ظاهرة)</a>
          <a href="https://github.com/mr1is/mokhtar" target="_blank" rel="noreferrer">المستودع</a>
          {sessionEmail && <span style={styles.badge} dir="ltr">{sessionEmail}</span>}
          {sessionEmail && <button type="button" style={styles.ghost} onClick={logout}>تسجيل الخروج</button>}
        </div>

        {status && (
          <section style={{
            ...styles.card,
            borderColor: status.kind === "error" ? "#e0aaa4" : "#b9d2b2",
            background: status.kind === "error" ? "#fff4f2" : "#f4fbf1",
          }} role="status">
            <p style={{ margin: 0, lineHeight: 1.8 }}>{status.text}</p>
            {status.commitUrl && <p style={{ margin: "8px 0 0" }}><a href={status.commitUrl} target="_blank" rel="noreferrer">عرض الـ commit في GitHub</a></p>}
            {deployNote && <p style={{ ...styles.muted, margin: "8px 0 0" }}>{deployNote}</p>}
          </section>
        )}

        {!sessionEmail ? (
          <section style={styles.card}>
            <h2 style={styles.h2}>الدخول بحساب Google لصاحب الموقع فقط</h2>
            <p style={styles.muted}>
              سجّل الدخول بحساب Google الخاص بك. سيتحقق الخادم من توقيع Google ومن أن البريد
              هو البريد الوحيد المسموح؛ أي حساب آخر سيُرفض ولن يستطيع التحرير أو الرفع أو الحذف.
            </p>
            {configured === false ? (
              <p style={{ ...styles.muted, color: "#a42318" }}>
                إعداد دخول Google لم يكتمل بعد في Vercel. الدخول معطّل بأمان حتى اكتمال الإعداد.
              </p>
            ) : (
              <div style={{ marginTop: 16, minHeight: 44 }} dir="ltr">
                <div ref={googleButtonRef} aria-label="تسجيل الدخول باستخدام Google" />
                {busy === "connect" && <p style={styles.muted}>جارٍ التحقق من حساب Google…</p>}
              </div>
            )}
          </section>
        ) : (
          <>
            <nav aria-label="أقسام الإدارة" style={{ ...styles.row, marginBottom: 18, position: "sticky", top: 8, zIndex: 40, background: "#f6f1e7", padding: "8px 0" }}>
              {SECTIONS.map(item => (
                <button key={item.key} type="button" aria-pressed={section === item.key}
                  style={section === item.key ? styles.navBtnActive : styles.navBtn}
                  onClick={() => setSection(item.key)}>{item.label}</button>
              ))}
            </nav>
            {renderSection()}
            <section style={styles.card}>
              <h2 style={styles.h2}>أدوات المسودة</h2>
              <div style={styles.row}>
                <button type="button" style={styles.ghost} disabled={!dirty || Boolean(busy)} onClick={discard}>تجاهل التعديلات غير المحفوظة</button>
                <button type="button" style={styles.ghost} disabled={Boolean(busy)} onClick={resetDefaults}>استعادة البيانات الافتراضية في المسودة</button>
                <button type="button" style={styles.ghost} disabled={Boolean(busy)} onClick={() => { void loadLatest(); }}>إعادة تحميل أحدث نسخة محفوظة</button>
              </div>
            </section>
          </>
        )}
      </main>

      {sessionEmail && (
        <div style={styles.saveBar}>
          <div style={{ maxWidth: 980, margin: "0 auto", ...styles.row, justifyContent: "space-between" }}>
            <span>{dirty ? "لديك تعديلات غير محفوظة." : "كل التعديلات محفوظة."}
              {pendingFiles.length > 0 ? ` (${pendingFiles.length} ملف مرفوع بانتظار الحفظ)` : ""}</span>
            <div style={styles.row}>
              <button type="button" style={{ ...styles.ghost, color: "#fff", borderColor: "rgba(255,255,255,.5)" }}
                disabled={!dirty || Boolean(busy)} onClick={discard}>تجاهل</button>
              <button type="button" style={styles.button} disabled={!dirty || Boolean(busy)} onClick={save}>
                {busy === "save" ? "جارٍ الحفظ والنشر…" : "حفظ ونشر"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
