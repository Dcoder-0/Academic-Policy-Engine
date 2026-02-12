import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { ResultCard } from "@/components/ResultCard";
import { MetricPill } from "@/components/MetricPill";
import { RequestsTable } from "@/components/RequestsTable";
import { useToast } from "@/hooks/use-toast";
import {
  useCheckEnrollmentPolicy,
  useCreateEnrollmentRequest,
  useEnrollmentRequests,
} from "@/hooks/use-enrollment";
import { api } from "@shared/routes";
import { zodResolver } from "@hookform/resolvers/zod";
import { enrollmentPolicyCheckSchema } from "@shared/schema";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  ArrowRight,
  BookOpenCheck,
  Calculator,
  RefreshCw,
  Save,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const formSchema = enrollmentPolicyCheckSchema.extend({
  gpa: z.coerce.number().min(0).max(4),
  creditsRequested: z.coerce.number().int().min(0),
});

type FormValues = z.infer<typeof formSchema>;

function toGpaX100(gpa: number) {
  return Math.round(gpa * 100);
}

export default function PortalPage() {
  const { toast } = useToast();
  const [lastInput, setLastInput] = useState<FormValues | null>(null);
  const [lastDecision, setLastDecision] = useState<{
    status: "approved" | "denied";
    message: string;
    violations: string[];
  } | null>(null);

  const checkMutation = useCheckEnrollmentPolicy();
  const createMutation = useCreateEnrollmentRequest();
  const requestsQuery = useEnrollmentRequests();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      studentName: "",
      gpa: 3.5,
      creditsRequested: 12,
    },
    mode: "onChange",
  });

  const metrics = useMemo(() => {
    const gpa = form.watch("gpa");
    const credits = form.watch("creditsRequested");
    const predicted =
      gpa >= 2.0 && credits <= 18 ? "Likely approved" : "Review needed";
    return { gpa, credits, predicted };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.watch("gpa"), form.watch("creditsRequested")]);

  useEffect(() => {
    // keep focus tidy when results appear
    if (lastDecision) {
      // no-op: could scroll into view, but keep minimal
    }
  }, [lastDecision]);

  async function onSubmit(values: FormValues) {
    setLastInput(values);
    setLastDecision(null);
    try {
      const result = await checkMutation.mutateAsync(values);
      setLastDecision(result);
      toast({
        title: result.status === "approved" ? "Approved" : "Denied",
        description: result.message,
      });
      // backend may persist; refresh list either way
      await requestsQuery.refetch();
    } catch (e: any) {
      toast({
        title: "Could not check policy",
        description: e?.message ?? "Unexpected error",
        variant: "destructive",
      });
    }
  }

  async function handleRefresh() {
    await requestsQuery.refetch();
    toast({
      title: "Refreshed",
      description: "Latest request history loaded.",
    });
  }

  async function handleSaveToLog() {
    if (!lastInput || !lastDecision) {
      toast({
        title: "Nothing to save yet",
        description: "Run a policy check first.",
      });
      return;
    }

    const payload = {
      studentName: lastInput.studentName,
      gpa: toGpaX100(lastInput.gpa),
      creditsRequested: lastInput.creditsRequested,
      status: lastDecision.status,
      decisionMessage: lastDecision.message,
    };

    try {
      await createMutation.mutateAsync(payload);
      toast({
        title: "Saved to request log",
        description: "This decision has been recorded.",
      });
    } catch (e: any) {
      toast({
        title: "Save failed",
        description: e?.message ?? "Could not save request.",
        variant: "destructive",
      });
    }
  }

  return (
    <AppShell
      title="Enrollment Policy Check"
      subtitle="Fast, clear decisions — with a live request log."
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5">
          <Card className="glass lift rounded-2xl border p-5 sm:p-6 animate-in-soft">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Check eligibility
                </div>
                <h1 className="mt-1 text-2xl sm:text-3xl font-semibold leading-tight">
                  Enter student details
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  We’ll evaluate GPA and requested credits against the baseline
                  policy rules.
                </p>
              </div>

              <div className="hidden sm:flex">
                <MetricPill
                  label="Endpoint"
                  value={api.enrollment.check.path}
                  icon={<Sparkles className="h-4 w-4" />}
                  tone="neutral"
                />
              </div>
            </div>

            <Separator className="my-5" />

            <div className="flex flex-wrap gap-2">
              <MetricPill
                label="GPA"
                value={Number.isFinite(metrics.gpa) ? metrics.gpa.toFixed(2) : "—"}
                icon={<Calculator className="h-4 w-4" />}
                tone={metrics.gpa >= 2 ? "good" : "bad"}
              />
              <MetricPill
                label="Credits"
                value={`${metrics.credits ?? "—"}`}
                icon={<BookOpenCheck className="h-4 w-4" />}
                tone={metrics.credits <= 18 ? "good" : "bad"}
              />
              <MetricPill
                label="Preview"
                value={metrics.predicted}
                icon={<ArrowRight className="h-4 w-4" />}
                tone={metrics.predicted === "Likely approved" ? "good" : "accent"}
              />
            </div>

            <div className="mt-5">
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={form.control}
                    name="studentName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">Student name</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                              {...field}
                              data-testid="input-studentName"
                              placeholder="e.g. Jordan Lee"
                              className="h-12 rounded-xl pl-10 focus-visible:ring-4 focus-visible:ring-ring/15"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="gpa"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm">GPA (0–4)</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              data-testid="input-gpa"
                              type="number"
                              step="0.01"
                              min={0}
                              max={4}
                              inputMode="decimal"
                              className="h-12 rounded-xl focus-visible:ring-4 focus-visible:ring-ring/15"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="creditsRequested"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm">
                            Credits requested
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              data-testid="input-creditsRequested"
                              type="number"
                              step="1"
                              min={0}
                              inputMode="numeric"
                              className="h-12 rounded-xl focus-visible:ring-4 focus-visible:ring-ring/15"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <Button
                      type="submit"
                      data-testid="btn-check"
                      disabled={checkMutation.isPending}
                      className={cn(
                        "h-12 rounded-xl font-semibold",
                        "bg-gradient-to-r from-primary to-primary/85 text-primary-foreground",
                        "shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25",
                        "transition-all duration-200",
                      )}
                    >
                      {checkMutation.isPending ? "Checking..." : "Check policy"}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      data-testid="btn-save"
                      onClick={handleSaveToLog}
                      disabled={
                        createMutation.isPending || !lastInput || !lastDecision
                      }
                      className="h-12 rounded-xl"
                    >
                      {createMutation.isPending ? "Saving..." : "Save to log"}
                      <Save className="ml-2 h-4 w-4" />
                    </Button>
                  </div>

                  <div className="text-xs text-muted-foreground">
                    Tip: The “Save to log” button uses{" "}
                    <span className="font-mono">
                      {api.enrollment.requests.create.path}
                    </span>
                    . If your backend already saves checks automatically, saving
                    may create duplicates.
                  </div>
                </form>
              </Form>
            </div>
          </Card>

          <div className="mt-6">
            {checkMutation.isError ? (
              <div
                className="rounded-2xl border bg-destructive/10 p-4 text-sm text-destructive-foreground"
                data-testid="check-error"
              >
                {(checkMutation.error as any)?.message ??
                  "An error occurred while checking."}
              </div>
            ) : null}

            {lastDecision ? (
              <ResultCard
                status={lastDecision.status}
                message={lastDecision.message}
                violations={lastDecision.violations}
                className="animate-in-soft stagger-2"
              />
            ) : (
              <div
                className="rounded-2xl border bg-card/60 p-5 text-sm text-muted-foreground glass"
                data-testid="result-empty"
              >
                Results will appear here after you run a policy check.
              </div>
            )}
          </div>
        </section>

        <section className="lg:col-span-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                History
              </div>
              <h2 className="mt-1 text-2xl sm:text-3xl font-semibold leading-tight">
                Recent requests
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                A live view of saved checks. Use refresh to sync.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleRefresh}
                data-testid="btn-refresh"
                className="rounded-xl"
                disabled={requestsQuery.isFetching}
              >
                {requestsQuery.isFetching ? "Refreshing..." : "Refresh"}
                <RefreshCw className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="mt-4">
            {requestsQuery.isLoading ? (
              <div
                className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground shadow-lg shadow-black/5"
                data-testid="requests-loading"
              >
                Loading request log…
              </div>
            ) : requestsQuery.isError ? (
              <div
                className="rounded-2xl border bg-destructive/10 p-5 text-sm"
                data-testid="requests-error"
              >
                <div className="font-semibold">Could not load request log</div>
                <div className="mt-1 text-muted-foreground">
                  {(requestsQuery.error as any)?.message ??
                    "Unexpected error occurred."}
                </div>
              </div>
            ) : (
              <RequestsTable items={requestsQuery.data ?? []} />
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
