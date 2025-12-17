import React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import type { ThemeMode } from "@/theme/types";
import { useTheme } from "@/theme/use-theme";

export default function ThemeSwitcher() {
	const { mode, setMode } = useTheme();

	const buttons: { id: ThemeMode; icon: React.ReactNode; label: string }[] = [
		{ id: "light", icon: <Sun className="w-4 h-4" />, label: "Jasny" },
		{ id: "auto", icon: <Monitor className="w-4 h-4" />, label: "Auto" },
		{ id: "dark", icon: <Moon className="w-4 h-4" />, label: "Ciemny" },
	];

	return (
		<div className="flex items-center gap-1 bg-border rounded-lg p-1">
			{buttons.map((btn) => (
				<button
					key={btn.id}
					onClick={() => setMode(btn.id)}
					className={`cursor-pointer p-1.5 rounded-md transition-all duration-200 ${
						mode === btn.id ? "bg-background text-primary shadow-sm" : "text-textSecondary hover:text-text"
					}`}
					title={btn.label}
				>
					{btn.icon}
				</button>
			))}
		</div>
	);
}
