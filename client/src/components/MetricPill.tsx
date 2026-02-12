import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export function MetricPill({
  label,
  value,
  icon,
  tone = "neutral",
}: {
  label: string;
  value: string;
  icon?: ReactNode;
  tone?: "neutral" | "good" | "bad" | "accent";
}) {
  const toneClasses =
    tone === "good"
      ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200"
      : tone === "bad"
        ? "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-200"
        : tone === "accent"
          ? "border-accent/20 bg-accent/10 text-accent-foreground dark:text-accent"
          : "border-border/60 bg-muted/50 text-foreground";

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-2xl border px-3 py-2",
        "shadow-sm",
        toneClasses,
      )}
    >
      {icon ? (
        <div className="grid h-8 w-8 place-items-center rounded-xl bg-background/60">
          {icon}
        </div>
      ) : null}
      <div className="leading-tight">
        <div className="text-[11px] font-semibold uppercase tracking-wide opacity-80">
          {label}
        </div>
        <div className="text-sm font-semibold">{value}</div>
      </div>
    </div>
  );
}
