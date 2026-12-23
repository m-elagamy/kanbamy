"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { use, useId } from "react";
import { browser } from "react-dom";
import { useTheme } from "next-themes";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

const themes = [
  { value: "light", icon: Sun, label: "Light" },
  { value: "dark", icon: Moon, label: "Dark" },
  { value: "system", icon: Monitor, label: "System" },
] as const;

interface ThemeSwitcherProps {
  size?: "sm" | "md";
}

export function ThemeSwitcher({ size = "md" }: ThemeSwitcherProps) {
  use(browser());

  const { theme, setTheme } = useTheme();
  const indicatorId = useId();

  const currentTheme = theme || "system";
  const isSm = size === "sm";

  return (
    <div
      className={cn(
        "border-border/50 bg-muted/30 relative inline-flex items-center border",
        isSm ? "gap-0.5 rounded-md p-0.5" : "gap-1 rounded-lg p-1",
      )}
    >
      {themes.map(({ icon: Icon, value, label }) => {
        const isActive = currentTheme === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => {
              setTheme(value);
            }}
            className={cn(
              "relative flex items-center justify-center transition-colors duration-200",
              isSm ? "size-6 rounded-[5px]" : "size-7 rounded-md",
              isActive
                ? "text-primary"
                : "text-muted-foreground hover:text-primary",
            )}
            aria-label={label}
            aria-pressed={isActive}
            title={label}
          >
            {isActive && (
              <motion.span
                layoutId={`theme-switcher-indicator-${indicatorId}`}
                className={cn(
                  "bg-primary/10 absolute inset-0",
                  isSm ? "rounded-[5px]" : "rounded-md",
                )}
                transition={{
                  type: "spring",
                  stiffness: 500,
                  damping: 32,
                }}
              />
            )}
            <motion.div
              className="relative z-10"
              animate={{
                scale: isActive ? 1.1 : 1,
              }}
              whileTap={{ scale: 0.92 }}
              transition={{
                type: "spring",
                stiffness: 400,
                damping: 17,
              }}
            >
              <Icon className={isSm ? "size-3" : "size-3.5"} />
            </motion.div>
          </button>
        );
      })}
    </div>
  );
}
