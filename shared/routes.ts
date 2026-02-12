import { z } from "zod";
import {
  enrollmentPolicyCheckSchema,
  insertEnrollmentRequestSchema,
  enrollmentRequests,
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

export type EnrollmentPolicyCheckInput = z.infer<typeof api.enrollment.check.input>;
export type EnrollmentPolicyCheckResponse = z.infer<
  typeof api.enrollment.check.responses[200]
>;

export type EnrollmentRequestsListResponse = z.infer<
  typeof api.enrollment.requests.list.responses[200]
>;

export type EnrollmentRequestCreateInput = z.infer<
  typeof api.enrollment.requests.create.input
>;

export type EnrollmentRequestCreateResponse = z.infer<
  typeof api.enrollment.requests.create.responses[201]
>;

export type ValidationError = z.infer<typeof errorSchemas.validation>;
export type NotFoundError = z.infer<typeof errorSchemas.notFound>;
export type InternalError = z.infer<typeof errorSchemas.internal>;
