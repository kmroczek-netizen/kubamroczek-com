"use client";

import { useEffect } from "react";
import { setTheme, useTheme } from "@/lib/useTheme";
import { MoonIcon, SunIcon } from "./Icons";

/** Day / night switch. Follows the system setting until the visitor picks one. */
export function ThemeToggle() {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";

  useEffect(() => {
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem("theme");
      } catch {}
      if (!saved) document.documentElement.dataset.theme = mq.matches ? "dark" : "light";
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      className="inline-flex size-9 shrink-0 items-center justify-center border border-grid-major text-ink transition-colors duration-150 hover:border-ink"
      aria-label={`Switch to ${next === "dark" ? "night" : "day"} mode`}
      title={next === "dark" ? "Night mode" : "Day mode"}
    >
      {/* both icons render on the server; CSS shows the right one before hydration */}
      <MoonIcon className="size-4 dark:hidden" />
      <SunIcon className="hidden size-4 dark:block" />
    </button>
  );
}
