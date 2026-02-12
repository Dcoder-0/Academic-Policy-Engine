import { desc } from "drizzle-orm";
import { db } from "./db";
import {
  enrollmentRequests,
  type CheckEnrollmentPolicyRequest,
  type CheckEnrollmentPolicyResponse,
  type InsertEnrollmentRequest,
  type EnrollmentRequestResponse,
} from "@shared/schema";

const MIN_GPA = 2.0;
const MAX_CREDITS = 18;

function formatGpa(gpa: number): string {
  return gpa.toFixed(2).replace(/\.00$/, ".0");
}

function checkPolicy(input: CheckEnrollmentPolicyRequest): CheckEnrollmentPolicyResponse {
  const violations: string[] = [];

  if (input.gpa < MIN_GPA) {
    violations.push(
      `GPA TOO LOW: Your GPA is ${formatGpa(input.gpa)}, but ${MIN_GPA.toFixed(1)} is required.`,
    );
  }

  if (input.creditsRequested > MAX_CREDITS) {
    violations.push(
      `CREDIT OVERLOAD: ${input.creditsRequested} exceeds the limit of ${MAX_CREDITS}.`,
    );
  }

  if (violations.length === 0) {
    return {
      status: "approved",
      message: "STATUS: APPROVED. Enrollment successful.",
      violations: [],
    };
  }

  return {
    status: "denied",
    message: "STATUS: DENIED.",
    violations,
  };
}

export interface IStorage {
  checkEnrollmentPolicy(
    input: CheckEnrollmentPolicyRequest,
  ): Promise<{ decision: CheckEnrollmentPolicyResponse; saved: EnrollmentRequestResponse }>;
  saveEnrollmentRequest(
    input: InsertEnrollmentRequest,
  ): Promise<{ saved: EnrollmentRequestResponse }>;
  listEnrollmentRequests(): Promise<EnrollmentRequestResponse[]>;
}

export class DatabaseStorage implements IStorage {
  async checkEnrollmentPolicy(
    input: CheckEnrollmentPolicyRequest,
  ): Promise<{ decision: CheckEnrollmentPolicyResponse; saved: EnrollmentRequestResponse }> {
    const decision = checkPolicy(input);

    const gpaX100 = Math.round(input.gpa * 100);

    const [saved] = await db
      .insert(enrollmentRequests)
      .values({
        studentName: input.studentName,
        gpa: gpaX100,
        creditsRequested: input.creditsRequested,
        status: decision.status,
        decisionMessage:
          decision.status === "approved"
            ? decision.message
            : `${decision.message} Rules Violated: ${decision.violations.join(" | ")}`,
      })
      .returning();

    return { decision, saved };
  }

  async saveEnrollmentRequest(
    input: InsertEnrollmentRequest,
  ): Promise<{ saved: EnrollmentRequestResponse }> {
    const [saved] = await db
      .insert(enrollmentRequests)
      .values(input)
      .returning();
    return { saved };
  }

  async listEnrollmentRequests(): Promise<EnrollmentRequestResponse[]> {
    return await db
      .select()
      .from(enrollmentRequests)
      .orderBy(desc(enrollmentRequests.id));
  }
}

export const storage = new DatabaseStorage();
