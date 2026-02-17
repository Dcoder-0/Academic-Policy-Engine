import { desc, eq } from "drizzle-orm";
import { db } from "./db";
import {
  enrollmentRequests,
  departments,
  lecturers,
  courses,
  allocations,
  type CheckEnrollmentPolicyRequest,
  type CheckEnrollmentPolicyResponse,
  type EnrollmentRequest,
  type Department,
  type Lecturer,
  type Course,
  type Allocation,
  type InsertEnrollmentRequest,
  type InsertDepartment,
  type InsertLecturer,
  type InsertCourse,
  type InsertAllocation,
} from "@shared/schema";

const MIN_GPA = 2.0;
const MAX_CREDITS = 18;

function checkPolicy(input: CheckEnrollmentPolicyRequest): CheckEnrollmentPolicyResponse {
  const violations: string[] = [];
  if (input.gpa < MIN_GPA) {
    violations.push(`GPA TOO LOW: Your GPA is ${input.gpa.toFixed(2)}, but ${MIN_GPA.toFixed(1)} is required.`);
  }
  if (input.creditsRequested > MAX_CREDITS) {
    violations.push(`CREDIT OVERLOAD: ${input.creditsRequested} exceeds the limit of ${MAX_CREDITS}.`);
  }

  if (violations.length === 0) {
    return { status: "approved", message: "STATUS: APPROVED. Enrollment successful.", violations: [] };
  }
  return { status: "denied", message: "STATUS: DENIED.", violations };
}

export interface IStorage {
  checkEnrollmentPolicy(input: CheckEnrollmentPolicyRequest): Promise<{ decision: CheckEnrollmentPolicyResponse; saved: EnrollmentRequest }>;
  listEnrollmentRequests(): Promise<EnrollmentRequest[]>;
  createEnrollmentRequest(data: InsertEnrollmentRequest): Promise<EnrollmentRequest[]>;
  
  // Lecturer Allocation
  getDepartments(): Promise<Department[]>;
  createDepartment(data: InsertDepartment): Promise<Department>;
  getLecturers(): Promise<Lecturer[]>;
  createLecturer(data: InsertLecturer): Promise<Lecturer>;
  getCourses(): Promise<Course[]>;
  createCourse(data: InsertCourse): Promise<Course>;
  getAllocations(): Promise<Allocation[]>;
  createAllocation(data: InsertAllocation): Promise<Allocation>;
}

export class DatabaseStorage implements IStorage {
  async checkEnrollmentPolicy(input: CheckEnrollmentPolicyRequest) {
    const decision = checkPolicy(input);
    const [saved] = await db.insert(enrollmentRequests).values({
      studentName: input.studentName,
      gpa: Math.round(input.gpa * 100),
      creditsRequested: input.creditsRequested,
      status: decision.status,
      decisionMessage: decision.status === "approved" ? decision.message : `${decision.message} Rules Violated: ${decision.violations.join(" | ")}`,
    }).returning();
    return { decision, saved };
  }

  async listEnrollmentRequests() {
    return await db.select().from(enrollmentRequests).orderBy(desc(enrollmentRequests.id));
  }

  async createEnrollmentRequest(data: InsertEnrollmentRequest) {
    return await db.insert(enrollmentRequests).values(data).returning();
  }

  async getDepartments() { return await db.select().from(departments); }
  async createDepartment(data: InsertDepartment) {
    const [item] = await db.insert(departments).values(data).returning();
    return item;
  }

  async getLecturers() { return await db.select().from(lecturers); }
  async createLecturer(data: InsertLecturer) {
    const [item] = await db.insert(lecturers).values(data).returning();
    return item;
  }

  async getCourses() { return await db.select().from(courses); }
  async createCourse(data: InsertCourse) {
    const [item] = await db.insert(courses).values(data).returning();
    return item;
  }

  async getAllocations() { return await db.select().from(allocations); }
  async createAllocation(data: InsertAllocation) {
    const [item] = await db.insert(allocations).values(data).returning();
    return item;
  }
}

export const storage = new DatabaseStorage();
