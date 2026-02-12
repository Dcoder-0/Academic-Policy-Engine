import { CheckCircle2, ShieldAlert, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export function ResultCard({
  status,
  message,
  violations,
  className,
}: {
  status: "approved" | "denied";
  message: string;
  violations: string[];
  className?: string;
}) {
  const isApproved = status === "approved";

  return (
    <section
      className={cn(
        "rounded-2xl border bg-card p-5 shadow-lg shadow-black/5",
        "relative overflow-hidden",
        className,
      )}
      data-testid="result-card"
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-1.5",
          isApproved
            ? "bg-gradient-to-r from-emerald-400/80 via-emerald-500 to-primary/70"
            : "bg-gradient-to-r from-rose-500/90 via-accent/80 to-amber-400/80",
        )}
      />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "grid h-11 w-11 place-items-center rounded-2xl border",
              isApproved
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-200"
                : "bg-rose-500/10 border-rose-500/20 text-rose-700 dark:text-rose-200",
            )}
          >
            {isApproved ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : (
              <ShieldAlert className="h-5 w-5" />
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2
                className="text-lg sm:text-xl font-semibold leading-tight"
                data-testid="result-status"
              >
                {isApproved ? "Approved" : "Denied"}
              </h2>
              <Badge
                variant="secondary"
                className={cn(
                  "rounded-xl border bg-background/60",
                  isApproved
                    ? "text-emerald-700 border-emerald-500/20 dark:text-emerald-200"
                    : "text-rose-700 border-rose-500/20 dark:text-rose-200",
                )}
              >
                {isApproved ? "Eligible" : "Policy Violation"}
              </Badge>
            </div>

            <p className="mt-1 text-sm text-muted-foreground" data-testid="result-message">
              {message}
            </p>
          </div>
        </div>

        <div className="text-xs text-muted-foreground">
          <div className="inline-flex items-center gap-2 rounded-xl border bg-background/60 px-3 py-2">
            <TriangleAlert className="h-4 w-4 opacity-70" />
            <span>
              Min GPA: <span className="font-semibold text-foreground">2.0</span>{" "}
              · Max credits:{" "}
              <span className="font-semibold text-foreground">18</span>
            </span>
          </div>
        </div>
      </div>

      {violations?.length ? (
        <div className="mt-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Violations
          </div>
          <ul
            className="mt-2 space-y-2"
            data-testid="violations-list"
          >
            {violations.map((v, idx) => (
              <li
                key={`${v}-${idx}`}
                className="rounded-xl border bg-muted/40 px-3 py-2 text-sm text-foreground"
              >
                {v}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div
          className="mt-4 rounded-xl border bg-muted/30 px-3 py-3 text-sm text-muted-foreground"
          data-testid="no-violations"
        >
          No violations detected. You’re clear to enroll.
        </div>
      )}
    </section>
  );
}
