import { pgTable, text, integer, serial, varchar, foreignKey } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === ENROLLMENT (Existing) ===
export const enrollmentRequests = pgTable("enrollment_requests", {
  id: serial("id").primaryKey(),
  studentName: text("student_name").notNull(),
  gpa: integer("gpa_x100").notNull(),
  creditsRequested: integer("credits_requested").notNull(),
  status: text("status").notNull(),
  decisionMessage: text("decision_message").notNull(),
});

// === LECTURER ALLOCATION SYSTEM (New) ===

export const departments = pgTable("departments", {
  deptId: serial("dept_id").primaryKey(),
  deptName: varchar("dept_name", { length: 100 }).notNull(),
});

export const lecturers = pgTable("lecturers", {
  lecturerId: serial("lecturer_id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 100 }).unique(),
  academicRank: varchar("academic_rank", { length: 50 }),
  expertise: varchar("expertise", { length: 255 }),
  maxLoadUnits: integer("max_load_units").default(12),
  deptId: integer("dept_id").references(() => departments.deptId),
});

export const courses = pgTable("courses", {
  courseId: serial("course_id").primaryKey(),
  courseCode: varchar("course_code", { length: 10 }).unique(),
  courseTitle: varchar("course_title", { length: 150 }),
  creditUnits: integer("credit_units").notNull(),
  category: varchar("category", { length: 100 }),
  deptId: integer("dept_id").references(() => departments.deptId),
});

export const allocations = pgTable("allocations", {
  allocationId: serial("allocation_id").primaryKey(),
  lecturerId: integer("lecturer_id").references(() => lecturers.lecturerId),
  courseId: integer("course_id").references(() => courses.courseId),
  semester: varchar("semester", { length: 20 }),
  academicYear: varchar("academic_year", { length: 20 }),
});

// === SCHEMAS & TYPES ===

export const insertEnrollmentRequestSchema = createInsertSchema(enrollmentRequests).omit({ id: true });
export type InsertEnrollmentRequest = z.infer<typeof insertEnrollmentRequestSchema>;
export const enrollmentPolicyCheckSchema = z.object({
  studentName: z.string().min(1),
  gpa: z.number().min(0).max(4),
  creditsRequested: z.number().int().min(0),
});

export const insertDepartmentSchema = createInsertSchema(departments).omit({ deptId: true });
export const insertLecturerSchema = createInsertSchema(lecturers).omit({ lecturerId: true });
export const insertCourseSchema = createInsertSchema(courses).omit({ courseId: true });
export const insertAllocationSchema = createInsertSchema(allocations).omit({ allocationId: true });

export type InsertDepartment = z.infer<typeof insertDepartmentSchema>;
export type InsertLecturer = z.infer<typeof insertLecturerSchema>;
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type InsertAllocation = z.infer<typeof insertAllocationSchema>;

export type EnrollmentRequest = typeof enrollmentRequests.$inferSelect;
export type Department = typeof departments.$inferSelect;
export type Lecturer = typeof lecturers.$inferSelect;
export type Course = typeof courses.$inferSelect;
export type Allocation = typeof allocations.$inferSelect;

export type CheckEnrollmentPolicyRequest = z.infer<typeof enrollmentPolicyCheckSchema>;
export type CheckEnrollmentPolicyResponse = {
  status: "approved" | "denied";
  message: string;
  violations: string[];
};
