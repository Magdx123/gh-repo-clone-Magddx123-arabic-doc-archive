import { eq } from "drizzle-orm";
import { getDb } from "./db";
import { uploadedDocuments, emailNotifications, type InsertUploadedDocument, type InsertEmailNotification } from "../drizzle/schema"; // Import getDb from db.ts instead

// ============= UPLOADED DOCUMENTS =============

export async function getUserUploadedDocuments(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(uploadedDocuments).where(eq(uploadedDocuments.userId, userId));
}

export async function createUploadedDocument(data: InsertUploadedDocument) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(uploadedDocuments).values(data);
}

export async function updateUploadedDocumentStatus(id: number, userId: number, status: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(uploadedDocuments)
    .set({ status })
    .where(eq(uploadedDocuments.id, id));
}

export async function deleteUploadedDocument(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .delete(uploadedDocuments)
    .where(eq(uploadedDocuments.id, id));
}

// ============= EMAIL NOTIFICATIONS =============

export async function createEmailNotification(data: InsertEmailNotification) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(emailNotifications).values(data);
}

export async function getUnsentNotifications() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(emailNotifications).where(eq(emailNotifications.sent, false));
}

export async function markNotificationAsSent(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(emailNotifications)
    .set({ sent: true, sentAt: new Date() })
    .where(eq(emailNotifications.id, id));
}

export async function markNotificationAsError(id: number, error: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(emailNotifications)
    .set({ error })
    .where(eq(emailNotifications.id, id));
}

export async function getUserNotifications(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(emailNotifications).where(eq(emailNotifications.userId, userId));
}
