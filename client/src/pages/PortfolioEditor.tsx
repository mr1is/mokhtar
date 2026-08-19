import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { defaultPortfolioContent, type PortfolioContent } from "@shared/portfolioContent";
import { withPortraitUrl } from "@shared/portraitDraft";
import { CheckCircle2, ExternalLink, Loader2, RotateCcw, Save, ShieldAlert, Upload } from "lucide-react";
import React, { useEffect, useState } from "react";

const splitList = (value: string) => value.split(",").map(item => item.trim()).filter(Boolean);
const MAX_PORTRAIT_SIZE = 3 * 1024 * 1024;

function EditorFields({ content, setContent, onPortraitUpload, onRestorePortrait, onCancelPortraitChange, hasPortraitChange, isUploading, uploadError }: { content: PortfolioContent; setContent: React.Dispatch<React.SetStateAction<PortfolioContent>>; onPortraitUpload: (file: File) => void; onRestorePortrait: () => void; onCancelPortraitChange: () => void; hasPortraitChange: boolean; isUploading: boolean; uploadError: string | null }) {
  const change = (section: "profile" | "about" | "project" | "contact", field: string, value: string) => setContent({ ...content, [section]: { ...content[section], [field]: value } });
  const changeLink = (field: keyof PortfolioContent["links"], value: string) => setContent({ ...content, links: { ...content.links, [field]: value } });
  const changeList = (field: keyof PortfolioContent["skills"], value: string) => setContent({ ...content, skills: { ...content.skills, [field]: splitList(value) } });

  return <div className="grid gap-7">
    <section className="editor-panel grid gap-4 border border-[#d6cbbb] bg-[#fffdf7] p-5 shadow-[6px_6px_0_#e4c4aa]">
      <div><p className="editor-kicker text-xs font-bold text-[#b56a3a]">01 / التعريف الرئيسي</p><h2 className="mt-1 text-xl font-bold">الواجهة والنبذة</h2></div>
      <div className="editor-portrait-panel grid gap-4 border border-[#d6cbbb] p-4 sm:grid-cols-[104px_1fr] sm:items-center">
        <img className="editor-portrait-preview h-24 w-24 rounded-none border border-[#d6cbbb] object-cover" src={content.profile.portraitUrl} alt="معاينة الصورة الشخصية" />
        <div className="grid gap-3">
          <div><p className="font-bold">الصورة الشخصية</p><p className="editor-help mt-1 text-xs">ارفع JPEG أو PNG أو WebP بحجم لا يتجاوز 3 ميغابايت. احفظ التعديلات بعدها لنشر الصورة في البورتفوليو.</p></div>
          <div className="flex flex-wrap gap-2"><label htmlFor="portrait-upload" className="editor-upload-button inline-flex cursor-pointer items-center gap-2 border border-[#17324a] px-3 py-2 text-sm font-bold"><Upload size={16} />{isUploading ? "جارٍ رفع الصورة…" : "اختيار صورة جديدة"}</label><input id="portrait-upload" className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" disabled={isUploading} onChange={event => { const file = event.target.files?.[0]; event.currentTarget.value = ""; if (file) onPortraitUpload(file); }} /><Button type="button" variant="outline" className="editor-reset-portrait rounded-none" onClick={onRestorePortrait}><RotateCcw size={16} />استعادة الافتراضية</Button><Button type="button" variant="outline" className="editor-cancel-portrait rounded-none" disabled={!hasPortraitChange || isUploading} onClick={onCancelPortraitChange}>إلغاء تغيير الصورة</Button></div>
          {uploadError && <p className="editor-upload-error text-sm" role="alert">{uploadError}</p>}
        </div>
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
      <div><p className="editor-kicker text-xs font-bold text-[#b56a3a]">03 / التواصل</p><h2 className="mt-1 text-xl font-bold">الروابط وبيانات التواصل</h2></div>
      <Field area label="عنوان التواصل" value={content.contact.title} onChange={value => change("contact", "title", value)} />
      <Field area label="نص التواصل" value={content.contact.description} onChange={value => change("contact", "description", value)} />
      <div className="grid gap-4 md:grid-cols-2">
        {(Object.entries(content.links) as [keyof PortfolioContent["links"], string][]).map(([field, value]) => <Field key={field} label={{ github: "رابط GitHub", linkedin: "رابط LinkedIn", instagram: "رابط Instagram", whatsapp: "رابط WhatsApp", outlook: "Outlook", gmail: "Gmail", phone: "رقم الهاتف" }[field]} value={value} onChange={next => changeLink(field, next)} />)}
      </div>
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
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [portraitBeforeChange, setPortraitBeforeChange] = useState<string | null>(null);
  useEffect(() => { if (data) setContent(data); }, [data]);
  const update = trpc.portfolio.update.useMutation({ onSuccess: async () => { setSaved(true); setPortraitBeforeChange(null); await utils.portfolio.get.invalidate(); window.setTimeout(() => setSaved(false), 2500); } });
  const uploadPortrait = trpc.portfolio.uploadPortrait.useMutation();
  const stagePortraitChange = (portraitUrl: string) => {
    setPortraitBeforeChange(original => original ?? content.profile.portraitUrl);
    setContent(current => withPortraitUrl(current, portraitUrl));
  };
  const cancelPortraitChange = () => {
    if (portraitBeforeChange === null) return;
    setContent(current => withPortraitUrl(current, portraitBeforeChange));
    setPortraitBeforeChange(null);
    setUploadError(null);
  };
  const handlePortraitUpload = async (file: File) => {
    setUploadError(null);
    if (!file.type.match(/^image\/(jpeg|png|webp)$/)) { setUploadError("اختر صورة بصيغة JPEG أو PNG أو WebP."); return; }
    if (file.size > MAX_PORTRAIT_SIZE) { setUploadError("يجب ألا يتجاوز حجم الصورة 3 ميغابايت."); return; }
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error("تعذر قراءة الصورة.")); reader.readAsDataURL(file); });
      const data = dataUrl.split(",")[1];
      if (!data) throw new Error("تعذر تجهيز الصورة للرفع.");
      const result = await uploadPortrait.mutateAsync({ data, contentType: file.type });
      stagePortraitChange(result.url);
    } catch (error) { setUploadError(error instanceof Error ? error.message : "تعذر رفع الصورة. حاول مرة أخرى."); }
  };

  return <DashboardLayout><div dir="rtl" className="portfolio-editor mx-auto max-w-5xl space-y-7 pb-12">
    <header className="editor-header flex flex-col gap-5 border-b border-[#d6cbbb] pb-6 md:flex-row md:items-end md:justify-between"><div><p className="editor-kicker text-xs font-bold tracking-widest text-[#b56a3a]">MR1IS / PRIVATE EDITOR</p><h1 className="mt-2 text-3xl font-bold">تحديث بيانات البورتفوليو</h1><p className="editor-muted mt-2 max-w-2xl text-sm leading-7 text-[#678093]">أي تعديل تحفظه هنا يظهر في الموقع مباشرة بعد الحفظ. لا يمكن الوصول إلى هذه الصفحة أو حفظ التعديلات إلا لحساب المالك.</p></div><a href="/" target="_blank" className="editor-site-link inline-flex items-center gap-2 text-sm font-bold text-[#17324a] underline underline-offset-4"><ExternalLink size={16} />عرض الموقع</a></header>
    {loading || isLoading || (Boolean(user) && access.isLoading) ? <div className="grid min-h-72 place-items-center"><Loader2 className="animate-spin text-[#b56a3a]" /></div> : !access.data?.canEdit ? <div className="editor-alert flex gap-3 border border-red-200 bg-red-50 p-5 text-red-800"><ShieldAlert /><p>هذه الصفحة متاحة لمالك البورتفوليو فقط. سجّل الدخول بالحساب المرتبط بالموقع إذا كنت المالك.</p></div> : <><EditorFields content={content} setContent={setContent} onPortraitUpload={handlePortraitUpload} onRestorePortrait={() => stagePortraitChange(defaultPortfolioContent.profile.portraitUrl)} onCancelPortraitChange={cancelPortraitChange} hasPortraitChange={portraitBeforeChange !== null} isUploading={uploadPortrait.isPending} uploadError={uploadError} /><div className="editor-savebar sticky bottom-5 flex items-center justify-between gap-4 border border-[#17324a] bg-[#17324a] p-4 text-white shadow-[7px_7px_0_#e4c4aa]"><span className="text-sm">{saved ? <span className="flex items-center gap-2"><CheckCircle2 size={17} />تم حفظ التحديثات بنجاح.</span> : "راجع البيانات ثم احفظ التعديل."}</span><Button disabled={update.isPending || uploadPortrait.isPending} onClick={() => update.mutate({ content })} className="editor-save-button rounded-none bg-[#b56a3a] hover:bg-[#c87642]">{update.isPending ? <Loader2 className="animate-spin" /> : <Save />}حفظ التعديلات</Button></div></>}
  </div></DashboardLayout>;
}
