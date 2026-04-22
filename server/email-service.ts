/**
 * Email Service
 * Handles sending emails using Nodemailer
 */

import nodemailer from "nodemailer";

// Email configuration
const emailConfig = {
  host: process.env.EMAIL_HOST || "smtp.gmail.com",
  port: parseInt(process.env.EMAIL_PORT || "587"),
  secure: process.env.EMAIL_SECURE === "true",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
};

let transporter: nodemailer.Transporter | null = null;

/**
 * Initialize email transporter
 */
function getTransporter() {
  if (!transporter && emailConfig.auth.user && emailConfig.auth.pass) {
    transporter = nodemailer.createTransport(emailConfig);
  }
  return transporter;
}

/**
 * Send email notification
 */
export async function sendEmailNotification(
  to: string,
  subject: string,
  htmlContent: string
): Promise<boolean> {
  try {
    const transport = getTransporter();
    if (!transport) {
      console.warn("Email service not configured");
      return false;
    }

    const result = await transport.sendMail({
      from: process.env.EMAIL_FROM || emailConfig.auth.user,
      to,
      subject,
      html: htmlContent,
    });

    console.log("Email sent successfully:", result.messageId);
    return true;
  } catch (error) {
    console.error("Failed to send email:", error);
    return false;
  }
}

/**
 * Send document upload notification
 */
export async function sendDocumentUploadNotification(
  email: string,
  documentTitle: string,
  documentCount: number
): Promise<boolean> {
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; direction: rtl; text-align: right;">
      <h2 style="color: #333;">تم رفع مستند جديد</h2>
      <p>مرحباً،</p>
      <p>تم رفع مستند جديد بنجاح:</p>
      <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p><strong>العنوان:</strong> ${documentTitle}</p>
        <p><strong>الحالة:</strong> قيد المراجعة</p>
      </div>
      <p>عدد المستندات المرفوعة: <strong>${documentCount}</strong></p>
      <p>سيتم إخطارك عند الموافقة على المستند.</p>
      <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
      <p style="color: #999; font-size: 12px;">هذا البريد الإلكتروني تم إرساله تلقائياً من نظام تصنيف الوثائق.</p>
    </div>
  `;

  return sendEmailNotification(
    email,
    "تم رفع مستند جديد - نظام تصنيف الوثائق",
    htmlContent
  );
}

/**
 * Send document approval notification
 */
export async function sendDocumentApprovalNotification(
  email: string,
  documentTitle: string
): Promise<boolean> {
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; direction: rtl; text-align: right;">
      <h2 style="color: #4CAF50;">تم الموافقة على المستند</h2>
      <p>مرحباً،</p>
      <p>تم الموافقة على المستند التالي:</p>
      <div style="background-color: #e8f5e9; padding: 15px; border-radius: 5px; margin: 20px 0; border-right: 4px solid #4CAF50;">
        <p><strong>العنوان:</strong> ${documentTitle}</p>
        <p><strong>الحالة:</strong> <span style="color: #4CAF50;">✓ موافق عليه</span></p>
      </div>
      <p>يمكنك الآن عرض المستند في التطبيق.</p>
      <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
      <p style="color: #999; font-size: 12px;">هذا البريد الإلكتروني تم إرساله تلقائياً من نظام تصنيف الوثائق.</p>
    </div>
  `;

  return sendEmailNotification(
    email,
    "تم الموافقة على المستند - نظام تصنيف الوثائق",
    htmlContent
  );
}

/**
 * Send document rejection notification
 */
export async function sendDocumentRejectionNotification(
  email: string,
  documentTitle: string,
  reason: string
): Promise<boolean> {
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; direction: rtl; text-align: right;">
      <h2 style="color: #f44336;">تم رفض المستند</h2>
      <p>مرحباً،</p>
      <p>تم رفض المستند التالي:</p>
      <div style="background-color: #ffebee; padding: 15px; border-radius: 5px; margin: 20px 0; border-right: 4px solid #f44336;">
        <p><strong>العنوان:</strong> ${documentTitle}</p>
        <p><strong>السبب:</strong> ${reason}</p>
      </div>
      <p>يرجى مراجعة المستند وإعادة رفعه إن لزم الأمر.</p>
      <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
      <p style="color: #999; font-size: 12px;">هذا البريد الإلكتروني تم إرساله تلقائياً من نظام تصنيف الوثائق.</p>
    </div>
  `;

  return sendEmailNotification(
    email,
    "تم رفض المستند - نظام تصنيف الوثائق",
    htmlContent
  );
}
