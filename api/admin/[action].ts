/**
 * API إدارة الموقع — يعمل على Vercel Functions فقط.
 * الدخول مقيد ببريد واحد (ALLOWED_ADMIN_EMAIL) عبر Google Identity Services،
 * وكتابة GitHub تتم هنا خادمياً برمز لا يصل إلى المتصفح أبداً.
 */
import {
  authConfigured,
  clearSessionCookie,
  googleClientId,
  sameOrigin,
  sessionCookie,
  sessionEmail,
  verifyGoogleIdToken,
} from "../_lib/adminAuth.js";

const OWNER = "mr1is";
const REPO = "mokhtar";
const BRANCH = "main";
const DATA_PATH = "client/src/data/siteDocuments.json";
const CONTENT_PATH = "client/src/data/siteContent.json";
const CV_REPO_PATH = "client/public/assets/portfolio/resume/Moktar_CV1.pdf";
const CV_PUBLIC_URL = "/assets/portfolio/resume/Moktar_CV1.pdf";
const MAX_FILE_BYTES = 3 * 1024 * 1024; // حد حمولة Vercel Functions عملياً

type Overlay = {
  certificates: any[];
  hiddenCertificateIds: string[];
  resume: any | null;
  documents: any[];
};

function emptyOverlay(): Overlay {
  return { certificates: [], hiddenCertificateIds: [], resume: null, documents: [] };
}

function normalizeOverlay(value: any): Overlay {
  return {
    certificates: Array.isArray(value?.certificates) ? value.certificates : [],
    hiddenCertificateIds: Array.isArray(value?.hiddenCertificateIds) ? value.hiddenCertificateIds : [],
    resume: value?.resume ?? null,
    documents: Array.isArray(value?.documents) ? value.documents : [],
  };
}

async function github(path: string, init: RequestInit = {}): Promise<any> {
  const response = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${process.env.GITHUB_ADMIN_TOKEN}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
  });
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const error: any = new Error(data?.message || `GitHub HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return data;
}

function validUploadPath(path: unknown): path is string {
  return (
    typeof path === "string" &&
    /^(client\/public\/assets\/portfolio\/(certificates|uploads|images)\/[a-z0-9][a-z0-9-]*\.(pdf|jpg|png|webp))$/.test(path)
  );
}

function validBase64File(value: unknown): value is string {
  if (typeof value !== "string" || !value) return false;
  if (value.length > Math.ceil((MAX_FILE_BYTES * 4) / 3) + 1024) return false;
  return /^[A-Za-z0-9+/=\s]+$/.test(value);
}

function detectType(base64: string): string | null {
  const head = Buffer.from(base64.slice(0, 64), "base64");
  const ascii = head.toString("ascii");
  if (ascii.startsWith("%PDF")) return "application/pdf";
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return "image/jpeg";
  if (head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47) return "image/png";
  if (ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP") return "image/webp";
  return null;
}

type Plan = {
  message: string;
  mutate: (overlay: Overlay) => Overlay | null;
  files?: { path: string; base64: string }[];
  deletes?: string[];
  jsonFiles?: { path: string; value: unknown }[];
};

async function commitAtomically(plan: Plan): Promise<{ sha: string; url: string; overlay: Overlay }> {
  let lastError: any = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const ref = await github(`/repos/${OWNER}/${REPO}/git/ref/heads/${BRANCH}`);
      const headSha = ref.object.sha;
      const headCommit = await github(`/repos/${OWNER}/${REPO}/git/commits/${headSha}`);
      let overlay = emptyOverlay();
      try {
        const current = await github(`/repos/${OWNER}/${REPO}/contents/${DATA_PATH}?ref=${headSha}`);
        if (current?.content) {
          overlay = normalizeOverlay(JSON.parse(Buffer.from(current.content, "base64").toString("utf8")));
        }
      } catch (error: any) {
        if (error.status !== 404) throw error;
      }
      const next = plan.mutate(structuredClone(overlay));
      if (!next && !(plan.files?.length || plan.deletes?.length)) throw new Error("لا يوجد تغيير جديد.");

      const entries: any[] = [];
      for (const file of plan.files ?? []) {
        const blob = await github(`/repos/${OWNER}/${REPO}/git/blobs`, {
          method: "POST",
          body: JSON.stringify({ content: file.base64, encoding: "base64" }),
        });
        entries.push({ path: file.path, mode: "100644", type: "blob", sha: blob.sha });
      }
      if (next) {
        const blob = await github(`/repos/${OWNER}/${REPO}/git/blobs`, {
          method: "POST",
          body: JSON.stringify({
            content: Buffer.from(`${JSON.stringify(next, null, 2)}\n`, "utf8").toString("base64"),
            encoding: "base64",
          }),
        });
        entries.push({ path: DATA_PATH, mode: "100644", type: "blob", sha: blob.sha });
      }
      for (const jsonFile of plan.jsonFiles ?? []) {
        const blob = await github(`/repos/${OWNER}/${REPO}/git/blobs`, {
          method: "POST",
          body: JSON.stringify({
            content: Buffer.from(`${JSON.stringify(jsonFile.value, null, 2)}\n`, "utf8").toString("base64"),
            encoding: "base64",
          }),
        });
        entries.push({ path: jsonFile.path, mode: "100644", type: "blob", sha: blob.sha });
      }
      for (const path of plan.deletes ?? []) {
        entries.push({ path, mode: "100644", type: "blob", sha: null });
      }
      const tree = await github(`/repos/${OWNER}/${REPO}/git/trees`, {
        method: "POST",
        body: JSON.stringify({ base_tree: headCommit.tree.sha, tree: entries }),
      });
      const commit = await github(`/repos/${OWNER}/${REPO}/git/commits`, {
        method: "POST",
        body: JSON.stringify({ message: plan.message, tree: tree.sha, parents: [headSha] }),
      });
      await github(`/repos/${OWNER}/${REPO}/git/refs/heads/${BRANCH}`, {
        method: "PATCH",
        body: JSON.stringify({ sha: commit.sha, force: false }),
      });
      return { sha: commit.sha, url: commit.html_url, overlay: next ?? overlay };
    } catch (error: any) {
      lastError = error;
      if (![409, 422].includes(error.status) || attempt === 2) throw error;
    }
  }
  throw lastError;
}

function planFromOperation(body: any): Plan {
  const op = body?.operation;
  if (!op || typeof op.type !== "string") throw new Error("عملية غير صالحة.");

  if (op.type === "addCertificate") {
    const cert = op.certificate;
    if (!cert?.id || !cert?.title || !validUploadPath(op.path) || !validBase64File(op.base64)) {
      throw new Error("بيانات الشهادة أو ملفها غير صالحة، أو الحجم أكبر من 3MB.");
    }
    if (detectType(op.base64) !== cert.contentType) throw new Error("محتوى الملف لا يطابق نوعه المعلن.");
    if (!op.path.startsWith("client/public/assets/portfolio/certificates/")) throw new Error("مسار شهادة غير مسموح.");
    const clean = {
      id: String(cert.id).slice(0, 120),
      category: ["coursera", "emc-english", "shiraa", "attaa", "workshops"].includes(cert.category) ? cert.category : "workshops",
      title: String(cert.title).slice(0, 300),
      titleTranslations: { ar: String(cert.title).slice(0, 300), en: String(cert.title).slice(0, 300) },
      fileUrl: `/${op.path.replace("client/public/", "")}`,
      issuedBy: cert.issuedBy ? String(cert.issuedBy).slice(0, 200) : undefined,
      issuedByTranslations: cert.issuedBy
        ? { ar: String(cert.issuedBy).slice(0, 200), en: String(cert.issuedBy).slice(0, 200) }
        : undefined,
      year: cert.year ? String(cert.year).slice(0, 20) : undefined,
      verifyUrl: cert.verifyUrl && /^https:\/\//i.test(cert.verifyUrl) ? String(cert.verifyUrl).slice(0, 1000) : undefined,
      contentType: cert.contentType,
    };
    return {
      message: `feat: add certificate ${clean.title}`,
      files: [{ path: op.path, base64: op.base64 }],
      mutate: current => ({
        ...current,
        certificates: [...current.certificates.filter(item => item.id !== clean.id), clean],
        hiddenCertificateIds: current.hiddenCertificateIds.filter(id => id !== clean.id),
      }),
    };
  }

  if (op.type === "updateCv") {
    if (!validBase64File(op.base64) || detectType(op.base64) !== "application/pdf") {
      throw new Error("السيرة يجب أن تكون PDF صحيحاً لا يتجاوز 3MB.");
    }
    return {
      message: "feat: update CV from admin",
      files: [{ path: CV_REPO_PATH, base64: op.base64 }],
      mutate: current => ({
        ...current,
        resume: { fileUrl: CV_PUBLIC_URL, fileName: "Mokhtar_CV.pdf", updatedAt: new Date().toISOString() },
      }),
    };
  }

  if (op.type === "addDocument") {
    const doc = op.document;
    if (!doc?.id || !doc?.title || !validUploadPath(op.path) || !validBase64File(op.base64) || !detectType(op.base64)) {
      throw new Error("بيانات الملف غير صالحة، أو الحجم أكبر من 3MB.");
    }
    if (!op.path.startsWith("client/public/assets/portfolio/uploads/")) throw new Error("مسار ملف غير مسموح.");
    const clean = {
      id: String(doc.id).slice(0, 120),
      title: String(doc.title).slice(0, 300),
      fileUrl: `/${op.path.replace("client/public/", "")}`,
      uploadedAt: new Date().toISOString(),
    };
    return {
      message: `feat: upload document ${clean.title}`,
      files: [{ path: op.path, base64: op.base64 }],
      mutate: current => ({
        ...current,
        documents: [...current.documents.filter(item => item.id !== clean.id), clean],
      }),
    };
  }

  if (op.type === "hideCertificate" || op.type === "unhideCertificate") {
    const id = String(op.id || "");
    if (!id) throw new Error("معرّف الشهادة مفقود.");
    return {
      message: op.type === "hideCertificate" ? "feat: hide certificate from admin" : "feat: show certificate from admin",
      mutate: current =>
        op.type === "hideCertificate"
          ? current.hiddenCertificateIds.includes(id)
            ? null
            : { ...current, hiddenCertificateIds: [...current.hiddenCertificateIds, id] }
          : { ...current, hiddenCertificateIds: current.hiddenCertificateIds.filter(item => item !== id) },
    };
  }

  if (op.type === "deleteCertificate") {
    const id = String(op.id || "");
    const path = typeof op.path === "string" && validUploadPath(op.path) ? op.path : null;
    if (!id) throw new Error("معرّف الشهادة مفقود.");
    return {
      message: "feat: delete certificate from admin",
      deletes: path ? [path] : [],
      mutate: current => ({
        ...current,
        certificates: current.certificates.filter(item => item.id !== id),
        hiddenCertificateIds: current.hiddenCertificateIds.filter(item => item !== id),
      }),
    };
  }

  if (op.type === "deleteDocument") {
    const id = String(op.id || "");
    const path = typeof op.path === "string" && validUploadPath(op.path) ? op.path : null;
    if (!id || !path) throw new Error("بيانات الحذف غير صالحة.");
    return {
      message: "feat: delete document from admin",
      deletes: [path],
      mutate: current => ({ ...current, documents: current.documents.filter(item => item.id !== id) }),
    };
  }


  if (op.type === "saveContent") {
    const content = op.content;
    if (!content || typeof content !== "object" || Array.isArray(content)) throw new Error("بيانات المحتوى غير صالحة.");
    const serialized = JSON.stringify(content);
    if (serialized.length > 900000) throw new Error("حجم بيانات المحتوى كبير جداً.");
    // رفض روابط خطرة وحدود أساسية على النصوص والقوائم
    const walk = (value: any, depth: number): void => {
      if (depth > 12) throw new Error("بنية المحتوى عميقة جداً.");
      if (typeof value === "string") {
        if (value.length > 20000) throw new Error("أحد النصوص طويل جداً.");
        if (/^\s*(javascript|data:text\/html|vbscript):/i.test(value)) throw new Error("رابط غير مسموح في المحتوى.");
      } else if (Array.isArray(value)) {
        if (value.length > 300) throw new Error("إحدى القوائم كبيرة جداً.");
        value.forEach(item => walk(item, depth + 1));
      } else if (value && typeof value === "object") {
        Object.values(value).forEach(item => walk(item, depth + 1));
      }
    };
    walk(content, 0);
    if (!content.identity?.siteName?.ar || !content.profile?.name?.ar) {
      throw new Error("اسم الموقع والاسم الشخصي بالعربية مطلوبان.");
    }
    const files = Array.isArray(op.files) ? op.files : [];
    if (files.length > 12) throw new Error("عدد الملفات في الحفظ الواحد كبير. احفظ على دفعات.");
    let totalBase64 = 0;
    const cleanFiles = files.map((file: any) => {
      const isCv = file?.path === CV_REPO_PATH;
      if ((!isCv && !validUploadPath(file?.path)) || !validBase64File(file?.base64)) {
        throw new Error("أحد الملفات المرفوعة غير صالح أو أكبر من 3MB.");
      }
      const detected = detectType(file.base64);
      if (!detected) throw new Error("محتوى أحد الملفات لا يطابق نوعاً مدعوماً (PDF/JPG/PNG/WebP).");
      if (isCv && detected !== "application/pdf") throw new Error("السيرة الذاتية يجب أن تكون PDF.");
      if (String(file.path).includes("/images/") && !detected.startsWith("image/")) {
        throw new Error("ملفات الصور يجب أن تكون JPG أو PNG أو WebP.");
      }
      totalBase64 += file.base64.length;
      return { path: file.path, base64: file.base64 };
    });
    if (totalBase64 > 4200000) throw new Error("مجموع الملفات في هذا الحفظ كبير. ارفع ملفاً واحداً ثم احفظ، وكرر.");
    const deletes = (Array.isArray(op.deletes) ? op.deletes : []).filter(
      (path: any) => typeof path === "string" && validUploadPath(path),
    );
    const documents = Array.isArray(op.documents) ? op.documents.slice(0, 100).map((doc: any) => ({
      id: String(doc.id || "").slice(0, 120),
      title: String(doc.title || "").slice(0, 300),
      fileUrl: String(doc.fileUrl || "").slice(0, 1000),
      uploadedAt: String(doc.uploadedAt || new Date().toISOString()).slice(0, 40),
    })).filter((doc: any) => doc.id && doc.fileUrl.startsWith("/assets/portfolio/uploads/")) : [];
    return {
      message: "feat: update site content from admin",
      files: cleanFiles,
      deletes,
      jsonFiles: [{ path: CONTENT_PATH, value: { version: 1, content: { ...content, version: 1 } } }],
      mutate: () => ({
        certificates: [],
        hiddenCertificateIds: [],
        resume: content.resume ?? null,
        documents,
      }),
    };
  }

  throw new Error("عملية غير معروفة.");
}

export default async function handler(req: any, res: any) {
  const action = String(req.query?.action || "");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");

  try {
    if (action === "session" && req.method === "GET") {
      const email = sessionEmail(req);
      return res.status(200).json({
        configured: authConfigured(),
        authenticated: Boolean(email),
        email,
        googleClientId: googleClientId() || null,
      });
    }

    if (!sameOrigin(req) || req.headers?.["x-admin-request"] !== "1") {
      return res.status(403).json({ error: "طلب غير مسموح." });
    }

    if (action === "google-login" && req.method === "POST") {
      if (!authConfigured()) {
        return res.status(503).json({
          error: "دخول Google لم يُفعَّل بعد: يلزم ضبط GOOGLE_CLIENT_ID والبريد المسموح وسر الجلسة ورمز كتابة GitHub في Vercel ثم إعادة النشر.",
        });
      }
      const email = await verifyGoogleIdToken(req.body?.credential);
      if (!email) {
        return res.status(403).json({ error: "هذا حساب Google غير مسموح له بإدارة الموقع." });
      }
      res.setHeader("Set-Cookie", sessionCookie(email));
      return res.status(200).json({ ok: true, email });
    }

    const email = sessionEmail(req);
    if (!email) return res.status(401).json({ error: "انتهت الجلسة أو البريد غير مسموح. سجّل الدخول ببريدك." });

    if (action === "logout" && req.method === "POST") {
      res.setHeader("Set-Cookie", clearSessionCookie());
      return res.status(200).json({ ok: true });
    }

    if (action === "content" && req.method === "GET") {
      let content: any = null;
      try {
        const current = await github(`/repos/${OWNER}/${REPO}/contents/${CONTENT_PATH}?ref=${BRANCH}`);
        content = JSON.parse(Buffer.from(current.content, "base64").toString("utf8"))?.content ?? null;
      } catch (error: any) {
        if (error.status !== 404) throw error;
      }
      let overlay = emptyOverlay();
      try {
        const current = await github(`/repos/${OWNER}/${REPO}/contents/${DATA_PATH}?ref=${BRANCH}`);
        overlay = normalizeOverlay(JSON.parse(Buffer.from(current.content, "base64").toString("utf8")));
      } catch (error: any) {
        if (error.status !== 404) throw error;
      }
      return res.status(200).json({ content, overlay });
    }

    if (action === "overlay" && req.method === "GET") {
      try {
        const current = await github(`/repos/${OWNER}/${REPO}/contents/${DATA_PATH}?ref=${BRANCH}`);
        const overlay = normalizeOverlay(JSON.parse(Buffer.from(current.content, "base64").toString("utf8")));
        return res.status(200).json({ overlay });
      } catch (error: any) {
        if (error.status === 404) return res.status(200).json({ overlay: emptyOverlay() });
        throw error;
      }
    }

    if (action === "deployment" && req.method === "GET") {
      const sha = String(req.query?.sha || "");
      if (!/^[a-f0-9]{40}$/i.test(sha)) return res.status(400).json({ error: "SHA غير صالح." });
      const checks = await github(`/repos/${OWNER}/${REPO}/commits/${sha}/check-runs`);
      const vercel = (checks?.check_runs ?? []).find((run: any) => /vercel/i.test(run.name ?? ""));
      return res.status(200).json({
        status: vercel?.status ?? "pending",
        conclusion: vercel?.conclusion ?? null,
      });
    }

    if (action === "commit" && req.method === "POST") {
      const result = await commitAtomically(planFromOperation(req.body));
      return res.status(200).json(result);
    }

    return res.status(404).json({ error: "مسار غير موجود." });
  } catch (error: any) {
    return res.status(error.status && error.status < 500 ? 400 : 500).json({
      error: error.message || "حدث خطأ في الخادم.",
    });
  }
}
