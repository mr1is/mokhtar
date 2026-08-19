import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { z } from "zod";
import { getPortfolioContent, savePortfolioContent } from "./db";
import { portfolioContentSchema } from "./portfolioSchema";
import { portfolioOwnerProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { canManagePortfolio } from "./portfolioAccess";
import { ENV } from "./_core/env";
import { storagePut } from "./storage";
import { decodePortraitUpload, isPortraitContentType, MAX_PORTRAIT_BASE64_LENGTH } from "./portfolioUpload";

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
    get: publicProcedure.query(async () => (await getPortfolioContent()) ?? null),
    canEdit: protectedProcedure.query(({ ctx }) => ({
      canEdit: canManagePortfolio({ userOpenId: ctx.user.openId, userRole: ctx.user.role, ownerOpenId: ENV.ownerOpenId }),
    })),
    update: portfolioOwnerProcedure.input(z.object({ content: portfolioContentSchema })).mutation(async ({ input }) => {
      await savePortfolioContent(input.content);
      return { success: true } as const;
    }),
    uploadPortrait: portfolioOwnerProcedure.input(z.object({ data: z.string().min(4).max(MAX_PORTRAIT_BASE64_LENGTH), contentType: z.string() })).mutation(async ({ input, ctx }) => {
      if (!isPortraitContentType(input.contentType)) throw new Error("صيغة الصورة غير مدعومة. استخدم JPEG أو PNG أو WebP.");
      const { bytes, extension } = decodePortraitUpload(input.data, input.contentType);
      const { url } = await storagePut(`portfolio/portraits/${ctx.user.openId}-${Date.now()}.${extension}`, bytes, input.contentType);
      return { url } as const;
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
