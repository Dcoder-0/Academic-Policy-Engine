import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type EnrollmentPolicyCheckInput } from "@shared/routes";
import { z } from "zod";

function parseWithLogging<T>(
  schema: z.ZodSchema<T>,
  data: unknown,
  label: string,
): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function useEnrollmentRequests() {
  return useQuery({
    queryKey: [api.enrollment.requests.list.path],
    queryFn: async () => {
      const res = await fetch(api.enrollment.requests.list.path, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch enrollment requests");
      const json = await res.json();
      return parseWithLogging(
        api.enrollment.requests.list.responses[200],
        json,
        "enrollment.requests.list",
      );
    },
  });
}

export function useCheckEnrollmentPolicy() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: EnrollmentPolicyCheckInput) => {
      const validated = api.enrollment.check.input.parse(input);

      const res = await fetch(api.enrollment.check.path, {
        method: api.enrollment.check.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const errJson = await res.json().catch(() => null);
          const parsed = parseWithLogging(
            api.enrollment.check.responses[400],
            errJson,
            "enrollment.check.400",
          );
          throw new Error(parsed.message);
        }
        throw new Error("Failed to check policy");
      }

      const json = await res.json();
      return parseWithLogging(
        api.enrollment.check.responses[200],
        json,
        "enrollment.check.200",
      );
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [api.enrollment.requests.list.path],
      });
    },
  });
}

export function useCreateEnrollmentRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: unknown) => {
      // Validate using shared schema
      const validated = api.enrollment.requests.create.input.parse(data);

      const res = await fetch(api.enrollment.requests.create.path, {
        method: api.enrollment.requests.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const errJson = await res.json().catch(() => null);
          const parsed = parseWithLogging(
            api.enrollment.requests.create.responses[400],
            errJson,
            "enrollment.requests.create.400",
          );
          throw new Error(parsed.message);
        }
        throw new Error("Failed to save enrollment request");
      }

      const json = await res.json();
      return parseWithLogging(
        api.enrollment.requests.create.responses[201],
        json,
        "enrollment.requests.create.201",
      );
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [api.enrollment.requests.list.path],
      });
    },
  });
}
