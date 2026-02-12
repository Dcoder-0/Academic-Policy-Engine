import { ReactNode, useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  GraduationCap,
  LayoutDashboard,
  Moon,
  Sun,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

function useThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const saved = localStorage.getItem("theme");
    return saved === "dark" ? "dark" : "light";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  return {
    theme,
    toggle: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
  };
}

export function AppShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const { theme, toggle } = useThemeToggle();
  const [location] = useLocation();

  const nav = useMemo(
    () => [
      {
        href: "/",
        label: "Portal",
        icon: GraduationCap,
        active: location === "/",
      },
      {
        href: "/requests",
        label: "Request Log",
        icon: LayoutDashboard,
        active: location === "/requests",
      },
    ],
    [location],
  );

  return (
    <div className="min-h-screen bg-mesh">
      <header className="sticky top-0 z-40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mt-4 rounded-2xl glass lift animate-in-soft">
            <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">
                    Student Portal
                  </div>
                  <div className="text-lg sm:text-xl font-semibold leading-tight">
                    {title}
                  </div>
                  {subtitle ? (
                    <div className="mt-0.5 text-sm text-muted-foreground">
                      {subtitle}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:gap-3">
                <nav className="flex items-center gap-2">
                  {nav.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "group inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200",
                          "border border-border/70 bg-background/50 hover:bg-background/70 hover:shadow-sm",
                          item.active
                            ? "text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        <Icon className="h-4 w-4 opacity-80 group-hover:opacity-100" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>

                <Button
                  type="button"
                  variant="outline"
                  onClick={toggle}
                  className="rounded-xl"
                  data-testid="theme-toggle"
                >
                  {theme === "dark" ? (
                    <>
                      <Sun className="mr-2 h-4 w-4" />
                      Light
                    </>
                  ) : (
                    <>
                      <Moon className="mr-2 h-4 w-4" />
                      Dark
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-14 pt-6 sm:px-6 lg:px-8">
        <div className="animate-in-soft stagger-1">{children}</div>
      </main>

      <footer className="pb-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-xs text-muted-foreground/80">
            Policy baseline: GPA ≥ 2.0 · Credits ≤ 18
          </div>
        </div>
      </footer>
    </div>
  );
}
