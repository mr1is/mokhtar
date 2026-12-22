/**
 * لوحة إدارة ثابتة تعتمد GitHub مباشرة (بدون خادم خلفي):
 * - الرمز يدخله صاحب الموقع في متصفحه فقط ويُحفظ في sessionStorage.
 * - كل رفع/حذف يُنفَّذ كـ commit واحد ذرّي عبر GitHub Git Data API
 *   (blob + tree + commit + ref) على فرع main، ثم ينشر Vercel تلقائياً.
 * - الرمز لا يُرسل إلا إلى api.github.com ولا يُحفظ في المستودع أو الحزمة.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  defaultPortfolioContent,
  type CertificateCategory,
  type PortfolioCertificate,
} from "@shared/portfolioContent";
import { siteDocuments, type SiteDocument, type SiteDocumentsOverlay } from "@/lib/siteDocuments";

const OWNER = "mr1is";
const REPO = "mokhtar";
const BRANCH = "main";
const API = "https://api.github.com";
const DATA_PATH = "client/src/data/siteDocuments.json";
const CERT_DIR = "client/public/assets/portfolio/certificates";
const UPLOAD_DIR = "client/public/assets/portfolio/uploads";
const CV_REPO_PATH = "client/public/assets/portfolio/resume/Moktar_CV1.pdf";
const CV_PUBLIC_URL = "/assets/portfolio/resume/Moktar_CV1.pdf";
const TOKEN_KEY = "mokhtar-github-admin-token";
const MAX_CERT_BYTES = 20 * 1024 * 1024;
const MAX_CV_BYTES = 10 * 1024 * 1024;
const MAX_DOC_BYTES = 20 * 1024 * 1024;

const CATEGORIES: { key: CertificateCategory; label: string }[] = [
  { key: "coursera", label: "شهادات Coursera" },
  { key: "emc-english", label: "معهد EMC للغة الإنجليزية" },
  { key: "shiraa", label: "شِراع 2026" },
  { key: "attaa", label: "العطاء الرقمية" },
  { key: "workshops", label: "شهادات الورش" },
];

type ContentType = PortfolioCertificate["contentType"];
type TreeEntry = { path: string; mode: "100644"; type: "blob"; sha: string | null };
type Status = { kind: "info" | "success" | "error"; text: string; commitUrl?: string } | null;

function emptyOverlay(): SiteDocumentsOverlay {
  return { certificates: [], hiddenCertificateIds: [], resume: null, documents: [] };
}

function normalizeOverlay(value: unknown): SiteDocumentsOverlay {
  const raw = (value ?? {}) as Partial<SiteDocumentsOverlay>;
  return {
    certificates: Array.isArray(raw.certificates) ? raw.certificates : [],
    hiddenCertificateIds: Array.isArray(raw.hiddenCertificateIds) ? raw.hiddenCertificateIds : [],
    resume: raw.resume ?? null,
    documents: Array.isArray(raw.documents) ? raw.documents : [],
  };
}

function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return slug || "file";
}

async function detectContentType(file: File): Promise<ContentType | null> {
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const ascii = String.fromCharCode(...head);
  if (ascii.startsWith("%PDF")) return "application/pdf";
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return "image/jpeg";
  if (head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47) return "image/png";
  if (ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP") return "image/webp";
  return null;
}

function extensionFor(contentType: ContentType): string {
  return {
    "application/pdf": "pdf",
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  }[contentType];
}

async function fileToBase64(file: File): Promise<string> {
  const buffer = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < buffer.length; i += chunk) {
    binary += String.fromCharCode(...buffer.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToUtf8(value: string): string {
  const binary = atob(value.replace(/\n/g, ""));
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function utf8ToBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach(byte => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

class GitHubError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function github(token: string, path: string, init: RequestInit = {}): Promise<any> {
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(init.headers ?? {}),
    },
  });
  const text = await response.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!response.ok) {
    throw new GitHubError(response.status, data?.message || `HTTP ${response.status}`);
  }
  return data;
}

function arabicError(error: unknown): string {
  if (error instanceof GitHubError) {
    if (error.status === 401) return "الرمز غير صحيح أو منتهي الصلاحية. أنشئ رمزاً جديداً وحاول مجدداً.";
    if (error.status === 403) return "GitHub رفض الطلب: تأكد أن الرمز له صلاحية Contents: Read and write على مستودع mokhtar فقط، وأنك لم تتجاوز حد الطلبات.";
    if (error.status === 404) return "لم يتم العثور على المستودع أو الملف. تأكد أن الرمز مخصص لمستودع mr1is/mokhtar.";
    if (error.status === 409 || error.status === 422) return "تغيّر فرع main أثناء الحفظ. حدّث الصفحة وحاول مرة أخرى.";
    return `خطأ من GitHub (${error.status}): ${error.message}`;
  }
  return error instanceof Error ? error.message : "حدث خطأ غير متوقع.";
}

type CommitPlan = {
  message: string;
  /** يعيد البيانات الجديدة، أو null إذا لم يعد هناك تغيير مطلوب. */
  mutate: (overlay: SiteDocumentsOverlay) => SiteDocumentsOverlay | null;
  /** ملفات إضافية تُرفع في نفس الـ commit (المحتوى base64). */
  files?: { path: string; base64: string }[];
  /** مسارات تُحذف في نفس الـ commit. */
  deletes?: string[];
};

/**
 * تنفيذ ذرّي: يقرأ أحدث HEAD وبيانات الموقع، ثم blob/tree/commit/ref.
 * عند تعارض HEAD يعيد المحاولة من أحدث حالة حتى لا يضيع أي تغيير متزامن.
 */
async function commitAtomically(token: string, plan: CommitPlan): Promise<{ sha: string; url: string; overlay: SiteDocumentsOverlay }> {
  let lastError: unknown = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const ref = await github(token, `/repos/${OWNER}/${REPO}/git/ref/heads/${BRANCH}`);
      const headSha: string = ref.object.sha;
      const headCommit = await github(token, `/repos/${OWNER}/${REPO}/git/commits/${headSha}`);
      const baseTree: string = headCommit.tree.sha;

      let overlay = emptyOverlay();
      try {
        const current = await github(
          token,
          `/repos/${OWNER}/${REPO}/contents/${DATA_PATH}?ref=${headSha}`,
        );
        if (current?.content) overlay = normalizeOverlay(JSON.parse(base64ToUtf8(current.content)));
      } catch (error) {
        if (!(error instanceof GitHubError && error.status === 404)) throw error;
      }

      const nextOverlay = plan.mutate(structuredClone(overlay));
      if (!nextOverlay && !(plan.files?.length || plan.deletes?.length)) {
        throw new Error("لا يوجد تغيير جديد لحفظه.");
      }

      const entries: TreeEntry[] = [];
      for (const file of plan.files ?? []) {
        const blob = await github(token, `/repos/${OWNER}/${REPO}/git/blobs`, {
          method: "POST",
          body: JSON.stringify({ content: file.base64, encoding: "base64" }),
        });
        entries.push({ path: file.path, mode: "100644", type: "blob", sha: blob.sha });
      }
      if (nextOverlay) {
        const json = `${JSON.stringify(nextOverlay, null, 2)}\n`;
        const blob = await github(token, `/repos/${OWNER}/${REPO}/git/blobs`, {
          method: "POST",
          body: JSON.stringify({ content: utf8ToBase64(json), encoding: "base64" }),
        });
        entries.push({ path: DATA_PATH, mode: "100644", type: "blob", sha: blob.sha });
      }
      for (const path of plan.deletes ?? []) {
        entries.push({ path, mode: "100644", type: "blob", sha: null });
      }

      const tree = await github(token, `/repos/${OWNER}/${REPO}/git/trees`, {
        method: "POST",
        body: JSON.stringify({ base_tree: baseTree, tree: entries }),
      });
      const commit = await github(token, `/repos/${OWNER}/${REPO}/git/commits`, {
        method: "POST",
        body: JSON.stringify({ message: plan.message, tree: tree.sha, parents: [headSha] }),
      });
      await github(token, `/repos/${OWNER}/${REPO}/git/refs/heads/${BRANCH}`, {
        method: "PATCH",
        body: JSON.stringify({ sha: commit.sha, force: false }),
      });
      return { sha: commit.sha, url: commit.html_url, overlay: nextOverlay ?? overlay };
    } catch (error) {
      lastError = error;
      const retryable =
        error instanceof GitHubError && (error.status === 409 || error.status === 422);
      if (!retryable || attempt === 2) throw error;
    }
  }
  throw lastError ?? new Error("تعذّر الحفظ.");
}

const styles: Record<string, CSSProperties> = {
  page: { minHeight: "100vh", background: "#f6f1e7", color: "#17324a", fontFamily: "system-ui, 'Segoe UI', Tahoma, Arial, sans-serif", padding: "24px 16px 64px" },
  wrap: { maxWidth: 920, margin: "0 auto" },
  card: { background: "#fffdf8", border: "1px solid #e3d7c3", borderRadius: 16, padding: 20, marginBottom: 18, boxShadow: "0 8px 30px rgba(23,50,74,.06)" },
  h1: { fontSize: 30, margin: "8px 0 6px" },
  h2: { fontSize: 20, margin: "0 0 12px" },
  muted: { color: "#5d6b78", lineHeight: 1.8 },
  label: { display: "block", fontWeight: 700, margin: "14px 0 6px" },
  input: { width: "100%", boxSizing: "border-box", padding: "11px 12px", border: "1px solid #cbbfa8", borderRadius: 10, background: "#fff", fontSize: 16 },
  button: { background: "#b46a2b", color: "#fff", border: 0, borderRadius: 10, padding: "11px 18px", fontWeight: 800, cursor: "pointer", fontSize: 15 },
  ghost: { background: "transparent", color: "#17324a", border: "1px solid #cbbfa8", borderRadius: 10, padding: "10px 16px", fontWeight: 700, cursor: "pointer" },
  danger: { background: "transparent", color: "#a42318", border: "1px solid #e0aaa4", borderRadius: 8, padding: "6px 12px", fontWeight: 700, cursor: "pointer" },
  row: { display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" },
  item: { display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", padding: "12px 0", borderTop: "1px solid #eee3d2" },
  badge: { display: "inline-block", background: "#f0e4cf", borderRadius: 999, padding: "2px 10px", fontSize: 12, fontWeight: 700, marginInlineStart: 8 },
};

export default function GitHubAdmin() {
  const [token, setToken] = useState(() => {
    try {
      return sessionStorage.getItem(TOKEN_KEY) ?? "";
    } catch {
      return "";
    }
  });
  const [tokenInput, setTokenInput] = useState("");
  const [connected, setConnected] = useState(false);
  const [busy, setBusy] = useState("");
  const [status, setStatus] = useState<Status>(null);
  const [overlay, setOverlay] = useState<SiteDocumentsOverlay>(() => normalizeOverlay(siteDocuments));
  const [deployNote, setDeployNote] = useState("");
  const pollTimer = useRef<number | null>(null);

  const [certTitle, setCertTitle] = useState("");
  const [certIssuer, setCertIssuer] = useState("");
  const [certYear, setCertYear] = useState(String(new Date().getFullYear()));
  const [certCategory, setCertCategory] = useState<CertificateCategory>("workshops");
  const [certVerifyUrl, setCertVerifyUrl] = useState("");
  const [certFile, setCertFile] = useState<File | null>(null);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [docTitle, setDocTitle] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);

  useEffect(() => {
    document.title = "إدارة الموقع | مختار البرتاني";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => {
      meta.remove();
      if (pollTimer.current) window.clearInterval(pollTimer.current);
    };
  }, []);

  const validateToken = useCallback(async (candidate: string) => {
    const repo = await github(candidate, `/repos/${OWNER}/${REPO}`);
    if (!repo?.permissions?.push) {
      throw new Error("هذا الرمز لا يملك صلاحية الكتابة على مستودع mokhtar. أنشئ Fine-grained token بصلاحية Contents: Read and write لهذا المستودع فقط.");
    }
    return repo;
  }, []);

  const refreshOverlay = useCallback(async (candidate: string) => {
    try {
      const current = await github(candidate, `/repos/${OWNER}/${REPO}/contents/${DATA_PATH}?ref=${BRANCH}`);
      if (current?.content) setOverlay(normalizeOverlay(JSON.parse(base64ToUtf8(current.content))));
    } catch (error) {
      if (!(error instanceof GitHubError && error.status === 404)) throw error;
    }
  }, []);

  useEffect(() => {
    if (!token || connected) return;
    let cancelled = false;
    (async () => {
      try {
        await validateToken(token);
        await refreshOverlay(token);
        if (!cancelled) {
          setConnected(true);
          setStatus({ kind: "success", text: "تم التحقق من الرمز. يمكنك الآن الرفع والحفظ." });
        }
      } catch (error) {
        if (!cancelled) {
          setStatus({ kind: "error", text: arabicError(error) });
          try {
            sessionStorage.removeItem(TOKEN_KEY);
          } catch { /* ignore */ }
          setToken("");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, connected, validateToken, refreshOverlay]);

  const connect = async () => {
    const candidate = tokenInput.trim();
    if (!candidate) {
      setStatus({ kind: "error", text: "الصق رمز GitHub أولاً." });
      return;
    }
    setBusy("connect");
    setStatus(null);
    try {
      await validateToken(candidate);
      await refreshOverlay(candidate);
      try {
        sessionStorage.setItem(TOKEN_KEY, candidate);
      } catch { /* ignore */ }
      setToken(candidate);
      setTokenInput("");
      setConnected(true);
      setStatus({ kind: "success", text: "تم الاتصال بالمستودع بنجاح. الرمز محفوظ في جلسة هذا التبويب فقط." });
    } catch (error) {
      setStatus({ kind: "error", text: arabicError(error) });
    } finally {
      setBusy("");
    }
  };

  const logout = () => {
    try {
      sessionStorage.removeItem(TOKEN_KEY);
    } catch { /* ignore */ }
    setToken("");
    setConnected(false);
    setStatus({ kind: "info", text: "تم مسح الرمز من جلسة المتصفح." });
  };

  const pollDeployment = useCallback((sha: string) => {
    if (pollTimer.current) window.clearInterval(pollTimer.current);
    setDeployNote("تم الحفظ في GitHub. جارٍ متابعة حالة النشر على Vercel…");
    let tries = 0;
    pollTimer.current = window.setInterval(async () => {
      tries += 1;
      try {
        const checks = await github(token, `/repos/${OWNER}/${REPO}/commits/${sha}/check-runs`);
        const runs: any[] = checks?.check_runs ?? [];
        const vercel = runs.find(run => /vercel/i.test(run.name ?? ""));
        if (vercel?.status === "completed") {
          setDeployNote(
            vercel.conclusion === "success"
              ? "اكتمل النشر على Vercel. حدّث صفحة الشهادات أو الرئيسية لرؤية التغيير."
              : "انتهى فحص النشر دون نجاح. افتح رابط الـ commit لمراجعة التفاصيل.",
          );
          if (pollTimer.current) window.clearInterval(pollTimer.current);
          return;
        }
      } catch { /* المتابعة اختيارية */ }
      if (tries >= 18) {
        setDeployNote("النشر يستغرق عادة دقيقة أو دقيقتين. حدّث الموقع بعد قليل للتحقق.");
        if (pollTimer.current) window.clearInterval(pollTimer.current);
      }
    }, 10000);
  }, [token]);

  const runCommit = async (busyKey: string, plan: CommitPlan, successText: string) => {
    setBusy(busyKey);
    setStatus(null);
    setDeployNote("");
    try {
      const result = await commitAtomically(token, plan);
      setOverlay(result.overlay);
      setStatus({ kind: "success", text: successText, commitUrl: result.url });
      pollDeployment(result.sha);
      return true;
    } catch (error) {
      setStatus({ kind: "error", text: arabicError(error) });
      return false;
    } finally {
      setBusy("");
    }
  };

  const uploadCertificate = async () => {
    if (!certFile) return setStatus({ kind: "error", text: "اختر ملف الشهادة أولاً." });
    if (!certTitle.trim()) return setStatus({ kind: "error", text: "اكتب عنوان الشهادة." });
    if (certFile.size > MAX_CERT_BYTES) return setStatus({ kind: "error", text: "حجم الشهادة أكبر من 20MB. صغّر الملف وحاول مجدداً." });
    if (certVerifyUrl.trim() && !/^https:\/\//i.test(certVerifyUrl.trim())) {
      return setStatus({ kind: "error", text: "رابط التحقق يجب أن يبدأ بـ https://" });
    }
    const contentType = await detectContentType(certFile);
    if (!contentType) return setStatus({ kind: "error", text: "نوع الملف غير مدعوم. المسموح: PDF أو JPG أو PNG أو WebP فقط." });

    const stamp = Date.now().toString(36);
    const id = `${slugify(certTitle)}-${stamp}`;
    const fileName = `${id}.${extensionFor(contentType)}`;
    const certificate: PortfolioCertificate = {
      id,
      category: certCategory,
      title: certTitle.trim(),
      titleTranslations: { ar: certTitle.trim(), en: certTitle.trim() },
      fileUrl: `/assets/portfolio/certificates/${fileName}`,
      issuedBy: certIssuer.trim() || undefined,
      issuedByTranslations: certIssuer.trim()
        ? { ar: certIssuer.trim(), en: certIssuer.trim() }
        : undefined,
      year: certYear.trim() || undefined,
      verifyUrl: certVerifyUrl.trim() || undefined,
      contentType,
    };
    const base64 = await fileToBase64(certFile);
    const ok = await runCommit(
      "certificate",
      {
        message: `feat: add certificate ${certificate.title}`,
        files: [{ path: `${CERT_DIR}/${fileName}`, base64 }],
        mutate: current => ({
          ...current,
          certificates: [...current.certificates.filter(item => item.id !== id), certificate],
          hiddenCertificateIds: current.hiddenCertificateIds.filter(item => item !== id),
        }),
      },
      "تم رفع الشهادة وحفظها في GitHub. ستظهر في صفحة الشهادات بعد اكتمال النشر.",
    );
    if (ok) {
      setCertTitle("");
      setCertIssuer("");
      setCertVerifyUrl("");
      setCertFile(null);
    }
  };

  const uploadCv = async () => {
    if (!cvFile) return setStatus({ kind: "error", text: "اختر ملف السيرة الذاتية PDF أولاً." });
    if (cvFile.size > MAX_CV_BYTES) return setStatus({ kind: "error", text: "حجم السيرة أكبر من 10MB." });
    const contentType = await detectContentType(cvFile);
    if (contentType !== "application/pdf") return setStatus({ kind: "error", text: "السيرة الذاتية يجب أن تكون ملف PDF صحيحاً." });
    const base64 = await fileToBase64(cvFile);
    const ok = await runCommit(
      "cv",
      {
        message: "feat: update CV from admin",
        files: [{ path: CV_REPO_PATH, base64 }],
        mutate: current => ({
          ...current,
          resume: {
            fileUrl: CV_PUBLIC_URL,
            fileName: "Mokhtar_CV.pdf",
            updatedAt: new Date().toISOString(),
          },
        }),
      },
      "تم استبدال السيرة الذاتية وحفظها في GitHub. سيعمل رابط التنزيل الحالي بالنسخة الجديدة بعد النشر.",
    );
    if (ok) setCvFile(null);
  };

  const uploadDocument = async () => {
    if (!docFile) return setStatus({ kind: "error", text: "اختر الملف أولاً." });
    if (docFile.size > MAX_DOC_BYTES) return setStatus({ kind: "error", text: "حجم الملف أكبر من 20MB." });
    const contentType = await detectContentType(docFile);
    if (!contentType) return setStatus({ kind: "error", text: "الملفات العامة المدعومة هنا: PDF أو JPG أو PNG أو WebP." });
    const title = docTitle.trim() || docFile.name.replace(/\.[^.]+$/, "");
    const id = `${slugify(title)}-${Date.now().toString(36)}`;
    const fileName = `${id}.${extensionFor(contentType)}`;
    const documentItem: SiteDocument = {
      id,
      title,
      fileUrl: `/assets/portfolio/uploads/${fileName}`,
      uploadedAt: new Date().toISOString(),
    };
    const base64 = await fileToBase64(docFile);
    const ok = await runCommit(
      "document",
      {
        message: `feat: upload document ${title}`,
        files: [{ path: `${UPLOAD_DIR}/${fileName}`, base64 }],
        mutate: current => ({
          ...current,
          documents: [...current.documents.filter(item => item.id !== id), documentItem],
        }),
      },
      `تم رفع الملف. رابطه العام بعد النشر: ${documentItem.fileUrl}`,
    );
    if (ok) {
      setDocTitle("");
      setDocFile(null);
    }
  };

  const hideCertificate = async (certificate: PortfolioCertificate) => {
    if (!window.confirm(`إخفاء «${certificate.title}» من الموقع؟ لن يُحذف ملفها.`)) return;
    await runCommit(
      `hide-${certificate.id}`,
      {
        message: `feat: hide certificate ${certificate.title}`,
        mutate: current =>
          current.hiddenCertificateIds.includes(certificate.id)
            ? null
            : { ...current, hiddenCertificateIds: [...current.hiddenCertificateIds, certificate.id] },
      },
      "تم إخفاء الشهادة. ستختفي من الموقع بعد اكتمال النشر.",
    );
  };

  const unhideCertificate = async (certificate: PortfolioCertificate) => {
    await runCommit(
      `unhide-${certificate.id}`,
      {
        message: `feat: show certificate ${certificate.title}`,
        mutate: current => ({
          ...current,
          hiddenCertificateIds: current.hiddenCertificateIds.filter(id => id !== certificate.id),
        }),
      },
      "تمت إعادة إظهار الشهادة بعد اكتمال النشر.",
    );
  };

  const deleteUploadedCertificate = async (certificate: PortfolioCertificate) => {
    if (!window.confirm(`حذف «${certificate.title}» وملفها نهائياً من المستودع؟`)) return;
    const repoPath = certificate.fileUrl.startsWith("/")
      ? `client/public${certificate.fileUrl}`
      : null;
    await runCommit(
      `delete-${certificate.id}`,
      {
        message: `feat: delete certificate ${certificate.title}`,
        deletes: repoPath ? [repoPath] : [],
        mutate: current => ({
          ...current,
          certificates: current.certificates.filter(item => item.id !== certificate.id),
          hiddenCertificateIds: current.hiddenCertificateIds.filter(id => id !== certificate.id),
        }),
      },
      "تم حذف الشهادة وملفها في commit واحد.",
    );
  };

  const deleteDocument = async (documentItem: SiteDocument) => {
    if (!window.confirm(`حذف «${documentItem.title}» وملفه نهائياً؟`)) return;
    await runCommit(
      `delete-doc-${documentItem.id}`,
      {
        message: `feat: delete document ${documentItem.title}`,
        deletes: [`client/public${documentItem.fileUrl}`],
        mutate: current => ({
          ...current,
          documents: current.documents.filter(item => item.id !== documentItem.id),
        }),
      },
      "تم حذف الملف.",
    );
  };

  const allCertificates = useMemo(() => {
    const hidden = new Set(overlay.hiddenCertificateIds);
    const uploadedIds = new Set(overlay.certificates.map(item => item.id));
    return [
      ...defaultPortfolioContent.certificates.map(certificate => ({
        certificate,
        uploaded: false,
        hidden: hidden.has(certificate.id),
      })),
      ...overlay.certificates
        .filter(certificate => !defaultPortfolioContent.certificates.some(item => item.id === certificate.id))
        .map(certificate => ({ certificate, uploaded: uploadedIds.has(certificate.id), hidden: hidden.has(certificate.id) })),
    ];
  }, [overlay]);

  const visibleCount = allCertificates.filter(item => !item.hidden).length;

  return (
    <div style={styles.page} dir="rtl" lang="ar">
      <main style={styles.wrap}>
        <p style={{ ...styles.muted, margin: 0 }}>مختار البرتاني · إدارة ثابتة عبر GitHub</p>
        <h1 style={styles.h1}>إدارة الشهادات والسيرة والملفات</h1>
        <p style={styles.muted}>
          كل حفظ هنا يُنشئ commit في مستودع <b dir="ltr">mr1is/mokhtar</b> على فرع main،
          ثم ينشر Vercel الموقع تلقائياً. لا يوجد خادم خلفي ولا قاعدة بيانات.
        </p>
        <div style={{ ...styles.row, marginBottom: 18 }}>
          <a href="/">الرئيسية</a>
          <a href="/certificates">صفحة الشهادات ({visibleCount} ظاهرة)</a>
          <a href={`https://github.com/${OWNER}/${REPO}`} target="_blank" rel="noreferrer">المستودع</a>
          {connected && <button type="button" style={styles.ghost} onClick={logout}>تسجيل الخروج ومسح الرمز</button>}
        </div>

        {status && (
          <section
            style={{
              ...styles.card,
              borderColor: status.kind === "error" ? "#e0aaa4" : "#b9d2b2",
              background: status.kind === "error" ? "#fff4f2" : "#f4fbf1",
            }}
            role="status"
          >
            <p style={{ margin: 0, lineHeight: 1.8 }}>{status.text}</p>
            {status.commitUrl && (
              <p style={{ margin: "8px 0 0" }}>
                <a href={status.commitUrl} target="_blank" rel="noreferrer">عرض الـ commit في GitHub</a>
              </p>
            )}
            {deployNote && <p style={{ ...styles.muted, margin: "8px 0 0" }}>{deployNote}</p>}
          </section>
        )}

        {!connected ? (
          <section style={styles.card}>
            <h2 style={styles.h2}>الدخول برمز GitHub</h2>
            <ol style={{ lineHeight: 2, paddingInlineStart: 22 }}>
              <li>
                افتح{" "}
                <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer">
                  إنشاء Fine-grained personal access token
                </a>
                .
              </li>
              <li>اختر Resource owner: حسابك، وRepository access: <b>Only select repositories</b> ثم مستودع <b dir="ltr">mokhtar</b> فقط.</li>
              <li>في Permissions اختر <b>Contents: Read and write</b>. لا تمنح أي صلاحية أخرى.</li>
              <li>اختر مدة انتهاء مناسبة، أنشئ الرمز، ثم الصقه هنا. لا ترسله في أي محادثة.</li>
            </ol>
            <p style={styles.muted}>
              يُحفظ الرمز في <b>sessionStorage</b> لهذا التبويب فقط ويُمسح بإغلاقه أو بتسجيل الخروج،
              ولا يُرسل إلا إلى <span dir="ltr">api.github.com</span>. لا تستخدم هذه الصفحة من جهاز مشترك.
            </p>
            <label style={styles.label} htmlFor="github-token">رمز GitHub</label>
            <input
              id="github-token"
              style={styles.input}
              type="password"
              autoComplete="off"
              dir="ltr"
              value={tokenInput}
              onChange={event => setTokenInput(event.target.value)}
              placeholder="github_pat_…"
            />
            <div style={{ marginTop: 16 }}>
              <button type="button" style={styles.button} disabled={busy === "connect"} onClick={connect}>
                {busy === "connect" ? "جارٍ التحقق…" : "التحقق والدخول"}
              </button>
            </div>
          </section>
        ) : (
          <>
            <section style={styles.card}>
              <h2 style={styles.h2}>رفع شهادة جديدة</h2>
              <label style={styles.label} htmlFor="cert-title">عنوان الشهادة *</label>
              <input id="cert-title" style={styles.input} value={certTitle} onChange={event => setCertTitle(event.target.value)} />
              <label style={styles.label} htmlFor="cert-issuer">الجهة المانحة</label>
              <input id="cert-issuer" style={styles.input} value={certIssuer} onChange={event => setCertIssuer(event.target.value)} />
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12 }}>
                <div>
                  <label style={styles.label} htmlFor="cert-year">السنة</label>
                  <input id="cert-year" style={styles.input} inputMode="numeric" value={certYear} onChange={event => setCertYear(event.target.value)} />
                </div>
                <div>
                  <label style={styles.label} htmlFor="cert-category">القسم</label>
                  <select id="cert-category" style={styles.input} value={certCategory} onChange={event => setCertCategory(event.target.value as CertificateCategory)}>
                    {CATEGORIES.map(category => (
                      <option key={category.key} value={category.key}>{category.label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <label style={styles.label} htmlFor="cert-verify">رابط تحقق اختياري</label>
              <input id="cert-verify" style={styles.input} dir="ltr" placeholder="https://…" value={certVerifyUrl} onChange={event => setCertVerifyUrl(event.target.value)} />
              <label style={styles.label} htmlFor="cert-file">ملف الشهادة (PDF/JPG/PNG/WebP، حتى 20MB) *</label>
              <input id="cert-file" style={styles.input} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" onChange={event => setCertFile(event.target.files?.[0] ?? null)} />
              <div style={{ marginTop: 16 }}>
                <button type="button" style={styles.button} disabled={Boolean(busy)} onClick={uploadCertificate}>
                  {busy === "certificate" ? "جارٍ الرفع والحفظ…" : "رفع الشهادة ونشرها"}
                </button>
              </div>
            </section>

            <section style={styles.card}>
              <h2 style={styles.h2}>استبدال السيرة الذاتية</h2>
              <p style={styles.muted}>
                الرابط الحالي: <a href={CV_PUBLIC_URL} target="_blank" rel="noreferrer" dir="ltr">{CV_PUBLIC_URL}</a>
                {overlay.resume?.updatedAt ? ` · آخر تحديث من الإدارة: ${new Date(overlay.resume.updatedAt).toLocaleString("ar")}` : ""}
              </p>
              <label style={styles.label} htmlFor="cv-file">ملف CV جديد (PDF، حتى 10MB)</label>
              <input id="cv-file" style={styles.input} type="file" accept=".pdf,application/pdf" onChange={event => setCvFile(event.target.files?.[0] ?? null)} />
              <div style={{ marginTop: 16 }}>
                <button type="button" style={styles.button} disabled={Boolean(busy)} onClick={uploadCv}>
                  {busy === "cv" ? "جارٍ الاستبدال…" : "استبدال السيرة ونشرها"}
                </button>
              </div>
            </section>

            <section style={styles.card}>
              <h2 style={styles.h2}>رفع ملف عام</h2>
              <p style={styles.muted}>لأي PDF أو صورة تريد رابطاً عاماً لها على موقعك. لن تظهر تلقائياً في الصفحات، وسيظهر رابطها هنا بعد الرفع.</p>
              <label style={styles.label} htmlFor="doc-title">عنوان الملف</label>
              <input id="doc-title" style={styles.input} value={docTitle} onChange={event => setDocTitle(event.target.value)} />
              <label style={styles.label} htmlFor="doc-file">الملف (حتى 20MB)</label>
              <input id="doc-file" style={styles.input} type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp" onChange={event => setDocFile(event.target.files?.[0] ?? null)} />
              <div style={{ marginTop: 16 }}>
                <button type="button" style={styles.button} disabled={Boolean(busy)} onClick={uploadDocument}>
                  {busy === "document" ? "جارٍ الرفع…" : "رفع الملف"}
                </button>
              </div>
              {overlay.documents.map(documentItem => (
                <div key={documentItem.id} style={styles.item}>
                  <div>
                    <b>{documentItem.title}</b>
                    <div><a href={documentItem.fileUrl} target="_blank" rel="noreferrer" dir="ltr">{documentItem.fileUrl}</a></div>
                  </div>
                  <button type="button" style={styles.danger} disabled={Boolean(busy)} onClick={() => deleteDocument(documentItem)}>حذف</button>
                </div>
              ))}
            </section>

            <section style={styles.card}>
              <h2 style={styles.h2}>الشهادات الحالية ({allCertificates.length})</h2>
              <p style={styles.muted}>
                الشهادات الأساسية يمكن إخفاؤها دون حذف ملفاتها. الشهادات المرفوعة من هنا يمكن حذفها مع ملفها.
              </p>
              {allCertificates.map(({ certificate, uploaded, hidden }) => (
                <div key={certificate.id} style={styles.item}>
                  <div style={{ minWidth: 240, flex: 1 }}>
                    <b>{certificate.title}</b>
                    <span style={styles.badge}>{uploaded ? "مرفوعة من الإدارة" : "أساسية"}</span>
                    {hidden && <span style={{ ...styles.badge, background: "#f3d2cd" }}>مخفية</span>}
                    <div style={styles.muted}>
                      {[certificate.issuedBy, certificate.year, CATEGORIES.find(item => item.key === certificate.category)?.label]
                        .filter(Boolean)
                        .join(" · ")}
                    </div>
                    <a href={certificate.fileUrl} target="_blank" rel="noreferrer">عرض الشهادة</a>
                  </div>
                  <div style={styles.row}>
                    {hidden ? (
                      <button type="button" style={styles.ghost} disabled={Boolean(busy)} onClick={() => unhideCertificate(certificate)}>إظهار</button>
                    ) : (
                      <button type="button" style={styles.ghost} disabled={Boolean(busy)} onClick={() => hideCertificate(certificate)}>إخفاء</button>
                    )}
                    {uploaded && (
                      <button type="button" style={styles.danger} disabled={Boolean(busy)} onClick={() => deleteUploadedCertificate(certificate)}>حذف نهائي</button>
                    )}
                  </div>
                </div>
              ))}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
