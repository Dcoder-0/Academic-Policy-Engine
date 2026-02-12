import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle } from "lucide-react";
import type { EnrollmentRequestsListResponse } from "@shared/routes";

function formatGpa(gpaX100: number) {
  const v = (gpaX100 ?? 0) / 100;
  return v.toFixed(2);
}

export function RequestsTable({
  items,
  className,
}: {
  items: EnrollmentRequestsListResponse;
  className?: string;
}) {
  const rows = useMemo(() => items ?? [], [items]);

  return (
    <div
      className={cn(
        "rounded-2xl border bg-card shadow-lg shadow-black/5 overflow-hidden",
        className,
      )}
      data-testid="requests-table"
    >
      <Table>
        <TableCaption className="py-4">
          Recent enrollment policy checks saved by the system.
        </TableCaption>
        <TableHeader>
          <TableRow className="bg-muted/30">
            <TableHead className="w-[32%]">Student</TableHead>
            <TableHead className="w-[12%]">GPA</TableHead>
            <TableHead className="w-[16%]">Credits</TableHead>
            <TableHead className="w-[14%]">Status</TableHead>
            <TableHead>Decision</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {rows.map((r) => {
            const approved = r.status === "approved";
            return (
              <TableRow
                key={r.id}
                className="transition-colors hover:bg-muted/20"
              >
                <TableCell className="font-semibold">{r.studentName}</TableCell>
                <TableCell className="tabular-nums">{formatGpa(r.gpa)}</TableCell>
                <TableCell className="tabular-nums">
                  {r.creditsRequested}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="secondary"
                    className={cn(
                      "rounded-xl border bg-background/60",
                      approved
                        ? "border-emerald-500/20 text-emerald-700 dark:text-emerald-200"
                        : "border-rose-500/20 text-rose-700 dark:text-rose-200",
                    )}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {approved ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" />
                      )}
                      {approved ? "Approved" : "Denied"}
                    </span>
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {r.decisionMessage}
                </TableCell>
              </TableRow>
            );
          })}

          {rows.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={5}
                className="py-10 text-center text-sm text-muted-foreground"
                data-testid="requests-empty"
              >
                No saved requests yet. Run a policy check to generate history.
              </TableCell>
            </TableRow>
          ) : null}
        </TableBody>
      </Table>
    </div>
  );
}
