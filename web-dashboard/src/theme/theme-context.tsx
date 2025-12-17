import { createContext } from "react";
import type { ThemeMode, ThemePallete } from "./types";

interface ThemeContextType {
	mode: ThemeMode;
	setMode: (mode: ThemeMode) => void;
	palette: ThemePallete;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
