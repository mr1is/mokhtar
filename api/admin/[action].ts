/**
 * API إدارة الموقع — يعمل على Vercel Functions فقط.
 * الدخول مقيد ببريد واحد (ALLOWED_ADMIN_EMAIL) عبر رابط سحري،
 * وكتابة GitHub تتم هنا خادمياً برمز لا يصل إلى المتصفح أبداً.
 */
import {
  allowedEmail,
  authConfigured,
  clearSessionCookie,
  createSignedToken,
  sameOrigin,
  sessionCookie,
  sessionEmail,
  verifySignedToken,
} from "../_lib/adminAuth";

const OWNER = "mr1is";
const REPO = "mokhtar";
const BRANCH = "main";
const DATA_PATH = "client/src/data/siteDocuments.json";
const CV_REPO_PATH = "client/public/assets/portfolio/resume/Moktar_CV1.pdf";
const CV_PUBLIC_URL = "/assets/portfolio/resume/Moktar_CV1.pdf";
const MAX_FILE_BYTES = 3 * 1024 * 1024; // حد حمولة Vercel Functions عملياً
const SITE_URL = process.env.ADMIN_SITE_URL || "https://mokhtar-albartani.vercel.app";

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
    /^(client\/public\/assets\/portfolio\/(certificates|uploads)\/[a-z0-9][a-z0-9-]*\.(pdf|jpg|png|webp))$/.test(path)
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

  throw new Error("عملية غير معروفة.");
}

const magicLinkCooldown = new Map<string, number>();

async function sendMagicLink(email: string): Promise<void> {
  const now = Date.now();
  if ((magicLinkCooldown.get(email) ?? 0) > now) return;
  magicLinkCooldown.set(email, now + 60_000);
  const token = createSignedToken({ email, purpose: "login" }, 15 * 60);
  const link = `${SITE_URL}/api/admin/verify?token=${encodeURIComponent(token)}`;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.ADMIN_EMAIL_FROM,
      to: [email],
      subject: "رابط دخول إدارة موقع مختار البرتاني",
      text: `افتح الرابط التالي خلال 15 دقيقة للدخول إلى إدارة موقعك:\n${link}\n\nإذا لم تطلب هذا الرابط فتجاهل الرسالة.`,
      html: `<div dir="rtl" style="font-family:Arial,sans-serif;line-height:1.9"><p>افتح الرابط التالي خلال 15 دقيقة للدخول إلى إدارة موقعك:</p><p><a href="${link}">الدخول إلى الإدارة</a></p><p>إذا لم تطلب هذا الرابط فتجاهل الرسالة.</p></div>`,
    }),
  });
  if (!response.ok) throw new Error("تعذّر إرسال رسالة الدخول. تحقق من إعداد Resend ونطاق الإرسال.");
}

export default async function handler(req: any, res: any) {
  const action = String(req.query?.action || "");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");

  try {
    if (action === "verify" && req.method === "GET") {
      const data = verifySignedToken(String(req.query?.token || ""));
      const email = typeof data?.email === "string" ? data.email.toLowerCase() : "";
      if (!authConfigured() || data?.purpose !== "login" || !email || email !== allowedEmail()) {
        res.statusCode = 302;
        res.setHeader("Location", "/manage?login=invalid");
        return res.end();
      }
      res.statusCode = 302;
      res.setHeader("Set-Cookie", sessionCookie(email));
      res.setHeader("Location", "/manage?login=ok");
      return res.end();
    }

    if (action === "session" && req.method === "GET") {
      const email = sessionEmail(req);
      return res.status(200).json({ configured: authConfigured(), authenticated: Boolean(email), email });
    }

    if (!sameOrigin(req) || req.headers?.["x-admin-request"] !== "1") {
      return res.status(403).json({ error: "طلب غير مسموح." });
    }

    if (action === "request-link" && req.method === "POST") {
      if (!authConfigured()) {
        return res.status(503).json({
          error: "دخول الإدارة لم يُفعَّل بعد: يلزم ضبط البريد المسموح ومتغيرات الإرسال والكتابة في Vercel.",
        });
      }
      const email = String(req.body?.email || "").trim().toLowerCase();
      // رد عام دائماً حتى لا نكشف البريد المسموح؛ الإرسال للبريد المطابق فقط.
      if (email && email === allowedEmail()) await sendMagicLink(email);
      return res.status(200).json({
        ok: true,
        message: "إذا كان هذا هو البريد المسموح، ستصلك رسالة فيها رابط دخول صالح 15 دقيقة.",
      });
    }

    const email = sessionEmail(req);
    if (!email) return res.status(401).json({ error: "انتهت الجلسة أو البريد غير مسموح. سجّل الدخول ببريدك." });

    if (action === "logout" && req.method === "POST") {
      res.setHeader("Set-Cookie", clearSessionCookie());
      return res.status(200).json({ ok: true });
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
