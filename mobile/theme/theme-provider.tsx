import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { lightThemePallete, darkThemePallete } from "@/theme/colors";
import { ThemeMode, defaultThemeMode, ThemePallete } from "@/theme/types";

interface ThemeContextType {
	colors: ThemePallete;
	themeMode: ThemeMode;
	setThemeMode: (mode: ThemeMode) => void;
	isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_MODE_KEY = "@theme_mode";

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
	const systemColorScheme = useColorScheme();
	const [themeMode, setThemeModeState] = useState<ThemeMode>(defaultThemeMode);

	useEffect(() => {
		const loadThemeMode = async () => {
			try {
				const savedMode = await AsyncStorage.getItem(THEME_MODE_KEY);
				if (savedMode) {
					setThemeModeState(savedMode as ThemeMode);
				}
			} catch (error) {
				console.error("Failed to load theme mode:", error);
			}
		};

		loadThemeMode();
	}, []);

	const setThemeMode = async (mode: ThemeMode) => {
		try {
			await AsyncStorage.setItem(THEME_MODE_KEY, mode);
			setThemeModeState(mode);
		} catch (error) {
			console.error("Failed to save theme mode:", error);
		}
	};

	const isDark = useMemo(() => {
		if (themeMode === "auto") {
			return systemColorScheme === "dark";
		}
		return themeMode === "dark";
	}, [themeMode, systemColorScheme]);

	const colors = isDark ? darkThemePallete : lightThemePallete;

	const providerValue = {
		colors,
		themeMode,
		setThemeMode,
		isDark,
	};

	return <ThemeContext.Provider value={providerValue}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
	const context = useContext(ThemeContext);
	if (!context) {
		throw new Error("useTheme must be used within a ThemeProvider!");
	}
	return context;
};
