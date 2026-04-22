import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import * as db from "./db";
import { postimgRouter } from "./postimg-router";
import { uploadsRouter } from "./upload-router";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Custom login with username/password
  customAuth: router({
    login: publicProcedure
      .input(z.object({
        username: z.string().min(1),
        password: z.string().min(1),
      }))
      .mutation(async ({ input, ctx }) => {
        const credentials = await db.getUserCredentialsByUsername(input.username);
        if (!credentials) {
          throw new Error("Invalid credentials");
        }

        // Simple password comparison (in production, use bcrypt)
        if (input.password !== credentials.passwordHash) {
          throw new Error("Invalid credentials");
        }

        // Set session cookie
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, `user_${credentials.userId}`, cookieOptions);

        return {
          success: true,
          userId: credentials.userId,
        };
      }),
  }),

  // Postimg integration
  postimg: postimgRouter,

  // Uploads management
  uploads: uploadsRouter,

  // Documents management
  documents: router({
    list: protectedProcedure.query(({ ctx }) =>
      db.getUserDocuments(ctx.user.id)
    ),

    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(({ ctx, input }) =>
        db.getDocumentById(input.id, ctx.user.id)
      ),

    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        imageUrl: z.string().url(),
        category: z.string().optional(),
        postimgId: z.string().optional(),
      }))
      .mutation(({ ctx, input }) =>
        db.createDocument({
          userId: ctx.user.id,
          ...input,
        })
      ),

    createBatch: protectedProcedure
      .input(z.array(z.object({
        title: z.string().min(1),
        imageUrl: z.string().url(),
        category: z.string().optional(),
        postimgId: z.string().optional(),
      })))
      .mutation(({ ctx, input }) =>
        db.createDocuments(
          input.map(doc => ({
            userId: ctx.user.id,
            ...doc,
          }))
        )
      ),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        category: z.string().optional(),
      }))
      .mutation(({ ctx, input }) =>
        db.updateDocument(input.id, ctx.user.id, {
          title: input.title,
          category: input.category,
        })
      ),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ ctx, input }) =>
        db.deleteDocument(input.id, ctx.user.id)
      ),
  }),
});

export type AppRouter = typeof appRouter;
