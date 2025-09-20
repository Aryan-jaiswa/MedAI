import {
	type User,
	type InsertUser,
	type MedicalReport,
	type InsertMedicalReport,
	type ChatMessage,
	type InsertChatMessage,
	type HealthSuggestion,
	type InsertHealthSuggestion,
	type DoctorCommunication,
	type InsertDoctorCommunication
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import { users, medicalReports, chatMessages, healthSuggestions, doctorCommunications } from "@shared/schema";

export interface IStorage {
	getUser(id: string): Promise<User | undefined>;
	getUserByUsername(username: string): Promise<User | undefined>;
	createUser(user: InsertUser): Promise<User>;
	createMedicalReport(report: InsertMedicalReport): Promise<MedicalReport>;
	getMedicalReportsByUserId(userId: string): Promise<MedicalReport[]>;
	updateMedicalReport(id: string, updates: Partial<MedicalReport>): Promise<MedicalReport | undefined>;
	getMedicalReport(id: string): Promise<MedicalReport | undefined>;
	createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
	getChatMessagesByUserId(userId: string): Promise<ChatMessage[]>;
	createHealthSuggestion(suggestion: InsertHealthSuggestion): Promise<HealthSuggestion>;
	getHealthSuggestionsByUserId(userId: string): Promise<HealthSuggestion[]>;
	markSuggestionAsRead(id: string): Promise<void>;
	createDoctorCommunication(communication: InsertDoctorCommunication): Promise<DoctorCommunication>;
	getDoctorCommunicationsByUserId(userId: string): Promise<DoctorCommunication[]>;
}

export class PgStorage implements IStorage {
	async getUser(id: string) {
		const result = await db.select().from(users).where(eq(users.id, id));
		return result[0];
	}

	async getUserByUsername(username: string) {
		const result = await db.select().from(users).where(eq(users.username, username));
		return result[0];
	}


	async createUser(user: InsertUser) {
		const [created] = await db.insert(users).values(user).returning();
		return created;
	}

	async createMedicalReport(report: InsertMedicalReport) {
		const [created] = await db.insert(medicalReports).values(report).returning();
		return created;
	}

	async getMedicalReportsByUserId(userId: string) {
		return db.select().from(medicalReports).where(eq(medicalReports.userId, userId));
	}

	async updateMedicalReport(id: string, updates: Partial<MedicalReport>) {
		const [updated] = await db.update(medicalReports).set(updates).where(eq(medicalReports.id, id)).returning();
		return updated;
	}

	async getMedicalReport(id: string) {
		const result = await db.select().from(medicalReports).where(eq(medicalReports.id, id));
		return result[0];
	}


	async createChatMessage(message: InsertChatMessage) {
		const [created] = await db.insert(chatMessages).values(message).returning();
		return created;
	}

	async getChatMessagesByUserId(userId: string) {
		return db.select().from(chatMessages).where(eq(chatMessages.userId, userId));
	}


	async createHealthSuggestion(suggestion: InsertHealthSuggestion) {
		const [created] = await db.insert(healthSuggestions).values(suggestion).returning();
		return created;
	}

	async getHealthSuggestionsByUserId(userId: string) {
		return db.select().from(healthSuggestions).where(eq(healthSuggestions.userId, userId));
	}


	async markSuggestionAsRead(id: string) {
		await db.update(healthSuggestions).set({ isRead: "true" }).where(eq(healthSuggestions.id, id));
	}


	async createDoctorCommunication(communication: InsertDoctorCommunication) {
		const [created] = await db.insert(doctorCommunications).values(communication).returning();
		return created;
	}

	async getDoctorCommunicationsByUserId(userId: string) {
		return db.select().from(doctorCommunications).where(eq(doctorCommunications.userId, userId));
	}
}

export const storage = new PgStorage();

