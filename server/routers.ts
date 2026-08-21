import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { z } from "zod";
import { getPortfolioContent, savePortfolioContent } from "./db";
import { customFieldSchema, portfolioContentSchema } from "./portfolioSchema";
import { portfolioOwnerProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { canManagePortfolio } from "./portfolioAccess";
import { ENV } from "./_core/env";
import { storagePut } from "./storage";
import { defaultPortfolioContent } from "../shared/portfolioContent";
import { decodeDocumentUpload, decodePortraitUpload, isDocumentContentType, isPortraitContentType, isResumeContentType, MAX_DOCUMENT_BASE64_LENGTH, MAX_PORTRAIT_BASE64_LENGTH } from "./portfolioUpload";
import { localizePortfolioContent } from "./portfolioTranslation";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),
  portfolio: router({
    get: publicProcedure.query(async () => {
      const content = await getPortfolioContent();
      if (!content) return null;

      // الوثائق والحقول التي أُضيفت قبل دعم اللغتين تُعالج مرة واحدة تلقائياً.
      // لا نسمح لفشل خدمة الترجمة بتعطيل عرض البورتفوليو للزوار.
      try {
        const localizedContent = await localizePortfolioContent(content);
        if (JSON.stringify(localizedContent) !== JSON.stringify(content)) await savePortfolioContent(localizedContent);
        return localizedContent;
      } catch {
        return content;
      }
    }),
    canEdit: protectedProcedure.query(({ ctx }) => ({
      canEdit: canManagePortfolio({ userOpenId: ctx.user.openId, userRole: ctx.user.role, ownerOpenId: ENV.ownerOpenId }),
    })),
    update: portfolioOwnerProcedure.input(z.object({ content: portfolioContentSchema })).mutation(async ({ input }) => {
      const content = await localizePortfolioContent(input.content);
      await savePortfolioContent(content);
      return { success: true, content } as const;
    }),
    uploadPortrait: portfolioOwnerProcedure.input(z.object({ data: z.string().min(4).max(MAX_PORTRAIT_BASE64_LENGTH), contentType: z.string() })).mutation(async ({ input, ctx }) => {
      if (!isPortraitContentType(input.contentType)) throw new Error("صيغة الصورة غير مدعومة. استخدم JPEG أو PNG أو WebP.");
      const { bytes, extension } = decodePortraitUpload(input.data, input.contentType);
      const { url } = await storagePut(`portfolio/portraits/${ctx.user.openId}-${Date.now()}.${extension}`, bytes, input.contentType);
      return { url } as const;
    }),
    uploadCertificate: portfolioOwnerProcedure.input(z.object({ data: z.string().min(4).max(MAX_DOCUMENT_BASE64_LENGTH), contentType: z.string() })).mutation(async ({ input, ctx }) => {
      if (!isDocumentContentType(input.contentType)) throw new Error("صيغة الشهادة غير مدعومة. استخدم PDF أو JPEG أو PNG أو WebP.");
      const { bytes, extension } = decodeDocumentUpload(input.data, input.contentType);
      const { url } = await storagePut(`portfolio/certificates/${ctx.user.openId}-${Date.now()}.${extension}`, bytes, input.contentType);
      return { url, contentType: input.contentType } as const;
    }),
    uploadResume: portfolioOwnerProcedure.input(z.object({ data: z.string().min(4).max(MAX_DOCUMENT_BASE64_LENGTH), contentType: z.string() })).mutation(async ({ input, ctx }) => {
      if (!isResumeContentType(input.contentType)) throw new Error("يجب أن تكون السيرة الذاتية ملف PDF.");
      const { bytes, extension } = decodeDocumentUpload(input.data, input.contentType);
      const { url } = await storagePut(`portfolio/resumes/${ctx.user.openId}-${Date.now()}.${extension}`, bytes, input.contentType);
      return { url, contentType: input.contentType } as const;
    }),
    uploadAttachment: portfolioOwnerProcedure.input(z.object({ data: z.string().min(4).max(MAX_DOCUMENT_BASE64_LENGTH), contentType: z.string() })).mutation(async ({ input, ctx }) => {
      if (!isDocumentContentType(input.contentType)) throw new Error("صيغة الملف غير مدعومة. استخدم PDF أو JPEG أو PNG أو WebP.");
      const { bytes, extension } = decodeDocumentUpload(input.data, input.contentType);
      const { url } = await storagePut(`portfolio/attachments/${ctx.user.openId}-${Date.now()}.${extension}`, bytes, input.contentType);
      return { url, contentType: input.contentType } as const;
    }),
    saveCustomField: portfolioOwnerProcedure.input(z.object({ field: customFieldSchema })).mutation(async ({ input }) => {
      const content = (await getPortfolioContent()) ?? defaultPortfolioContent;
      const exists = content.customFields.some(field => field.id === input.field.id);
      const customFields = exists
        ? content.customFields.map(field => field.id === input.field.id ? input.field : field)
        : [...content.customFields, input.field];
      const localizedContent = await localizePortfolioContent({ ...content, customFields });
      await savePortfolioContent(localizedContent);
      return { customFields: localizedContent.customFields } as const;
    }),
    deleteCustomField: portfolioOwnerProcedure.input(z.object({ id: z.string().trim().regex(/^[a-zA-Z0-9_-]{8,80}$/) })).mutation(async ({ input }) => {
      const content = (await getPortfolioContent()) ?? defaultPortfolioContent;
      const customFields = content.customFields.filter(field => field.id !== input.id);
      await savePortfolioContent({ ...content, customFields });
      return { customFields } as const;
    }),
  }),

  // TODO: add feature routers here, e.g.
  // todo: router({
  //   list: protectedProcedure.query(({ ctx }) =>
  //     db.getUserTodos(ctx.user.id)
  //   ),
  // }),
});

export type AppRouter = typeof appRouter;
