import { Tabs } from "expo-router";
import React from "react";
import { Home, Settings as SettingsIcon } from "lucide-react-native";

export default function TabsLayout() {
	return (
		<Tabs
			screenOptions={{
				headerShown: false,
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
					title: "Home",
					tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
				}}
			/>
			<Tabs.Screen
				name="(settings)"
				options={{
					title: "Settings",
					tabBarIcon: ({ color, size }) => <SettingsIcon color={color} size={size} />,
				}}
			/>
		</Tabs>
	);
}
