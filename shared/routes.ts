import { z } from "zod";
import {
  enrollmentPolicyCheckSchema,
  insertEnrollmentRequestSchema,
  enrollmentRequests,
  departments,
  lecturers,
  courses,
  allocations,
  insertDepartmentSchema,
  insertLecturerSchema,
  insertCourseSchema,
  insertAllocationSchema,
} from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  enrollment: {
    check: {
      method: "POST" as const,
      path: "/api/enrollment/check" as const,
      input: enrollmentPolicyCheckSchema,
      responses: {
        200: z.object({
          status: z.enum(["approved", "denied"]),
          message: z.string(),
          violations: z.array(z.string()),
        }),
        400: errorSchemas.validation,
      },
    },
    requests: {
      list: {
        method: "GET" as const,
        path: "/api/enrollment/requests" as const,
        responses: {
          200: z.array(z.custom<typeof enrollmentRequests.$inferSelect>()),
        },
      },
      create: {
        method: "POST" as const,
        path: "/api/enrollment/requests" as const,
        input: insertEnrollmentRequestSchema,
        responses: {
          201: z.custom<typeof enrollmentRequests.$inferSelect>(),
          400: errorSchemas.validation,
        },
      },
    },
  },
  departments: {
    list: {
      method: "GET" as const,
      path: "/api/departments" as const,
      responses: { 200: z.array(z.custom<typeof departments.$inferSelect>()) },
    },
    create: {
      method: "POST" as const,
      path: "/api/departments" as const,
      input: insertDepartmentSchema,
      responses: { 201: z.custom<typeof departments.$inferSelect>(), 400: errorSchemas.validation },
    },
  },
  lecturers: {
    list: {
      method: "GET" as const,
      path: "/api/lecturers" as const,
      responses: { 200: z.array(z.custom<typeof lecturers.$inferSelect>()) },
    },
    create: {
      method: "POST" as const,
      path: "/api/lecturers" as const,
      input: insertLecturerSchema,
      responses: { 201: z.custom<typeof lecturers.$inferSelect>(), 400: errorSchemas.validation },
    },
  },
  courses: {
    list: {
      method: "GET" as const,
      path: "/api/courses" as const,
      responses: { 200: z.array(z.custom<typeof courses.$inferSelect>()) },
    },
    create: {
      method: "POST" as const,
      path: "/api/courses" as const,
      input: insertCourseSchema,
      responses: { 201: z.custom<typeof courses.$inferSelect>(), 400: errorSchemas.validation },
    },
  },
  allocations: {
    list: {
      method: "GET" as const,
      path: "/api/allocations" as const,
      responses: { 200: z.array(z.custom<typeof allocations.$inferSelect>()) },
    },
    create: {
      method: "POST" as const,
      path: "/api/allocations" as const,
      input: insertAllocationSchema,
      responses: { 201: z.custom<typeof allocations.$inferSelect>(), 400: errorSchemas.validation },
    },
  },
};

export function buildUrl(
  path: string,
  params?: Record<string, string | number>,
): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
