import JoinActivityModal from "@/components/modals/join-activity-modal";
import { useTheme } from "@/theme/theme-provider";
import { getActivities, joinActivity } from "@shared/api/services/activity-service";
import { Activity } from "@shared/api/types/activities";
import { useFocusEffect, useRouter } from "expo-router";
import { Calendar, ChevronRight, Plus, Users } from "lucide-react-native";
import React, { useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";

export default function Activities() {
	const router = useRouter();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [activities, setActivities] = useState<Activity[]>([]);
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);
	const [isMenuOpen, setIsMenuOpen] = useState(false);

	const [isJoinModalVisible, setIsJoinModalVisible] = useState(false);
	const [joinLoading, setJoinLoading] = useState(false);
	const [joinError, setJoinError] = useState<string | null>(null);

	const handleFabPress = () => {
		setIsMenuOpen(!isMenuOpen);
	};

	const fetchActivities = async (isRefreshing = false) => {
		try {
			if (!isRefreshing) setLoading(true);
			const fetchedActivities = await getActivities();

			setActivities(fetchedActivities);
		} catch (error) {
			console.error("Error fetching activities:", error);
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się pobrać aktywności",
			});
		} finally {
			setLoading(false);
			setRefreshing(false);
		}
	};

	const handleJoinActivity = async (link: string) => {
		setJoinLoading(true);
		setJoinError(null);

		const segments = link.split("/");
		const activityId = segments.pop();

		if (!activityId || activityId.length !== 36) {
			setJoinError("Link jest nieprawidłowy. Upewnij się, że zawiera ID aktywności.");
			setJoinLoading(false);
			return;
		}

		try {
			const response = await joinActivity(activityId);

			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: `Dołączono do aktywności: ${response.activity_title}`,
			});

			setIsJoinModalVisible(false);
			router.push(`/(tabs)/(activities)/${activityId}`);

			fetchActivities(true);
		} catch (error: any) {
			console.error("Błąd podczas dołączania:", error);

			const errorMessage = error?.response?.data?.message || "Nie udało się dołączyć do aktywności. Sprawdź link.";
			setJoinError(errorMessage);
		} finally {
			setJoinLoading(false);
		}
	};

	useFocusEffect(
		React.useCallback(() => {
			fetchActivities();
		}, [])
	);

	const onRefresh = () => {
		setRefreshing(true);
		fetchActivities(true);
	};

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("pl-PL", {
			day: "numeric",
			month: "long",
			year: "numeric",
		});
	};

	const renderActivity = ({ item }: { item: Activity }) => (
		<TouchableOpacity
			style={styles.activityCard}
			onPress={() => {
				router.push(`/(tabs)/(activities)/${item.id}/who-are-you`);
			}}
			activeOpacity={0.7}
		>
			<View style={styles.activityHeader}>
				<Text style={styles.activityName}>{item.title}</Text>
				<ChevronRight color={colors.primary} size={20} />
			</View>

			<View style={styles.activityInfo}>
				<View style={styles.infoRow}>
					<Calendar color={colors.primary} size={16} />
					<Text style={styles.infoText}>{formatDate(item.date)}</Text>
				</View>

				<View style={styles.infoRow}>
					<Users color={colors.primary} size={16} />
					<Text style={styles.infoText}>{item.members.length} uczestników</Text>
				</View>
			</View>

			<TouchableOpacity
				style={styles.detailsButton}
				onPress={(e) => {
					e.stopPropagation();
					router.push(`/(tabs)/(activities)/${item.id}`);
				}}
				activeOpacity={0.8}
			>
				<Text style={styles.detailsButtonText}>Szczegóły</Text>
			</TouchableOpacity>
		</TouchableOpacity>
	);

	if (loading) {
		return (
			<View style={[styles.container, styles.centered]}>
				<ActivityIndicator size="large" color={colors.primary} />
				<Text style={styles.loadingText}>Ładowanie aktywności...</Text>
			</View>
		);
	}

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<View>
					<Text style={styles.title}>Aktywności</Text>
					<Text style={styles.subtitle}>Zarządzaj swoimi grupowymi wydatkami</Text>
				</View>
			</View>

			{activities.length > 0 ? (
				<FlatList
					data={activities}
					renderItem={renderActivity}
					keyExtractor={(item) => item.id}
					contentContainerStyle={styles.listContent}
					showsVerticalScrollIndicator={false}
					refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
				/>
			) : (
				<View style={styles.emptyState}>
					<Text style={styles.emptyTitle}>Brak aktywności</Text>
					<Text style={styles.emptyText}>Utwórz swoją pierwszą aktywność, aby zacząć zarządzać kosztami</Text>
				</View>
			)}

			{isMenuOpen && (
				<View style={styles.fabSubMenuContainer}>
					<TouchableOpacity
						style={styles.fabOptionCard}
						onPress={() => {
							setIsMenuOpen(false);
							setIsJoinModalVisible(true);
						}}
						activeOpacity={0.8}
					>
						<View style={styles.fabOptionIcon}>
							<Users color={colors.primary} size={28} />
						</View>
						<View style={styles.fabOptionTextContainer}>
							<Text style={styles.fabOptionTitle}>Dołącz do istniejącej</Text>
							<Text style={styles.fabOptionDescription}>Wprowadź link i dołącz</Text>
						</View>
					</TouchableOpacity>
					<TouchableOpacity
						style={[styles.fabOptionCard, { marginTop: 16 }]}
						onPress={() => {
							setIsMenuOpen(false);
							router.push("/(tabs)/(activities)/create");
						}}
						activeOpacity={0.8}
					>
						<View style={styles.fabOptionIcon}>
							<Plus color={colors.primary} size={28} />
						</View>
						<View style={styles.fabOptionTextContainer}>
							<Text style={styles.fabOptionTitle}>Utwórz nową aktywność</Text>
							<Text style={styles.fabOptionDescription}>Rozpocznij nowe rozliczenie</Text>
						</View>
					</TouchableOpacity>
				</View>
			)}
			<TouchableOpacity style={styles.fab} onPress={handleFabPress} activeOpacity={0.8}>
				<Plus color={colors.onPrimary} size={24} />
			</TouchableOpacity>

			<JoinActivityModal
				visible={isJoinModalVisible}
				onClose={() => {
					setIsJoinModalVisible(false);
					setJoinError(null);
					setJoinLoading(false);
				}}
				onJoin={handleJoinActivity}
				isLoading={joinLoading}
				error={joinError}
			/>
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
			color: colors.secondary,
		},
		header: {
			backgroundColor: colors.background,
			paddingHorizontal: 24,
			paddingTop: 60,
			paddingBottom: 24,
			borderBottomWidth: 1,
			borderBottomColor: colors.border,
		},
		title: {
			fontSize: 32,
			fontWeight: "bold",
			color: colors.primary,
			marginBottom: 4,
		},
		subtitle: {
			fontSize: 14,
			color: colors.secondary,
		},
		listContent: {
			padding: 16,
		},
		activityCard: {
			backgroundColor: colors.background,
			borderRadius: 12,
			padding: 16,
			marginBottom: 12,
			borderWidth: 1,
			borderColor: colors.border,
		},
		activityHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: 12,
		},
		activityName: {
			fontSize: 18,
			fontWeight: "600",
			color: colors.text,
			flex: 1,
		},
		activityInfo: {
			gap: 8,
			marginBottom: 16,
		},
		infoRow: {
			flexDirection: "row",
			alignItems: "center",
			gap: 8,
		},
		infoText: {
			fontSize: 14,
			color: colors.secondary,
		},
		emptyState: {
			flex: 1,
			justifyContent: "center",
			alignItems: "center",
			padding: 24,
		},
		emptyTitle: {
			fontSize: 20,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 8,
		},
		emptyText: {
			fontSize: 14,
			color: colors.secondary,
			textAlign: "center",
		},
		fab: {
			position: "absolute",
			right: 24,
			bottom: 24,
			width: 56,
			height: 56,
			borderRadius: 28,
			backgroundColor: colors.primary,
			justifyContent: "center",
			alignItems: "center",
			elevation: 4,
			shadowColor: "#000",
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.25,
			shadowRadius: 3.84,
		},
		detailsButton: {
			width: "100%",
			paddingVertical: 14,
			borderRadius: 8,
			alignItems: "center",
			justifyContent: "center",
			marginTop: 12,
			backgroundColor: colors.primary,
		},
		detailsButtonText: {
			color: colors.onPrimary,
			fontSize: 16,
			fontWeight: "600",
		},

		fabSubMenu: {
			position: "absolute",
			right: 24,
			bottom: 90,
			backgroundColor: colors.surface,
			borderRadius: 12,
			padding: 8,
			elevation: 6,
			shadowColor: "#000",
			shadowOffset: { width: 0, height: 3 },
			shadowOpacity: 0.3,
			shadowRadius: 4.65,
			width: 250,
		},
		subMenuButton: {
			paddingVertical: 12,
			paddingHorizontal: 16,
			borderRadius: 8,
		},
		subMenuText: {
			color: colors.text,
			fontSize: 16,
			fontWeight: "500",
		},

		fabSubMenuContainer: {
			position: "absolute",
			right: 24,
			bottom: 90,
			width: 280,
			zIndex: 10,
		},
		fabOptionCard: {
			backgroundColor: colors.background,
			borderRadius: 16,
			padding: 16,
			flexDirection: "row",
			alignItems: "center",
			borderWidth: 2,
			borderColor: colors.border,
			elevation: 4,
			shadowColor: "#000",
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.2,
			shadowRadius: 3.84,
		},
		fabOptionIcon: {
			width: 56,
			height: 56,
			borderRadius: 28,
			backgroundColor: colors.primaryLight,
			justifyContent: "center",
			alignItems: "center",
			marginRight: 16,
		},
		fabOptionTextContainer: {
			flex: 1,
		},
		fabOptionTitle: {
			fontSize: 18,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 4,
		},
		fabOptionDescription: {
			fontSize: 13,
			color: colors.secondary,
		},
	});
