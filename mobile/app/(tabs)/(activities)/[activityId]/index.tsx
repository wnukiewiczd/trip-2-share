import MemberNameDisplay from "@/components/common/member-name-display";
import { useTheme } from "@/theme/theme-provider";
import { getActivity } from "@shared/api/services/activity-service";
import { Activity } from "@shared/api/types/activities";
import { Member } from "@shared/api/types/members";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Calendar, Users, Clock } from "lucide-react-native";
import React, { useState } from "react";
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";

export default function ActivityDetails() {
	const router = useRouter();
	const { activityId } = useLocalSearchParams();

	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [activity, setActivity] = useState<Activity | null>(null);
	const [members, setMembers] = useState<Member[]>([]);
	const [loading, setLoading] = useState(true);

	const fetchData = async () => {
		try {
			setLoading(true);
			const fetchedActivity = await getActivity(String(activityId));

			setActivity(fetchedActivity);
			setMembers(fetchedActivity.members || []);
		} catch (error) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się pobrać aktywności",
			});
		} finally {
			setLoading(false);
		}
	};

	useFocusEffect(
		React.useCallback(() => {
			fetchData();
		}, [activityId])
	);

    const formatDate = (dateString: string) => {
        if (!dateString) return "Brak daty";
        const date = new Date(dateString);
        return date.toLocaleDateString("pl-PL", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    const formatTime = (dateString: string) => {
        if (!dateString) return "Brak godziny";
        const date = new Date(dateString);
        return date.toLocaleTimeString("pl-PL", {
            hour: "2-digit",
            minute: "2-digit",
        });
    };


    const handleEdit = () => {
		router.push(`/(tabs)/(activities)/${activityId}/edit`);
	};

	const renderMember = ({ item }: { item: Member }) => (
		<View style={styles.memberItem}>
			<View style={styles.memberInfo}>
				<View style={styles.avatar}>
					<Text style={styles.avatarText}>{item.first_name?.charAt(0).toUpperCase() || item.nickname.charAt(0).toUpperCase()}</Text>
				</View>
				<MemberNameDisplay member={item} />
			</View>
		</View>
	);

	if (loading) {
		return (
			<View style={[styles.container, styles.centered]}>
				<ActivityIndicator size="large" color={colors.primary} />
				<Text style={styles.loadingText}>Ładowanie aktywności...</Text>
			</View>
		);
	}

	if (!activity) {
		return (
			<View style={[styles.container, styles.centered]}>
				<Text style={styles.loadingText}>Nie znaleziono aktywności</Text>
			</View>
		);
	}

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
					<ArrowLeft color={colors.primary} size={24} />
				</TouchableOpacity>
				<Text style={styles.headerTitle}>Szczegóły aktywności</Text>
				<TouchableOpacity onPress={handleEdit} style={styles.editButton}>
					<Text style={styles.editButtonText}>Edytuj</Text>
				</TouchableOpacity>
			</View>

			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.card}>
                    <View style={styles.infoSection}>
                        <View style={styles.iconLabel}>
                            <Calendar size={16} color={colors.primary} />
                            <Text style={styles.label}>Data</Text>
                        </View>
                        <Text style={styles.value}>{formatDate(activity.date)}</Text>
                    </View>

                    <View style={styles.infoSection}>
                        <View style={styles.iconLabel}>
                            <Clock size={16} color={colors.primary} />
                            <Text style={styles.label}>Godzina</Text>
                        </View>
                        <Text style={styles.value}>{formatTime(activity.date)}</Text>
                    </View>
                </View>

				<View style={styles.card}>
					<View style={styles.membersHeader}>
						<View style={styles.iconLabel}>
							<Users color={colors.textSecondary} size={20} />
							<Text style={styles.cardTitle}>Uczestnicy ({members.length})</Text>
						</View>
					</View>

					{members.length > 0 ? (
						<FlatList
							data={members}
							renderItem={renderMember}
							keyExtractor={(item) => item.id}
							scrollEnabled={false}
							ItemSeparatorComponent={() => <View style={styles.separator} />}
						/>
					) : (
						<View>
							<Text style={styles.emptyText}>Brak uczestników. Dodaj pierwszego uczestnika.</Text>
						</View>
					)}
				</View>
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
		},
		loadingText: {
			marginTop: 12,
			fontSize: 14,
			color: colors.textSecondary,
		},
		header: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			paddingHorizontal: 16,
			paddingTop: 60,
			paddingBottom: 16,
			backgroundColor: colors.background,
			borderBottomWidth: 1,
			borderBottomColor: colors.border,
		},
		backButton: {
			padding: 4,
		},
		headerTitle: {
			fontSize: 18,
			fontWeight: "600",
			color: colors.primary,
		},
		content: {
			flex: 1,
			padding: 16,
		},
		card: {
			backgroundColor: colors.background,
			borderRadius: 12,
			padding: 16,
			marginBottom: 16,
			borderWidth: 1,
			borderColor: colors.border,
		},
		infoSection: {
			marginBottom: 16,
		},
		label: {
			fontSize: 12,
			color: colors.primary,
			marginBottom: 4,
			fontWeight: "500",
		},
		value: {
			fontSize: 16,
			color: colors.text,
			fontWeight: "500",
		},
		iconLabel: {
			flexDirection: "row",
			alignItems: "center",
			gap: 6,
			marginBottom: 4,
		},
		cardTitle: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
		},
		membersHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: 16,
		},
		memberItem: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			paddingVertical: 12,
		},
		memberInfo: {
			flexDirection: "row",
			alignItems: "center",
			gap: 12,
			flex: 1,
		},
		memberTextInfo: {
			flex: 1,
		},
		avatar: {
			width: 40,
			height: 40,
			borderRadius: 20,
			backgroundColor: colors.primary,
			justifyContent: "center",
			alignItems: "center",
		},
		avatarText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
		memberName: {
			fontSize: 16,
			color: colors.text,
			fontWeight: "500",
		},
		memberNickname: {
			fontSize: 12,
			color: colors.textSecondary,
			marginTop: 2,
		},
		separator: {
			height: 1,
			backgroundColor: colors.border,
		},
		emptyText: {
			fontSize: 14,
			color: colors.textSecondary,
			textAlign: "center",
			paddingVertical: 24,
		},
		editButton: {
			flexDirection: "row",
			alignItems: "center",
			gap: 6,
			backgroundColor: colors.primary,
			padding: 8,
			borderRadius: 8,
		},
		editButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
	});
