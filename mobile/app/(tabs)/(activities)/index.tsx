import ConfirmationModal from "@/components/modals/confirmation-modal";
import JoinActivityModal from "@/components/modals/join-activity-modal";
import PopoverMenu, { PopoverMenuItem } from "@/components/ui/popover-menu";
import { useTheme } from "@/theme/theme-provider";
import { deleteActivity, getActivities, joinActivity } from "@shared/api/services/activity-service";
import { Activity } from "@shared/api/types/activities";
import { activityMemberStorage } from "@shared/api/utils/member-storage";
import { BlurView } from "expo-blur";
import { useFocusEffect, useRouter } from "expo-router";
import { Calendar, ChevronRight, Plus, Trash2, Users } from "lucide-react-native";
import React, { useCallback, useRef, useState } from "react";
import {
	ActivityIndicator,
	FlatList,
	RefreshControl,
	StyleSheet,
	Text,
	TouchableOpacity,
	TouchableWithoutFeedback,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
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

	const [openMenuId, setOpenMenuId] = useState<string | null>(null);
	const [menuPosition, setMenuPosition] = useState<{ x: number; y: number } | undefined>(undefined);
	const [deleteModalVisible, setDeleteModalVisible] = useState(false);
	const [activityToDelete, setActivityToDelete] = useState<{ id: string; title: string } | null>(null);

	const cardRefs = useRef<Map<string, View>>(new Map());

	const handleFabPress = () => {
		setIsMenuOpen(!isMenuOpen);
	};

	const fetchActivities = async (isRefreshing = false) => {
		try {
			if (!isRefreshing) setLoading(true);
			const fetchedActivities = await getActivities();

			fetchedActivities.sort((a, b) => {
				const statusA = (a as any).status;
				const statusB = (b as any).status;

				if (statusA !== statusB) {
					return statusA === "unsettled" ? -1 : 1;
				}
				return new Date(b.date).getTime() - new Date(a.date).getTime();
			});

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
				text2: `Dołączono do aktywności: ${response.title}`,
			});

			setIsJoinModalVisible(false);
			router.push(`/(tabs)/(activities)/${activityId}`);
		} catch (error: any) {
			console.error("Błąd podczas dołączania:", error);

			const errorMessage = error?.response?.data?.message || "Nie udało się dołączyć do aktywności. Sprawdź link.";
			setJoinError(errorMessage);
		} finally {
			setJoinLoading(false);
		}
	};

	const handleDeleteActivity = async () => {
		if (!activityToDelete) return;

		try {
			await deleteActivity(activityToDelete.id);
			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Aktywność została usunięta",
			});
			setDeleteModalVisible(false);
			setActivityToDelete(null);
			fetchActivities();
		} catch (error) {
			console.error("Error deleting activity:", error);
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się usunąć aktywności",
			});
		}
	};

	const handleOpenMenu = useCallback((activityId: string) => {
		const cardRef = cardRefs.current.get(activityId);
		if (!cardRef) {
			setOpenMenuId(activityId);
			return;
		}

		cardRef.measure((x, y, width, height, pageX, pageY) => {
			setMenuPosition({
				x: pageX + width / 2,
				y: pageY + height / 2,
			});
			setOpenMenuId(activityId);
		});
	}, []);

	const handleCloseMenu = useCallback(() => {
		setOpenMenuId(null);
		setMenuPosition(undefined);
	}, []);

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

	const handleActivityPress = async (activityId: string) => {
		const memberId = await activityMemberStorage.getActivityMember(activityId);
		if (!memberId) {
			router.push({
				pathname: "/(tabs)/(activities)/[activityId]/who-are-you",
				params: { activityId },
			});
		} else {
			router.push({
				pathname: "/(tabs)/(activities)/[activityId]/receipts",
				params: { activityId },
			});
		}
	};

	const renderActivity = useCallback(
		({ item }: { item: Activity }) => {
			const menuItems: PopoverMenuItem[] = [
				{
					icon: <ChevronRight color={colors.primary} size={20} />,
					label: "Szczegóły",
					onPress: () => {
						handleCloseMenu();
						router.push(`/(tabs)/(activities)/${item.id}`);
					},
				},
				{
					icon: <Trash2 color={colors.danger} size={20} />,
					label: "Usuń",
					textColor: colors.danger,
					onPress: () => {
						handleCloseMenu();
						setActivityToDelete({ id: item.id, title: item.title });
						setDeleteModalVisible(true);
					},
				},
			];

			return (
				<>
					<TouchableOpacity
						ref={(ref) => {
							if (ref) {
								cardRefs.current.set(item.id, ref);
							} else {
								cardRefs.current.delete(item.id);
							}
						}}
						style={styles.activityCard}
						onPress={() => handleActivityPress(item.id)}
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
							style={styles.moreButton}
							onPress={(e) => {
								e.stopPropagation();
								openMenuId === item.id ? handleCloseMenu() : handleOpenMenu(item.id);
							}}
							activeOpacity={0.8}
						>
							<Text style={styles.moreButtonText}>Więcej</Text>
						</TouchableOpacity>
					</TouchableOpacity>

					<PopoverMenu visible={openMenuId === item.id} onClose={handleCloseMenu} items={menuItems} anchorPosition={menuPosition} />
				</>
			);
		},
		[colors, openMenuId, menuPosition, handleCloseMenu, handleOpenMenu, router]
	);

	return (
		<SafeAreaView style={styles.container}>
			<View style={styles.header}>
				<Text style={styles.title}>Aktywności</Text>
				<Text style={styles.subtitle}>Zarządzaj swoimi aktywnościami</Text>
			</View>
			{loading ? (
				<View style={styles.centered}>
					<ActivityIndicator size="large" color={colors.primary} />
					<Text style={styles.loadingText}>Ładowanie aktywności...</Text>
				</View>
			) : activities.length > 0 ? (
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
				<>
					<TouchableWithoutFeedback onPress={() => setIsMenuOpen(false)}>
						<BlurView intensity={20} style={styles.blurOverlay} tint="dark" />
					</TouchableWithoutFeedback>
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
				</>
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

			<ConfirmationModal
				visible={deleteModalVisible}
				type="danger"
				title="Usuń aktywność"
				message={`Czy na pewno chcesz usunąć aktywność "${
					activityToDelete?.title || ""
				}"? Zostaną usunięte również wszystkie powiązane paragony. Ta operacja jest nieodwracalna.`}
				onConfirm={handleDeleteActivity}
				onCancel={() => {
					setDeleteModalVisible(false);
					setActivityToDelete(null);
				}}
			/>
		</SafeAreaView>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		container: {
			flex: 1,
			backgroundColor: colors.background,
		},
		centered: {
			flex: 1,
			justifyContent: "center",
			alignItems: "center",
		},
		loadingText: {
			marginTop: 12,
			fontSize: 14,
			color: colors.secondary,
		},
		header: {
			paddingHorizontal: 20,
			paddingTop: 20,
			paddingBottom: 16,
			backgroundColor: colors.background,
			borderBottomWidth: 1,
			borderBottomColor: colors.border || colors.secondary + "20",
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
		moreButton: {
			width: "100%",
			paddingVertical: 14,
			borderRadius: 8,
			alignItems: "center",
			justifyContent: "center",
			marginTop: 12,
			backgroundColor: colors.primary,
		},
		moreButtonText: {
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

		blurOverlay: {
			position: "absolute",
			top: 0,
			left: 0,
			right: 0,
			bottom: 0,
			zIndex: 9,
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
