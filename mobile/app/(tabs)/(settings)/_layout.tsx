import { Stack } from "expo-router";
import { useTheme } from "@/theme/theme-provider";

export default function SettingsLayout() {
	const { colors } = useTheme();

	return (
		<Stack
			screenOptions={{
				headerShown: true,
				headerStyle: {
					backgroundColor: colors.background,
				},
				headerTintColor: colors.primary,
				headerTitleStyle: {
					fontWeight: "600",
					fontSize: 18,
					color: colors.primary,
				},
				headerTitleAlign: "center",
				headerShadowVisible: true,
			}}
		>
			<Stack.Screen
				name="index"
				options={{
					headerShown: false,
				}}
			/>
		</Stack>
	);
}
