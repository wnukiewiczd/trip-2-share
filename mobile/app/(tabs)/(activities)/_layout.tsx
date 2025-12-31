import { useTheme } from "@/theme/theme-provider";
import { activityMemberStorage } from "@shared/api/utils/member-storage";
import { Stack, useRouter, usePathname } from "expo-router";
import { useEffect, useState } from "react";
import { validate as uuidValidate } from "uuid";

async function memberGuard(activitiesPathname: string) {
	const segments = activitiesPathname.split("/");
	if (
		segments.length <= 1 ||
		segments[1] === "create" ||
		(segments.length >= 3 && segments[2] === "who-are-you")
	) {
		return true;
	}

	const activityId = segments[1];
	if (uuidValidate(activityId)) {
		const memberId = await activityMemberStorage.getActivityMember(activityId);
		if (!memberId) {
			return {
				pathname: "/(tabs)/(activities)/[activityId]/who-are-you",
				params: { activityId },
			};
		}
	}

	return true;
}

export default function ActivitiesLayout() {
	const { colors } = useTheme();
	const activitiesPathname = usePathname();
	const router = useRouter();
	const [isAllowed, setIsAllowed] = useState(true);

	useEffect(() => {
		memberGuard(activitiesPathname).then((result) => {
			if (result === true) {
				setIsAllowed(true);
			} else {
				setIsAllowed(false);
				router.replace(result as any);
			}
		});
	}, [activitiesPathname, router]);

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
