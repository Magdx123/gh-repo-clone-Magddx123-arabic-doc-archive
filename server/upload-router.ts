import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import * as db from "./db-uploads";
import { sendDocumentUploadNotification } from "./email-service";

/**
 * Upload Router
 * Handles document uploads and email notifications
 */

export const uploadsRouter = router({
  /**
   * Upload a new document
   */
  uploadDocument: protectedProcedure
    .input(z.object({
      title: z.string().min(1),
      description: z.string().optional(),
      category: z.string().optional(),
      fileUrl: z.string().url(),
      fileName: z.string().min(1),
      fileSize: z.number().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // Save uploaded document to database
        await db.createUploadedDocument({
          userId: ctx.user.id,
          title: input.title,
          description: input.description,
          category: input.category,
          fileUrl: input.fileUrl,
          fileName: input.fileName,
          fileSize: input.fileSize,
          status: "pending",
        });

        // Get user's uploaded documents count
        const userDocs = await db.getUserUploadedDocuments(ctx.user.id);

        // Create email notification
        const userEmail = ctx.user.email || "magdaljaafari@hotmail.com";
        await db.createEmailNotification({
          userId: ctx.user.id,
          email: userEmail,
          subject: "تم رفع مستند جديد",
          message: `تم رفع المستند "${input.title}" بنجاح`,
          type: "document_upload",
        });

        // Send email notification
        await sendDocumentUploadNotification(
          userEmail,
          input.title,
          userDocs.length
        );

        return {
          success: true,
          message: "تم رفع المستند بنجاح",
        };
      } catch (error: any) {
        console.error("Error uploading document:", error);
        throw new Error(error.message || "فشل رفع المستند");
      }
    }),

  /**
   * Get user's uploaded documents
   */
  getUploadedDocuments: protectedProcedure.query(({ ctx }) =>
    db.getUserUploadedDocuments(ctx.user.id)
  ),

  /**
   * Update document status (admin only)
   */
  updateDocumentStatus: protectedProcedure
    .input(z.object({
      documentId: z.number(),
      status: z.enum(["pending", "approved", "rejected"]),
      rejectionReason: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      try {
        // Update document status
        await db.updateUploadedDocumentStatus(
          input.documentId,
          ctx.user.id,
          input.status
        );

        // Create email notification
        const userEmail = ctx.user.email || "magdaljaafari@hotmail.com";
        
        if (input.status === "approved") {
          await db.createEmailNotification({
            userId: ctx.user.id,
            email: userEmail,
            subject: "تم الموافقة على المستند",
            message: "تم الموافقة على المستند المرفوع",
            type: "document_approved",
          });
        } else if (input.status === "rejected") {
          await db.createEmailNotification({
            userId: ctx.user.id,
            email: userEmail,
            subject: "تم رفض المستند",
            message: `تم رفض المستند: ${input.rejectionReason}`,
            type: "document_rejected",
          });
        }

        return {
          success: true,
          message: "تم تحديث حالة المستند",
        };
      } catch (error: any) {
        throw new Error(error.message || "فشل تحديث حالة المستند");
      }
    }),

  /**
   * Get user's email notifications
   */
  getNotifications: protectedProcedure.query(({ ctx }) =>
    db.getUserNotifications(ctx.user.id)
  ),
});
