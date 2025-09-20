import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  language: text("language").default("en"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const medicalReports = pgTable("medical_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  fileName: text("file_name").notNull(),
  originalContent: text("original_content").notNull(),
  simplifiedContent: text("simplified_content"),
  analysisData: jsonb("analysis_data"),
  status: text("status").default("pending"), // pending, processing, completed, failed
  createdAt: timestamp("created_at").defaultNow(),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  message: text("message").notNull(),
  response: text("response"),
  type: text("type").notNull(), // user, assistant
  language: text("language").default("en"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const healthSuggestions = pgTable("health_suggestions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  priority: text("priority").notNull(), // high, medium, low
  confidence: integer("confidence").notNull(),
  category: text("category").notNull(),
  isRead: text("is_read").default("false"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const doctorCommunications = pgTable("doctor_communications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  doctorName: text("doctor_name").notNull(),
  summary: text("summary").notNull(),
  status: text("status").notNull(), // scheduled, completed, cancelled
  appointmentDate: timestamp("appointment_date"),
  aiInsights: text("ai_insights"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertMedicalReportSchema = createInsertSchema(medicalReports).omit({
  id: true,
  createdAt: true,
  status: true,
  simplifiedContent: true,
  analysisData: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
  response: true,
});

export const insertHealthSuggestionSchema = createInsertSchema(healthSuggestions).omit({
  id: true,
  createdAt: true,
  isRead: true,
});

export const insertDoctorCommunicationSchema = createInsertSchema(doctorCommunications).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type MedicalReport = typeof medicalReports.$inferSelect;
export type InsertMedicalReport = z.infer<typeof insertMedicalReportSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type HealthSuggestion = typeof healthSuggestions.$inferSelect;
export type InsertHealthSuggestion = z.infer<typeof insertHealthSuggestionSchema>;
export type DoctorCommunication = typeof doctorCommunications.$inferSelect;
export type InsertDoctorCommunication = z.infer<typeof insertDoctorCommunicationSchema>;
