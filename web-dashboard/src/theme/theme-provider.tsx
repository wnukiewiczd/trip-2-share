import React, { useEffect, useState } from "react";
import type { ThemeMode, ThemePallete } from "./types";
import { darkThemePallete, lightThemePallete } from "./colors";
import { ThemeContext } from "./theme-context";

interface ThemeProviderProps {
	children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
	const [mode, setMode] = useState<ThemeMode>(() => {
		const saved = localStorage.getItem("theme-mode");
		return (saved as ThemeMode) || "auto";
	});

	const [activePalette, setActivePalette] = useState<ThemePallete>(lightThemePallete);

	useEffect(() => {
		const root = document.documentElement;
		const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

		function applyPalette(isDark: boolean) {
			const palette = isDark ? darkThemePallete : lightThemePallete;
			setActivePalette(palette);

			Object.entries(palette).forEach(([key, value]) => {
				root.style.setProperty(`--color-${key}`, value);
			});

			if (isDark) {
				root.classList.add("dark");
			} else {
				root.classList.remove("dark");
			}
		}

		function handleSystemChange(e: MediaQueryListEvent) {
			if (mode === "auto") {
				applyPalette(e.matches);
			}
		}

		if (mode === "auto") {
			applyPalette(mediaQuery.matches);
			mediaQuery.addEventListener("change", handleSystemChange);
		} else {
			applyPalette(mode === "dark");
		}

		localStorage.setItem("theme-mode", mode);

		return () => {
			mediaQuery.removeEventListener("change", handleSystemChange);
		};
	}, [mode]);

	return <ThemeContext.Provider value={{ mode, setMode, palette: activePalette }}>{children}</ThemeContext.Provider>;
}
