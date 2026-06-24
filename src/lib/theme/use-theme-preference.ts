"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "inflightos-theme";
const LEGACY_STORAGE_KEYS = ["inflight-theme"] as const;

function readStoredTheme() {
  if (typeof window === "undefined") {
    return "dark" as const;
  }

  const storedTheme = [STORAGE_KEY, ...LEGACY_STORAGE_KEYS]
    .map((key) => window.localStorage.getItem(key))
    .find((value): value is "light" | "dark" => value === "light" || value === "dark");

  if (storedTheme) {
    return storedTheme;
  }

  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function useThemePreference() {
  const [theme, setTheme] = useState<"light" | "dark">(() => readStoredTheme());

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem(STORAGE_KEY, theme);

    for (const key of LEGACY_STORAGE_KEYS) {
      window.localStorage.setItem(key, theme);
    }
  }, [theme]);

  return {
    theme,
    setTheme,
  };
}
