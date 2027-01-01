"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "fumadocs-ui/provider/base";

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";
  const label = isDark ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      type="button"
      className={className ? `ox-theme-btn ${className}` : "ox-theme-btn"}
      aria-label={label}
      title={label}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {mounted ? (
        isDark ? (
          <Sun size={15} strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Moon size={15} strokeWidth={1.75} aria-hidden="true" />
        )
      ) : (
        <span className="ox-theme-btn__placeholder" aria-hidden="true" />
      )}
    </button>
  );
}
