import AddMemberButton from "@/components/buttons/add-member-button";
import { useTheme } from "@/theme/theme-provider";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";

import MemberNameDisplay from "@/components/common/member-name-display";
import { getActivity, updateActivity } from "@shared/api/services/activity-service";
import { createMember } from "@shared/api/services/member-service";
import { type Activity } from "@shared/api/types/activities";
import { type Member } from "@shared/api/types/members";
import { authStorage } from "@shared/api/utils/auth-storage";

export default function WhoAreYou() {
	const router = useRouter();
	const { activityId, forceChange } = useLocalSearchParams();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [activity, setActivity] = useState<Activity>();
	const [members, setMembers] = useState<Member[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		fetchActivityData();
	}, [activityId]);

	const fetchActivityData = async () => {
		if (!activityId || typeof activityId !== "string") {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nieprawidłowy ID aktywności",
			});
			router.back();
			return;
		}

		try {
			setLoading(true);
			const fetchedActivity = await getActivity(activityId);

			setActivity(fetchedActivity);
			setMembers(fetchedActivity.members || []);

			if (forceChange !== "true") {
				const savedMemberId = await authStorage.getStoredMemberForActivity(activityId);

				if (savedMemberId && fetchedActivity.members.some((m) => m.id === savedMemberId)) {
					router.replace({
						pathname: "/(tabs)/(activities)/[activityId]/receipts",
						params: {
							activityId,
							logged_as_member: savedMemberId,
						},
					});
					return;
				}
			}
		} catch (error) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się pobrać danych aktywności",
			});
		} finally {
			setLoading(false);
		}
	};

	const handleSelectMember = async (memberId: string) => {
		if (!activityId || typeof activityId !== "string") return;

		await authStorage.setStoredMemberForActivity(activityId, memberId);

		router.replace({
			pathname: "/(tabs)/(activities)/[activityId]/receipts",
			params: {
				activityId,
				logged_as_member: memberId,
			},
		});
	};

	const handleAddMember = async (name: string) => {
		if (!activityId || typeof activityId !== "string" || !activity) return;

		try {
			const newMember = await createMember({
				name: name,
			});

			const updatedMemberIds = [...members.map((m) => m.id), newMember.id];

			await updateActivity(activityId, {
				title: activity.title,
				date: activity.date,
				members_ids: updatedMemberIds,
			});

			setMembers([...members, newMember]);

			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Dodano uczestnika",
			});
		} catch (error) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się dodać uczestnika",
			});
		}
	};

	return (
		<View style={styles.container}>
			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
				<Text style={styles.description}>Wybierz swoje imię z listy uczestników</Text>

				{loading ? (
					<View style={styles.centered}>
						<ActivityIndicator size="large" color={colors.primary} />
						<Text style={styles.loadingText}>Ładowanie uczestników...</Text>
					</View>
				) : members.length > 0 ? (
					<View style={styles.membersGrid}>
						{members.map((member) => (
							<TouchableOpacity key={member.id} style={styles.memberCard} onPress={() => handleSelectMember(member.id)} activeOpacity={0.7}>
								<View style={styles.memberAvatar}>
									<Text style={styles.memberAvatarText}>{member.name.charAt(0).toUpperCase()}</Text>
								</View>
								<MemberNameDisplay member={member} />
							</TouchableOpacity>
						))}
					</View>
				) : (
					<View style={styles.emptyState}>
						<Text style={styles.emptyText}>Brak uczestników w tej aktywności</Text>
					</View>
				)}

				<AddMemberButton onMemberAdd={handleAddMember} />

				<Text style={styles.helperText}>Nie ma Cię na liście? Dodaj siebie jako uczestnika</Text>
			</ScrollView>
		</View>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		container: {
			flex: 1,
			backgroundColor: colors.background,
		},
		centered: {
			justifyContent: "center",
			alignItems: "center",
			padding: 32,
		},
		loadingText: {
			marginTop: 12,
			fontSize: 14,
			color: colors.secondary,
		},
		content: {
			flex: 1,
			padding: 16,
		},
		description: {
			fontSize: 16,
			color: colors.secondary,
			textAlign: "center",
			marginBottom: 24,
		},
		membersGrid: {
			flexDirection: "row",
			flexWrap: "wrap",
			justifyContent: "space-between",
			marginBottom: 24,
		},
		memberCard: {
			width: "48%",
			backgroundColor: colors.background,
			borderRadius: 16,
			padding: 20,
			marginBottom: 12,
			alignItems: "center",
			borderWidth: 1,
			borderColor: colors.border,
		},
		memberAvatar: {
			width: 64,
			height: 64,
			borderRadius: 32,
			backgroundColor: colors.primary,
			justifyContent: "center",
			alignItems: "center",
			marginBottom: 12,
		},
		memberAvatarText: {
			fontSize: 24,
			fontWeight: "600",
			color: colors.onPrimary,
		},
		memberCardName: {
			fontSize: 16,
			fontWeight: "500",
			color: colors.text,
			textAlign: "center",
		},
		memberNickname: {
			fontSize: 12,
			color: colors.secondary,
			marginTop: 4,
		},
		emptyState: {
			paddingVertical: 48,
			alignItems: "center",
		},
		emptyText: {
			fontSize: 14,
			color: colors.secondary,
			textAlign: "center",
		},
		helperText: {
			fontSize: 14,
			color: colors.secondary,
			textAlign: "center",
			marginBottom: 24,
		},
	});
