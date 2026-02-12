import { useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { RequestsTable } from "@/components/RequestsTable";
import { useEnrollmentRequests } from "@/hooks/use-enrollment";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RefreshCw, Search, X } from "lucide-react";
import type { EnrollmentRequestsListResponse } from "@shared/routes";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

function filterRequests(items: EnrollmentRequestsListResponse, q: string) {
  const query = q.trim().toLowerCase();
  if (!query) return items;
  return items.filter((r) => r.studentName.toLowerCase().includes(query));
}

export default function RequestsPage() {
  const { toast } = useToast();
  const requestsQuery = useEnrollmentRequests();
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    return filterRequests(requestsQuery.data ?? [], q);
  }, [requestsQuery.data, q]);

  async function refresh() {
    await requestsQuery.refetch();
    toast({ title: "Refreshed", description: "Request log updated." });
  }

  return (
    <AppShell
      title="Request Log"
      subtitle="Searchable history of enrollment policy decisions."
    >
      <div className="rounded-2xl glass lift border p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Browse history
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-semibold leading-tight">
              All saved requests
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Filter by student name and refresh to sync with the server.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 sm:flex-row md:w-auto md:items-center">
            <div className="relative w-full sm:w-[360px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search students…"
                className={cn(
                  "h-12 rounded-xl pl-10",
                  "focus-visible:ring-4 focus-visible:ring-ring/15",
                )}
                data-testid="input-search"
              />
              {q ? (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Clear search"
                  data-testid="btn-clear-search"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={refresh}
              className="h-12 rounded-xl"
              disabled={requestsQuery.isFetching}
              data-testid="btn-refresh-requests"
            >
              {requestsQuery.isFetching ? "Refreshing..." : "Refresh"}
              <RefreshCw className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="mt-5">
          {requestsQuery.isLoading ? (
            <div
              className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground shadow-lg shadow-black/5"
              data-testid="requests-loading"
            >
              Loading…
            </div>
          ) : requestsQuery.isError ? (
            <div
              className="rounded-2xl border bg-destructive/10 p-5 text-sm"
              data-testid="requests-error"
            >
              <div className="font-semibold">Could not load requests</div>
              <div className="mt-1 text-muted-foreground">
                {(requestsQuery.error as any)?.message ??
                  "Unexpected error occurred."}
              </div>
            </div>
          ) : (
            <RequestsTable items={filtered} />
          )}
        </div>
      </div>
    </AppShell>
  );
}
