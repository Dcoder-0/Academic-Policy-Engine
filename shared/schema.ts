import { pgTable, text, integer, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===
export const enrollmentRequests = pgTable("enrollment_requests", {
  id: serial("id").primaryKey(),
  studentName: text("student_name").notNull(),
  gpa: integer("gpa_x100").notNull(), // store GPA as integer * 100 (e.g. 3.50 => 350)
  creditsRequested: integer("credits_requested").notNull(),
  status: text("status").notNull(), // approved | denied
  decisionMessage: text("decision_message").notNull(),
});

// === BASE SCHEMAS ===
export const insertEnrollmentRequestSchema = createInsertSchema(
  enrollmentRequests,
).omit({
  id: true,
});

// Input schema for policy check (friendly types)
export const enrollmentPolicyCheckSchema = z.object({
  studentName: z.string().min(1),
  gpa: z.number().min(0).max(4),
  creditsRequested: z.number().int().min(0),
});

// === EXPLICIT API CONTRACT TYPES ===
export type EnrollmentRequest = typeof enrollmentRequests.$inferSelect;
export type InsertEnrollmentRequest = z.infer<typeof insertEnrollmentRequestSchema>;

export type CheckEnrollmentPolicyRequest = z.infer<
  typeof enrollmentPolicyCheckSchema
>;

export type CheckEnrollmentPolicyResponse = {
  status: "approved" | "denied";
  message: string;
  violations: string[];
};

export type EnrollmentRequestResponse = EnrollmentRequest;
export type EnrollmentRequestsListResponse = EnrollmentRequest[];
