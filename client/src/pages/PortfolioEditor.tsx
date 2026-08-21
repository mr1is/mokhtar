import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { customFieldSections, customFieldTypes, defaultPortfolioContent, type CustomFieldSection, type CustomFieldType, type PortfolioCertificate, type PortfolioContent, type PortfolioCustomField } from "@shared/portfolioContent";
import { withPortraitUrl } from "@shared/portraitDraft";
import { ArrowDown, ArrowUp, CheckCircle2, ExternalLink, FileText, Loader2, RotateCcw, Save, ShieldAlert, Trash2, Upload } from "lucide-react";
import React, { useEffect, useState } from "react";

const splitList = (value: string) => value.split(",").map(item => item.trim()).filter(Boolean);
const MAX_PORTRAIT_SIZE = 3 * 1024 * 1024;
const MAX_DOCUMENT_SIZE = 8 * 1024 * 1024;
const certificateContentTypes = ["application/pdf", "image/jpeg", "image/png", "image/webp"] as const;

const customFieldTypeLabels: Record<CustomFieldType, string> = { text: "نص", link: "رابط", file: "ملف" };
const customFieldSectionLabels: Record<CustomFieldSection, string> = { hero: "الواجهة الرئيسية", about: "النبذة", experience: "الخبرات", skills: "المهارات", education: "التعليم والشهادات", contact: "التواصل" };

const isCertificateContentType = (value: string): value is PortfolioCertificate["contentType"] => (certificateContentTypes as readonly string[]).includes(value);

async function readFileBase64(file: File) {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("تعذر قراءة الملف."));
    reader.readAsDataURL(file);
  });
  const data = dataUrl.split(",")[1];
  if (!data) throw new Error("تعذر تجهيز الملف للرفع.");
  return data;
}

type CertificateMetadata = Pick<PortfolioCertificate, "title" | "issuedBy" | "year">;

function EditorFields({ content, setContent, onPortraitUpload, onRestorePortrait, onCancelPortraitChange, hasPortraitChange, isUploadingPortrait, portraitError, onCertificateUpload, onResumeUpload, onAttachmentUpload, isUploadingDocument, documentError }: { content: PortfolioContent; setContent: React.Dispatch<React.SetStateAction<PortfolioContent>>; onPortraitUpload: (file: File) => void; onRestorePortrait: () => void; onCancelPortraitChange: () => void; hasPortraitChange: boolean; isUploadingPortrait: boolean; portraitError: string | null; onCertificateUpload: (file: File, metadata: CertificateMetadata) => Promise<boolean>; onResumeUpload: (file: File) => Promise<void>; onAttachmentUpload: (file: File) => Promise<string | null>; isUploadingDocument: boolean; documentError: string | null }) {
  const [certificateDraft, setCertificateDraft] = useState<CertificateMetadata>({ title: "", issuedBy: "", year: "" });
  const [customDraft, setCustomDraft] = useState<{ label: string; type: CustomFieldType; value: string; section: CustomFieldSection }>({ label: "", type: "text", value: "", section: "about" });
  const change = (section: "profile" | "about" | "project" | "contact", field: string, value: string) => setContent({ ...content, [section]: { ...content[section], [field]: value } });
  const changeLink = (field: keyof PortfolioContent["links"], value: string) => setContent({ ...content, links: { ...content.links, [field]: value } });
  const changeList = (field: keyof PortfolioContent["skills"], value: string) => setContent({ ...content, skills: { ...content.skills, [field]: splitList(value) } });
  const orderedCustomFields = [...content.customFields].sort((a, b) => a.position - b.position);

  const handleCertificateSelection = async (file: File) => {
    if (!certificateDraft.title.trim()) return;
    const saved = await onCertificateUpload(file, certificateDraft);
    if (saved) setCertificateDraft({ title: "", issuedBy: "", year: "" });
  };
  const addCustomField = () => {
    if (!customDraft.label.trim() || !customDraft.value.trim()) return;
    const field: PortfolioCustomField = { id: crypto.randomUUID(), label: customDraft.label.trim(), type: customDraft.type, value: customDraft.value.trim(), section: customDraft.section, position: content.customFields.length };
    setContent(current => ({ ...current, customFields: [...current.customFields, field] }));
    setCustomDraft({ label: "", type: "text", value: "", section: "about" });
  };
  const removeCustomField = (id: string) => setContent(current => ({ ...current, customFields: current.customFields.filter(field => field.id !== id).map((field, index) => ({ ...field, position: index })) }));
  const moveCustomField = (id: string, direction: -1 | 1) => setContent(current => {
    const fields = [...current.customFields].sort((a, b) => a.position - b.position);
    const currentIndex = fields.findIndex(field => field.id === id);
    const targetIndex = currentIndex + direction;
    if (currentIndex < 0 || targetIndex < 0 || targetIndex >= fields.length) return current;
    [fields[currentIndex], fields[targetIndex]] = [fields[targetIndex], fields[currentIndex]];
    return { ...current, customFields: fields.map((field, index) => ({ ...field, position: index })) };
  });

  return <div className="grid gap-7">
    <section className="editor-panel grid gap-4 border border-[#d6cbbb] bg-[#fffdf7] p-5 shadow-[6px_6px_0_#e4c4aa]">
      <div><p className="editor-kicker text-xs font-bold text-[#b56a3a]">01 / التعريف الرئيسي</p><h2 className="mt-1 text-xl font-bold">الواجهة والنبذة</h2></div>
      <div className="editor-portrait-panel grid gap-4 border border-[#d6cbbb] p-4 sm:grid-cols-[104px_1fr] sm:items-center">
        <img className="editor-portrait-preview h-24 w-24 rounded-none border border-[#d6cbbb] object-cover" src={content.profile.portraitUrl} alt="معاينة الصورة الشخصية" />
        <div className="grid gap-3"><div><p className="font-bold">الصورة الشخصية</p><p className="editor-help mt-1 text-xs">ارفع JPEG أو PNG أو WebP بحجم لا يتجاوز 3 ميغابايت. احفظ التعديلات بعدها لنشر الصورة في البورتفوليو.</p></div><div className="flex flex-wrap gap-2"><label htmlFor="portrait-upload" className="editor-upload-button inline-flex cursor-pointer items-center gap-2 border border-[#17324a] px-3 py-2 text-sm font-bold"><Upload size={16} />{isUploadingPortrait ? "جارٍ رفع الصورة…" : "اختيار صورة جديدة"}</label><input id="portrait-upload" className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" disabled={isUploadingPortrait} onChange={event => { const file = event.target.files?.[0]; event.currentTarget.value = ""; if (file) onPortraitUpload(file); }} /><Button type="button" variant="outline" className="editor-reset-portrait rounded-none" onClick={onRestorePortrait}><RotateCcw size={16} />استعادة الافتراضية</Button><Button type="button" variant="outline" className="editor-cancel-portrait rounded-none" disabled={!hasPortraitChange || isUploadingPortrait} onClick={onCancelPortraitChange}>إلغاء تغيير الصورة</Button></div>{portraitError && <p className="editor-upload-error text-sm" role="alert">{portraitError}</p>}</div>
      </div>
      <div className="grid gap-4 md:grid-cols-2"><Field label="المسمى المهني" value={content.profile.role} onChange={value => change("profile", "role", value)} /><Field label="المدينة" value={content.profile.city} onChange={value => change("profile", "city", value)} /></div>
      <Field area label="العنوان الرئيسي" value={content.profile.heroTitle} onChange={value => change("profile", "heroTitle", value)} help="استخدم سطراً جديداً لتقسيم العنوان عند الحاجة." />
      <Field area label="وصف الواجهة" value={content.profile.heroDescription} onChange={value => change("profile", "heroDescription", value)} />
      <Field label="تمهيد النبذة" value={content.about.kicker} onChange={value => change("about", "kicker", value)} />
      <Field area label="عنوان النبذة" value={content.about.title} onChange={value => change("about", "title", value)} />
      <div className="grid gap-4 md:grid-cols-2"><Field area label="الفقرة الأولى" value={content.about.firstParagraph} onChange={value => change("about", "firstParagraph", value)} /><Field area label="الفقرة الثانية" value={content.about.secondParagraph} onChange={value => change("about", "secondParagraph", value)} /></div>
    </section>

    <section className="editor-panel grid gap-4 border border-[#d6cbbb] bg-[#fffdf7] p-5">
      <div><p className="editor-kicker text-xs font-bold text-[#b56a3a]">02 / المشروع والمهارات</p><h2 className="mt-1 text-xl font-bold">الخبرات التقنية</h2></div>
      <Field area label="عنوان المشروع الرئيسي" value={content.project.title} onChange={value => change("project", "title", value)} />
      <Field area label="وصف المشروع الرئيسي" value={content.project.description} onChange={value => change("project", "description", value)} />
      <Field label="وسوم المشروع (تفصل بفاصلة)" value={content.project.tags.join(", ")} onChange={value => setContent({ ...content, project: { ...content.project, tags: splitList(value) } })} />
      <div className="grid gap-4 md:grid-cols-2"><Field label="لغات البرمجة" value={content.skills.programming.join(", ")} onChange={value => changeList("programming", value)} /><Field label="أطر العمل والتقنيات" value={content.skills.frameworks.join(", ")} onChange={value => changeList("frameworks", value)} /><Field label="المهارات التقنية" value={content.skills.technical.join(", ")} onChange={value => changeList("technical", value)} /><Field label="المهارات المهنية" value={content.skills.professional.join(", ")} onChange={value => changeList("professional", value)} /></div>
    </section>

    <section className="editor-panel grid gap-4 border border-[#d6cbbb] bg-[#fffdf7] p-5">
      <div><p className="editor-kicker text-xs font-bold text-[#b56a3a]">03 / الشهادات والوثائق</p><h2 className="mt-1 text-xl font-bold">الشهادات والسيرة الذاتية</h2><p className="editor-help mt-2 text-xs">يمكن رفع شهادات PDF أو صور وسيرة ذاتية PDF حتى 8 ميغابايت. لن تظهر في الموقع قبل حفظ التعديلات، وتُترجم عناوين الشهادات والجهات المانحة تلقائياً إلى العربية والإنجليزية عند الحفظ.</p></div>
      <div className="editor-document-panel grid gap-4 border border-[#d6cbbb] p-4"><div className="flex items-center gap-2"><FileText className="text-[#b56a3a]" size={18} /><h3 className="font-bold">السيرة الذاتية</h3></div>{content.resume ? <div className="editor-document-row flex flex-col gap-3 border border-[#d6cbbb] p-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold">{content.resume.fileName}</p><p className="editor-help mt-1 text-xs">آخر تحديث: {new Date(content.resume.updatedAt).toLocaleDateString("ar-EG")}</p></div><div className="flex flex-wrap gap-2"><a className="editor-document-link border border-[#17324a] px-3 py-2 text-sm font-bold" href={content.resume.fileUrl} target="_blank" rel="noreferrer">عرض</a><a className="editor-document-link border border-[#17324a] px-3 py-2 text-sm font-bold" href={content.resume.fileUrl} download={content.resume.fileName}>تنزيل</a></div></div> : <p className="editor-help text-sm">لم تُرفع سيرة ذاتية بعد.</p>}<label htmlFor="resume-upload" className="editor-upload-button w-fit cursor-pointer border border-[#17324a] px-3 py-2 text-sm font-bold"><Upload className="inline-block align-text-bottom" size={16} /> {isUploadingDocument ? "جارٍ رفع الملف…" : content.resume ? "استبدال ملف PDF" : "رفع السيرة الذاتية PDF"}</label><input id="resume-upload" className="sr-only" type="file" accept="application/pdf,.pdf" disabled={isUploadingDocument} onChange={event => { const file = event.target.files?.[0]; event.currentTarget.value = ""; if (file) void onResumeUpload(file); }} /></div>
      <div className="editor-document-panel grid gap-4 border border-[#d6cbbb] p-4"><div><div className="flex items-center gap-2"><FileText className="text-[#b56a3a]" size={18} /><h3 className="font-bold">الشهادات</h3></div><p className="editor-help mt-1 text-xs">أضف العنوان أولاً ثم اختر الملف. الجهة والسنة اختياريان.</p></div><div className="grid gap-3 md:grid-cols-3"><Field label="عنوان الشهادة" value={certificateDraft.title} onChange={title => setCertificateDraft(current => ({ ...current, title }))} /><Field label="الجهة المانحة (اختياري)" value={certificateDraft.issuedBy ?? ""} onChange={issuedBy => setCertificateDraft(current => ({ ...current, issuedBy }))} /><Field label="السنة (اختياري)" value={certificateDraft.year ?? ""} onChange={year => setCertificateDraft(current => ({ ...current, year }))} /></div><label htmlFor="certificate-upload" className={`editor-upload-button w-fit border border-[#17324a] px-3 py-2 text-sm font-bold ${certificateDraft.title.trim() && !isUploadingDocument ? "cursor-pointer" : "cursor-not-allowed opacity-60"}`}><Upload className="inline-block align-text-bottom" size={16} />{isUploadingDocument ? " جارٍ رفع الشهادة…" : " اختيار ملف الشهادة"}</label><input id="certificate-upload" className="sr-only" type="file" accept="application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp" disabled={isUploadingDocument || !certificateDraft.title.trim()} onChange={event => { const file = event.target.files?.[0]; event.currentTarget.value = ""; if (file) void handleCertificateSelection(file); }} />{content.certificates.length ? <div className="grid gap-2">{content.certificates.map(certificate => <div key={certificate.id} className="editor-document-row flex flex-col gap-3 border border-[#d6cbbb] p-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold">{certificate.title}</p><p className="editor-help mt-1 text-xs">{[certificate.issuedBy, certificate.year, certificate.contentType === "application/pdf" ? "PDF" : "صورة"].filter(Boolean).join(" · ")}</p></div><div className="flex flex-wrap gap-2"><a className="editor-document-link border border-[#17324a] px-3 py-2 text-sm font-bold" href={certificate.fileUrl} target="_blank" rel="noreferrer">عرض</a><a className="editor-document-link border border-[#17324a] px-3 py-2 text-sm font-bold" href={certificate.fileUrl} download>تنزيل</a><Button type="button" variant="outline" className="editor-delete-button rounded-none" onClick={() => setContent(current => ({ ...current, certificates: current.certificates.filter(item => item.id !== certificate.id) }))}><Trash2 size={16} />حذف</Button></div></div>)}</div> : <p className="editor-help text-sm">لا توجد شهادات مضافة بعد.</p>}</div>
      {documentError && <p className="editor-upload-error text-sm" role="alert">{documentError}</p>}
    </section>

    <section className="editor-panel grid gap-4 border border-[#d6cbbb] bg-[#fffdf7] p-5">
      <div><p className="editor-kicker text-xs font-bold text-[#b56a3a]">04 / حقول مرنة</p><h2 className="mt-1 text-xl font-bold">الحقول المخصصة</h2><p className="editor-help mt-2 text-xs">أضف نصاً أو رابطاً أو ملفاً وحدد القسم الذي سيظهر فيه. تُترجم التسمية والقيمة النصية تلقائياً عند الحفظ؛ أما الروابط والملفات فتبقى كما هي. استخدم الأسهم لتحديد ترتيب العرض داخل القائمة.</p></div>
      <div className="editor-document-panel grid gap-3 border border-[#d6cbbb] p-4"><div className="grid gap-3 md:grid-cols-2"><Field label="تسمية الحقل" value={customDraft.label} onChange={label => setCustomDraft(current => ({ ...current, label }))} /><label className="editor-field-wrap grid gap-2 text-sm font-semibold"><Label>نوع الحقل</Label><select className="editor-field h-10 rounded-none border border-[#d6cbbb] bg-white px-3" value={customDraft.type} onChange={event => setCustomDraft(current => ({ ...current, type: event.target.value as CustomFieldType, value: "" }))}>{customFieldTypes.map(type => <option key={type} value={type}>{customFieldTypeLabels[type]}</option>)}</select></label><label className="editor-field-wrap grid gap-2 text-sm font-semibold"><Label>القسم المستهدف</Label><select className="editor-field h-10 rounded-none border border-[#d6cbbb] bg-white px-3" value={customDraft.section} onChange={event => setCustomDraft(current => ({ ...current, section: event.target.value as CustomFieldSection }))}>{customFieldSections.map(section => <option key={section} value={section}>{customFieldSectionLabels[section]}</option>)}</select></label>{customDraft.type !== "file" ? <Field label={customDraft.type === "link" ? "الرابط" : "القيمة النصية"} value={customDraft.value} onChange={value => setCustomDraft(current => ({ ...current, value }))} /> : <div className="grid gap-2"><Label className="text-sm font-semibold">ملف الحقل</Label><label htmlFor="custom-file-upload" className={`editor-upload-button w-fit border border-[#17324a] px-3 py-2 text-sm font-bold ${isUploadingDocument ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}><Upload className="inline-block align-text-bottom" size={16} /> {isUploadingDocument ? "جارٍ رفع الملف…" : customDraft.value ? "استبدال الملف" : "رفع ملف"}</label><input id="custom-file-upload" className="sr-only" type="file" accept="application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp" disabled={isUploadingDocument} onChange={async event => { const file = event.target.files?.[0]; event.currentTarget.value = ""; if (!file) return; const value = await onAttachmentUpload(file); if (value) setCustomDraft(current => ({ ...current, value })); }} />{customDraft.value && <p className="editor-help text-xs">تم تجهيز الملف للإضافة.</p>}</div>}</div><Button type="button" className="editor-add-button w-fit rounded-none bg-[#17324a] text-white hover:bg-[#24465e]" disabled={!customDraft.label.trim() || !customDraft.value.trim() || isUploadingDocument} onClick={addCustomField}>إضافة الحقل</Button></div>
      {orderedCustomFields.length ? <div className="grid gap-2">{orderedCustomFields.map((field, index) => <div key={field.id} className="editor-document-row flex flex-col gap-3 border border-[#d6cbbb] p-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold">{field.label}</p><p className="editor-help mt-1 break-all text-xs">{customFieldTypeLabels[field.type]} · {customFieldSectionLabels[field.section]} · {field.type === "text" ? field.value : "قيمة محفوظة"}</p></div><div className="flex flex-wrap gap-2"><Button type="button" variant="outline" className="editor-move-button rounded-none" disabled={index === 0} onClick={() => moveCustomField(field.id, -1)} aria-label="تحريك للأعلى"><ArrowUp size={16} /></Button><Button type="button" variant="outline" className="editor-move-button rounded-none" disabled={index === orderedCustomFields.length - 1} onClick={() => moveCustomField(field.id, 1)} aria-label="تحريك للأسفل"><ArrowDown size={16} /></Button><Button type="button" variant="outline" className="editor-delete-button rounded-none" onClick={() => removeCustomField(field.id)}><Trash2 size={16} />حذف</Button></div></div>)}</div> : <p className="editor-help text-sm">لم تُضف حقولاً مخصصة بعد.</p>}
    </section>

    <section className="editor-panel grid gap-4 border border-[#d6cbbb] bg-[#fffdf7] p-5">
      <div><p className="editor-kicker text-xs font-bold text-[#b56a3a]">05 / التواصل</p><h2 className="mt-1 text-xl font-bold">الروابط وبيانات التواصل</h2></div>
      <Field area label="عنوان التواصل" value={content.contact.title} onChange={value => change("contact", "title", value)} />
      <Field area label="نص التواصل" value={content.contact.description} onChange={value => change("contact", "description", value)} />
      <div className="grid gap-4 md:grid-cols-2">{(Object.entries(content.links) as [keyof PortfolioContent["links"], string][]).map(([field, value]) => <Field key={field} label={{ github: "رابط GitHub", linkedin: "رابط LinkedIn", instagram: "رابط Instagram", whatsapp: "رابط WhatsApp", outlook: "Outlook", gmail: "Gmail", phone: "رقم الهاتف" }[field]} value={value} onChange={next => changeLink(field, next)} />)}</div>
    </section>
  </div>;
}

function Field({ label, value, onChange, area = false, help }: { label: string; value: string; onChange: (value: string) => void; area?: boolean; help?: string }) {
  return <label className="editor-field-wrap grid gap-2 text-sm font-semibold"><Label>{label}</Label>{area ? <Textarea value={value} onChange={event => onChange(event.target.value)} className="editor-field min-h-28 rounded-none border-[#d6cbbb] bg-white leading-7" /> : <Input value={value} onChange={event => onChange(event.target.value)} className="editor-field rounded-none border-[#d6cbbb] bg-white" />}{help && <small className="editor-help text-xs font-normal text-[#678093]">{help}</small>}</label>;
}

export default function PortfolioEditor() {
  const { user, loading } = useAuth();
  const utils = trpc.useUtils();
  const { data, isLoading } = trpc.portfolio.get.useQuery();
  const access = trpc.portfolio.canEdit.useQuery(undefined, { enabled: Boolean(user), retry: false });
  const [content, setContent] = useState<PortfolioContent>(defaultPortfolioContent);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [portraitError, setPortraitError] = useState<string | null>(null);
  const [documentError, setDocumentError] = useState<string | null>(null);
  const [portraitBeforeChange, setPortraitBeforeChange] = useState<string | null>(null);
  useEffect(() => { if (data) setContent(data); }, [data]);
  const update = trpc.portfolio.update.useMutation({ onMutate: () => setSaveError(null), onSuccess: async result => { setContent(result.content); setSaved(true); setPortraitBeforeChange(null); await utils.portfolio.get.invalidate(); window.setTimeout(() => setSaved(false), 2500); }, onError: error => setSaveError(error.message || "تعذر حفظ التحديثات. راجع البيانات وحاول مرة أخرى.") });
  const uploadPortrait = trpc.portfolio.uploadPortrait.useMutation();
  const uploadCertificate = trpc.portfolio.uploadCertificate.useMutation();
  const uploadResume = trpc.portfolio.uploadResume.useMutation();
  const uploadAttachment = trpc.portfolio.uploadAttachment.useMutation();
  const isUploadingDocument = uploadCertificate.isPending || uploadResume.isPending || uploadAttachment.isPending;
  const stagePortraitChange = (portraitUrl: string) => { setPortraitBeforeChange(original => original ?? content.profile.portraitUrl); setContent(current => withPortraitUrl(current, portraitUrl)); };
  const cancelPortraitChange = () => { if (portraitBeforeChange === null) return; setContent(current => withPortraitUrl(current, portraitBeforeChange)); setPortraitBeforeChange(null); setPortraitError(null); };
  const handlePortraitUpload = async (file: File) => {
    setPortraitError(null);
    if (!file.type.match(/^image\/(jpeg|png|webp)$/)) { setPortraitError("اختر صورة بصيغة JPEG أو PNG أو WebP."); return; }
    if (file.size > MAX_PORTRAIT_SIZE) { setPortraitError("يجب ألا يتجاوز حجم الصورة 3 ميغابايت."); return; }
    try { const result = await uploadPortrait.mutateAsync({ data: await readFileBase64(file), contentType: file.type }); stagePortraitChange(result.url); } catch (error) { setPortraitError(error instanceof Error ? error.message : "تعذر رفع الصورة. حاول مرة أخرى."); }
  };
  const handleCertificateUpload = async (file: File, metadata: CertificateMetadata) => {
    setDocumentError(null);
    if (!isCertificateContentType(file.type)) { setDocumentError("اختر شهادة بصيغة PDF أو JPEG أو PNG أو WebP."); return false; }
    if (file.size > MAX_DOCUMENT_SIZE) { setDocumentError("يجب ألا يتجاوز حجم الشهادة 8 ميغابايت."); return false; }
    try { const result = await uploadCertificate.mutateAsync({ data: await readFileBase64(file), contentType: file.type }); setContent(current => ({ ...current, certificates: [...current.certificates, { id: crypto.randomUUID(), title: metadata.title.trim(), issuedBy: metadata.issuedBy?.trim() || undefined, year: metadata.year?.trim() || undefined, fileUrl: result.url, contentType: result.contentType }] })); return true; } catch (error) { setDocumentError(error instanceof Error ? error.message : "تعذر رفع الشهادة. حاول مرة أخرى."); return false; }
  };
  const handleResumeUpload = async (file: File) => {
    setDocumentError(null);
    if (file.type !== "application/pdf") { setDocumentError("يجب أن تكون السيرة الذاتية ملف PDF."); return; }
    if (file.size > MAX_DOCUMENT_SIZE) { setDocumentError("يجب ألا يتجاوز حجم السيرة الذاتية 8 ميغابايت."); return; }
    try { const result = await uploadResume.mutateAsync({ data: await readFileBase64(file), contentType: file.type }); setContent(current => ({ ...current, resume: { fileUrl: result.url, fileName: file.name.trim().slice(0, 200) || "mokhtar-cv.pdf", updatedAt: new Date().toISOString() } })); } catch (error) { setDocumentError(error instanceof Error ? error.message : "تعذر رفع السيرة الذاتية. حاول مرة أخرى."); }
  };
  const handleAttachmentUpload = async (file: File) => {
    setDocumentError(null);
    if (!isCertificateContentType(file.type)) { setDocumentError("اختر ملفاً بصيغة PDF أو JPEG أو PNG أو WebP."); return null; }
    if (file.size > MAX_DOCUMENT_SIZE) { setDocumentError("يجب ألا يتجاوز حجم الملف 8 ميغابايت."); return null; }
    try { const result = await uploadAttachment.mutateAsync({ data: await readFileBase64(file), contentType: file.type }); return result.url; } catch (error) { setDocumentError(error instanceof Error ? error.message : "تعذر رفع الملف. حاول مرة أخرى."); return null; }
  };

  return <DashboardLayout><div dir="rtl" className="portfolio-editor mx-auto max-w-5xl space-y-7 pb-12"><header className="editor-header flex flex-col gap-5 border-b border-[#d6cbbb] pb-6 md:flex-row md:items-end md:justify-between"><div><p className="editor-kicker text-xs font-bold tracking-widest text-[#b56a3a]">MR1IS / PRIVATE EDITOR</p><h1 className="mt-2 text-3xl font-bold">تحديث بيانات البورتفوليو</h1><p className="editor-muted mt-2 max-w-2xl text-sm leading-7 text-[#678093]">أي تعديل تحفظه هنا يظهر في الموقع مباشرة بعد الحفظ. لا يمكن الوصول إلى هذه الصفحة أو حفظ التعديلات إلا لحساب المالك.</p></div><a href="/" target="_blank" className="editor-site-link inline-flex items-center gap-2 text-sm font-bold text-[#17324a] underline underline-offset-4"><ExternalLink size={16} />عرض الموقع</a></header>{loading || isLoading || (Boolean(user) && access.isLoading) ? <div className="grid min-h-72 place-items-center"><Loader2 className="animate-spin text-[#b56a3a]" /></div> : !access.data?.canEdit ? <div className="editor-alert flex gap-3 border border-red-200 bg-red-50 p-5 text-red-800"><ShieldAlert /><p>هذه الصفحة متاحة لمالك البورتفوليو فقط. سجّل الدخول بالحساب المرتبط بالموقع إذا كنت المالك.</p></div> : <><EditorFields content={content} setContent={setContent} onPortraitUpload={handlePortraitUpload} onRestorePortrait={() => stagePortraitChange(defaultPortfolioContent.profile.portraitUrl)} onCancelPortraitChange={cancelPortraitChange} hasPortraitChange={portraitBeforeChange !== null} isUploadingPortrait={uploadPortrait.isPending} portraitError={portraitError} onCertificateUpload={handleCertificateUpload} onResumeUpload={handleResumeUpload} onAttachmentUpload={handleAttachmentUpload} isUploadingDocument={isUploadingDocument} documentError={documentError} /><div className="editor-savebar sticky bottom-5 flex flex-col items-start justify-between gap-3 border border-[#17324a] bg-[#17324a] p-4 text-white shadow-[7px_7px_0_#e4c4aa] sm:flex-row sm:items-center"><span className="text-sm">{saved ? <span className="flex items-center gap-2"><CheckCircle2 size={17} />تم حفظ التحديثات بنجاح.</span> : saveError ? <span className="text-[#ffd1b8]">{saveError}</span> : "راجع البيانات ثم احفظ التعديل."}</span><Button disabled={update.isPending || uploadPortrait.isPending || isUploadingDocument} onClick={() => update.mutate({ content })} className="editor-save-button rounded-none bg-[#b56a3a] hover:bg-[#c87642]">{update.isPending ? <Loader2 className="animate-spin" /> : <Save />}حفظ التعديلات</Button></div></>}</div></DashboardLayout>;
}
