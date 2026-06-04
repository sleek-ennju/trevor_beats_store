"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

const PREVIOUS_THEME_KEY = "trevorbeats-previous-theme-before-force-dark";

export function ForceDarkTheme({
  children,
}: {
  children: React.ReactNode;
}) {
  const { theme, setTheme } = useTheme();
  const savedRef = useRef(false);

  useEffect(() => {
    if (!savedRef.current) {
      const existingSavedTheme = sessionStorage.getItem(PREVIOUS_THEME_KEY);

      if (!existingSavedTheme && theme && theme !== "dark") {
        sessionStorage.setItem(PREVIOUS_THEME_KEY, theme);
      }

      savedRef.current = true;
    }

    setTheme("dark");

    return () => {
      const previousTheme = sessionStorage.getItem(PREVIOUS_THEME_KEY);

      if (previousTheme) {
        setTheme(previousTheme);
        sessionStorage.removeItem(PREVIOUS_THEME_KEY);
      }
    };
  }, [theme, setTheme]);

  return <>{children}</>;
}