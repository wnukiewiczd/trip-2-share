import { Stack } from "expo-router";
import { useTheme } from "@/theme/theme-provider";

export default function ActivitiesLayout() {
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
					title: "Aktywności",
				}}
			/>
			<Stack.Screen
				name="create"
				options={{
					title: "Nowa aktywność",
				}}
			/>
			<Stack.Screen
				name="[activityId]/index"
				options={{
					title: "Aktywność",
				}}
			/>
			<Stack.Screen
				name="[activityId]/edit"
				options={{
					title: "Edycja",
				}}
			/>
			<Stack.Screen
				name="[activityId]/who-are-you"
				options={{
					title: "Kim jesteś?",
				}}
			/>
			<Stack.Screen
				name="[activityId]/receipts/index"
				options={{
					title: "Przegląd",
				}}
			/>
			<Stack.Screen
				name="[activityId]/receipts/create"
				options={{
					title: "Nowy paragon",
				}}
			/>
			<Stack.Screen
				name="[activityId]/receipts/upload"
				options={{
					title: "Nowy paragon",
				}}
			/>
			<Stack.Screen
				name="[activityId]/receipts/[receiptId]/index"
				options={{
					title: "Paragon",
				}}
			/>
			<Stack.Screen
				name="[activityId]/receipts/[receiptId]/edit"
				options={{
					title: "Edycja",
				}}
			/>
			<Stack.Screen
				name="[activityId]/receipts/[receiptId]/split"
				options={{
					title: "Podział kosztów",
				}}
			/>
		</Stack>
	);
}
