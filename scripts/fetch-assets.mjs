/**
 * ينزّل وسائط البورتفوليو من المصدر الأصلي إلى client/public/assets/portfolio
 * قبل البناء، حتى تُخدَّم الصور والسيرة من الموقع نفسه لا من /manus-storage.
 * يتوقف عند كل ملف يتعذر تنزيله بعد 3 محاولات، ويُكمل البناء، ويطبع ملخصًا
 * بما نُزّل وما فشل حتى يظهر السبب في سجل البناء.
 */
import { mkdirSync, writeFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = process.env.PORTFOLIO_ASSET_ORIGIN || "https://mokhtarfolio-kpzbzpzq.manus.space";
const OUT_DIR = path.join(ROOT, "client", "public", "assets", "portfolio");

const files = [
  ["/manus-storage/mokhtar-portrait_78f6c80c.jpg", "mokhtar-portrait_78f6c80c.jpg"],
  ["/manus-storage/mokhtar-m-logo-stone-copper_b8b0f92a.png", "mokhtar-m-logo-stone-copper_b8b0f92a.png"],
  ["/manus-storage/systems-blueprint_653dbdba.png", "systems-blueprint_653dbdba.png"],
  ["/manus-storage/weather-station_fc2894df.png", "weather-station_fc2894df.png"],
  ["/manus-storage/human-centered-support_f95f61e3.png", "human-centered-support_f95f61e3.png"],
  ["/manus-storage/engineering-grid_8e87ce6a.png", "engineering-grid_8e87ce6a.png"],
  ["/manus-storage/emc-logo-tight_bb3f12af.jpg", "emc-logo-tight_bb3f12af.jpg"],
  ["/manus-storage/mokhtar-m-pwa-192_77fa2378.png", "mokhtar-m-pwa-192_77fa2378.png"],
  ["/manus-storage/mokhtar-m-pwa-512_e044a296.png", "mokhtar-m-pwa-512_e044a296.png"],
  ["/manus-storage/mokhtar-m-pwa-maskable-512_2899e527.png", "mokhtar-m-pwa-maskable-512_2899e527.png"],
  [
    "/manus-storage/portfolio/certificates/erStdmaLGJiw9jibWUNjbZ-1787354638989_e0ed5644.jpg",
    "certificates/dark-web-course_e0ed5644.jpg",
  ],
  [
    "/manus-storage/portfolio/certificates/erStdmaLGJiw9jibWUNjbZ-1787354965922_3933b681.jpg",
    "certificates/instructional-design_3933b681.jpg",
  ],
  ["/manus-storage/portfolio/resumes/erStdmaLGJiw9jibWUNjbZ-1796132178917_be6eea88.pdf", "resume/Moktar_CV1.pdf"],
];

async function download(remotePath, localPath) {
  const destination = path.join(OUT_DIR, localPath);
  if (existsSync(destination) && statSync(destination).size > 1024) {
    console.log(`skip ${localPath} (already there)`);
    return { localPath, ok: true, skipped: true };
  }
  mkdirSync(path.dirname(destination), { recursive: true });
  const url = `${SOURCE}${remotePath}`;
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, { redirect: "follow" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const contentType = response.headers.get("content-type") || "";
      const buffer = Buffer.from(await response.arrayBuffer());
      if (!buffer.length) throw new Error("empty body");
      if (/text\/html/i.test(contentType)) throw new Error(`HTML instead of a file (${contentType})`);
      writeFileSync(destination, buffer);
      console.log(`ok ${localPath} (${buffer.length} bytes)`);
      return { localPath, ok: true };
    } catch (error) {
      lastError = error;
      await new Promise(resolve => setTimeout(resolve, 1500 * attempt));
    }
  }
  console.warn(`WARN تعذّر تنزيل ${url}: ${lastError?.message ?? "unknown error"}`);
  return { localPath, ok: false, error: lastError?.message ?? "unknown error", url };
}

mkdirSync(OUT_DIR, { recursive: true });
const results = [];
for (const [remotePath, localPath] of files) {
  results.push(await download(remotePath, localPath));
}

const failed = results.filter(result => !result.ok);
if (failed.length) {
  console.warn(`تحذير: ${failed.length} ملفًا لم يُنزَّل وسيبقى رابطه مكسورًا:`);
  for (const item of failed) console.warn(`  - ${item.localPath}: ${item.error}`);
  // Fail the build instead of silently deploying broken asset links.
  process.exitCode = 1;
} else {
  console.log("portfolio assets ready");
}
