"use client";

import { useEffect } from "react";

const STORAGE_KEY = "sawmi-theme";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const root = document.documentElement;
    if (stored === "light") {
      root.classList.add("light");
      root.classList.remove("dark");
    } else {
      root.classList.add("dark");
      root.classList.remove("light");
    }
  }, []);

  return children;
}

export function setTheme(mode: "light" | "dark") {
  const root = document.documentElement;
  if (mode === "light") {
    root.classList.add("light");
    root.classList.remove("dark");
  } else {
    root.classList.add("dark");
    root.classList.remove("light");
  }
  window.localStorage.setItem(STORAGE_KEY, mode);
}
