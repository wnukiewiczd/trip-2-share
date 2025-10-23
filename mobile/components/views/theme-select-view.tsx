import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { ThemeMode } from "@/theme/types";
import { useTheme } from "@/theme/theme-provider";
import { Moon, Sun } from "lucide-react-native";

export default function ThemeSelectView() {
	const { colors, themeMode, setThemeMode } = useTheme();

	const ThemeOption = ({
		label,
		active,
		icon,
		onPress,
	}: {
		label: string;
		active: boolean;
		icon?: React.ReactNode;
		onPress: () => void;
	}) => {
		const { colors } = useTheme();

		return (
			<TouchableOpacity
				onPress={onPress}
				style={[
					styles.themeOption,
					{
						backgroundColor: active ? colors.primary : colors.background,
						borderColor: colors.border,
					},
				]}
			>
				{icon}
				<Text style={[styles.themeOptionText, { color: active ? "#FFFFFF" : colors.text }]}>{label}</Text>
			</TouchableOpacity>
		);
	};

	const themeOptions: { label: string; value: ThemeMode; icon?: React.ReactNode }[] = [
		{
			label: "Jasny",
			value: "light",
			icon: <Sun size={20} color={themeMode === "light" ? "#FFFFFF" : colors.text} style={styles.themeIcon} />,
		},
		{
			label: "Automatyczny",
			value: "auto",
		},
		{
			label: "Ciemny",
			value: "dark",
			icon: <Moon size={20} color={themeMode === "dark" ? "#FFFFFF" : colors.text} style={styles.themeIcon} />,
		},
	];

	return (
		<View style={styles.themeOptions}>
			{themeOptions.map((option) => (
				<ThemeOption
					key={option.value}
					label={option.label}
					icon={option.icon}
					active={themeMode === option.value}
					onPress={() => setThemeMode(option.value)}
				/>
			))}
		</View>
	);
}

const styles = StyleSheet.create({
	themeOptions: {
		flexDirection: "row",
		gap: 12,
	},
	themeOption: {
		flexDirection: "row",
		alignItems: "center",
		paddingVertical: 8,
		paddingHorizontal: 16,
		borderRadius: 8,
		borderWidth: 1,
		minWidth: 100,
	},
	themeIcon: {
		marginRight: 8,
	},
	themeOptionText: {
		fontSize: 16,
		fontWeight: "500",
	},
});
