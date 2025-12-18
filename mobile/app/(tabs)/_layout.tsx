import { Tabs } from "expo-router";
import React from "react";
import { Home, Settings as SettingsIcon } from "lucide-react-native";
import { useTheme } from "@/theme/theme-provider";

export default function TabsLayout() {
	const { colors } = useTheme();

	return (
		<Tabs
			screenOptions={{
				headerShown: false,
				tabBarStyle: {
					backgroundColor: colors.background,
					borderTopColor: colors.border,
				},
				tabBarActiveTintColor: colors.primary,
				tabBarInactiveTintColor: colors.textSecondary,
			}}
		>
			<Tabs.Screen
				name="index"
				options={{
					href: null,
				}}
			/>
			<Tabs.Screen
				name="(activities)"
				options={{
					title: "Aktywności",
					tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
				}}
			/>
			<Tabs.Screen
				name="(settings)"
				options={{
					title: "Ustawienia",
					tabBarIcon: ({ color, size }) => <SettingsIcon color={color} size={size} />,
				}}
			/>
		</Tabs>
	);
}
