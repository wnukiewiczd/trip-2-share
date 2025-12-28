import { useTheme } from "@/theme/theme-provider";
import { activityMemberStorage } from "@shared/api/utils/member-storage";
import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect, useState } from "react";

async function memberGuard(segments: string[]) {
	const activitiesIndex = segments.findIndex((seg) => seg === "(activities)");
	if (activitiesIndex === -1) {
		return true;
	}

	const activityIdIndex = activitiesIndex + 1;
	const activityId = segments[activityIdIndex];

	if (!activityId || activityId.startsWith("[") || activityId.startsWith("(") || ["index", "edit", "create"].includes(activityId)) {
		return true;
	}

	const memberId = await activityMemberStorage.getActivityMember(activityId);

	if (!memberId) {
		return {
			pathname: "/(tabs)/(activities)/[activityId]/who-are-you",
			params: { activityId },
		};
	}

	return true;
}

export default function ActivitiesLayout() {
	const { colors } = useTheme();
	const segments = useSegments();
	const router = useRouter();
	const [isAllowed, setIsAllowed] = useState(true);

	useEffect(() => {
		memberGuard(segments).then((result) => {
			if (result === true) {
				setIsAllowed(true);
			} else {
				setIsAllowed(false);
				router.replace(result as any);
			}
		});
	}, [segments, router]);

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
			<Stack.Protected guard={isAllowed}>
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
			</Stack.Protected>
		</Stack>
	);
}
