import LoggedMemberIsland from "@/components/common/logged-member-island";
import ConfirmationModal from "@/components/modals/confirmation-modal";
import PopoverMenu, { PopoverMenuItem } from "@/components/ui/popover-menu";
import PaymentsSummaryView from "@/components/views/payments-summary-view";
import { useTheme } from "@/theme/theme-provider";
import { hasCompletedPayments } from "@/utils/helpers/payment-helper-methods";
import { getActivity } from "@shared/api/services/activity-service";
import { getMember } from "@shared/api/services/member-service";
import { getActivityPayments } from "@shared/api/services/payment-service";
import { deleteReceipt, getReceipts } from "@shared/api/services/receipt-service";
import { Activity } from "@shared/api/types/activities";
import { Member } from "@shared/api/types/members";
import { Payment } from "@shared/api/types/payments";
import { Receipt } from "@shared/api/types/receipts";
import { activityMemberStorage } from "@shared/api/utils/member-storage";
import { WEB_BASE_URL } from "@shared/config.native";
import { useFocusEffect, useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { ChevronRight, Plus, Receipt as ReceiptIcon, Share2, Split, Trash2 } from "lucide-react-native";
import React, { useCallback, useLayoutEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";

export default function ReceiptList() {
	const router = useRouter();
	const navigation = useNavigation();
	const { activityId } = useLocalSearchParams();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [receipts, setReceipts] = useState<Receipt[]>([]);
	const [payments, setPayments] = useState<Payment[]>([]);
	const [loading, setLoading] = useState(true);
	const [loadingPayments, setLoadingPayments] = useState(true);
	const [refreshing, setRefreshing] = useState(false);

	const [activity, setActivity] = useState<Activity>();
	const [loggedMember, setLoggedMember] = useState<Member>();

	const [openMenuId, setOpenMenuId] = useState<string | null>(null);
	const [menuPosition, setMenuPosition] = useState<{ x: number; y: number } | undefined>(undefined);
	const [deleteModalVisible, setDeleteModalVisible] = useState(false);
	const [receiptToDelete, setReceiptToDelete] = useState<{ id: string; title: string } | null>(null);

	const hasAnyCompletedPayments = hasCompletedPayments(payments);

	const cardRefs = useRef<Map<string, View>>(new Map());
	useLayoutEffect(() => {
		navigation.setOptions({
			headerTitle: "Przegląd",
		});
	}, [navigation, colors]);

	const fetchData = async (isRefreshing = false) => {
		try {
			if (!isRefreshing) {
				setLoading(true);
				setLoadingPayments(true);
			}

			const fetchedActivity = await getActivity(String(activityId));
			const rememberedSelectedMemberIdForThatActivity = await activityMemberStorage.getActivityMember(String(activityId));
			const fetchedMember = await getMember(String(rememberedSelectedMemberIdForThatActivity));
			const fetchedReceipts = await getReceipts(String(activityId));
			fetchedReceipts.sort((a, b) => {
				if (a.is_divided !== b.is_divided) {
					return a.is_divided ? 1 : -1;
				}
				return new Date(b.date).getTime() - new Date(a.date).getTime();
			});
			const fetchedPayments = await getActivityPayments(String(activityId));

			setActivity(fetchedActivity);
			setLoggedMember(fetchedMember);
			setReceipts(fetchedReceipts);
			setPayments(fetchedPayments);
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
			setLoadingPayments(false);
		}
	};

	useFocusEffect(
		useCallback(() => {
			fetchData();
		}, [])
	);

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("pl-PL", {
			day: "numeric",
			month: "short",
		});
	};

	const onRefresh = () => {
		setRefreshing(true);
		fetchData(true);
	};

	const refetchPayments = async () => {
		try {
			setLoadingPayments(true);
			const fetchedPayments = await getActivityPayments(String(activityId));
			setPayments(fetchedPayments);
		} catch (error) {
			console.error("Error refetching payments:", error);
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się odświeżyć płatności",
			});
		} finally {
			setLoadingPayments(false);
		}
	};

	const handleShare = async () => {
		const shareLink = `${WEB_BASE_URL}/${activityId}`;
		try {
			await Share.share({
				message: `Sprawdź aktywność: ${activity?.title || "Trip2Share"}\n${shareLink}`,
			});
		} catch (error) {
			console.error("Error sharing:", error);
		}
	};

	const handleOpenMenu = useCallback((receiptId: string) => {
		const cardRef = cardRefs.current.get(receiptId);
		if (!cardRef) {
			setOpenMenuId(receiptId);
			return;
		}

		cardRef.measure((x, y, width, height, pageX, pageY) => {
			setMenuPosition({
				x: pageX + width / 2,
				y: pageY + height / 2,
			});
			setOpenMenuId(receiptId);
		});
	}, []);

	const handleCloseMenu = useCallback(() => {
		setOpenMenuId(null);
		setMenuPosition(undefined);
	}, []);

	const handleDeleteReceipt = async () => {
		if (!receiptToDelete) return;

		try {
			await deleteReceipt(String(receiptToDelete.id));
			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Paragon został usunięty",
			});
			setDeleteModalVisible(false);
			setReceiptToDelete(null);
			fetchData();
		} catch (error) {
			console.error("Error deleting receipt:", error);
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się usunąć paragonu",
			});
		}
	};

	const renderReceipt = useCallback(
		({ item }: { item: Receipt }) => {
			const menuItems: PopoverMenuItem[] = [
				{
					icon: <Split color={hasAnyCompletedPayments ? colors.secondary : colors.primary} size={20} />,
					label: "Podział kosztów",
					textColor: hasAnyCompletedPayments ? colors.secondary : undefined,
					onPress: () => {
						if (hasAnyCompletedPayments) {
							Toast.show({
								type: "error",
								text1: "Działanie zablokowane",
								text2: "Dla tej aktywności istnieją zapłacone przelewy",
							});
							return;
						}
						handleCloseMenu();
						router.push({
							pathname: "/(tabs)/(activities)/[activityId]/receipts/[receiptId]/split",
							params: {
								activityId: String(activityId),
								receiptId: item.id,
							},
						});
					},
				},
				{
					icon: <Trash2 color={colors.danger} size={20} />,
					label: "Usuń",
					textColor: colors.danger,
					onPress: () => {
						handleCloseMenu();
						setReceiptToDelete({ id: item.id, title: item.title });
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
						style={styles.receiptCard}
						onPress={() =>
							router.push({
								pathname: "/(tabs)/(activities)/[activityId]/receipts/[receiptId]",
								params: {
									activityId: String(activityId),
									receiptId: item.id,
								},
							})
						}
						activeOpacity={0.7}
					>
						<View style={styles.receiptHeader}>
							<View style={styles.receiptIcon}>
								<ReceiptIcon color={colors.onPrimary} size={20} />
							</View>
							<View style={styles.receiptInfo}>
								<Text style={styles.receiptName}>{item.title}</Text>
								<Text style={styles.receiptDate}>{formatDate(item.date)}</Text>
							</View>
							<ChevronRight color={colors.primary} size={20} />
						</View>

						<View style={styles.receiptFooter}>
							<Text style={styles.receiptStatus}>Status podziału</Text>
							<Text style={[styles.receiptDivided, { color: item.is_divided ? colors.primary : colors.danger }]}>
								{item.is_divided ? "Podzielony" : "Niepodzielony"}
							</Text>
						</View>

						<View style={styles.divider} />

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
		[colors, openMenuId, menuPosition, handleCloseMenu, handleOpenMenu, router, activityId]
	);

	return (
		<View style={styles.container}>
			<ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
				<TouchableOpacity onPress={handleShare} style={styles.shareButton}>
					<Share2 color={colors.onPrimary} size={24} />
					<Text style={styles.shareButtonText}>Udostępnij aktywność</Text>
				</TouchableOpacity>

				<PaymentsSummaryView
					payments={payments}
					members={activity?.members}
					loggedMemberId={loggedMember?.id}
					isLoading={loadingPayments}
					onPaymentUpdate={() => refetchPayments()}
				/>

				<View style={styles.receiptsContainer}>
					<View style={[styles.receiptsHeader, { backgroundColor: colors.primary + "60" }]}>
						<ReceiptIcon color={colors.primary} size={20} />
						<Text style={[styles.receiptsHeaderText, { color: colors.primary }]}>
							PARAGONY {receipts.length && !loading ? `(${receipts.length})` : ""}
						</Text>
					</View>

					{loading ? (
						<View style={styles.centered}>
							<ActivityIndicator size="large" color={colors.primary} />
							<Text style={styles.loadingText}>Ładowanie paragonów...</Text>
						</View>
					) : receipts.length > 0 ? (
						<View style={styles.receiptsContent}>
							<FlatList
								data={receipts}
								renderItem={renderReceipt}
								keyExtractor={(item) => item.id}
								scrollEnabled={false}
								contentContainerStyle={styles.receiptsList}
								refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
							/>
						</View>
					) : (
						<View style={styles.emptyState}>
							<Text style={styles.emptyTitle}>Brak paragonów</Text>
							<Text style={styles.emptyText}>Dodaj pierwszy paragon, aby zacząć śledzić wydatki</Text>
						</View>
					)}
				</View>
			</ScrollView>

			<TouchableOpacity
				style={[styles.fab, hasAnyCompletedPayments && styles.fabDisabled]}
				onPress={() => {
					if (hasAnyCompletedPayments) {
						Toast.show({
							type: "error",
							text1: "Działanie zablokowane",
							text2: "Dla tej aktywności istnieją zapłacone przelewy",
						});
						return;
					}
					router.push({
						pathname: `/(tabs)/(activities)/[activityId]/receipts/upload`,
						params: {
							activityId: String(activityId),
						},
					});
				}}
				activeOpacity={0.8}
			>
				<Plus color={hasAnyCompletedPayments ? colors.textSecondary : colors.onPrimary} size={24} />
			</TouchableOpacity>

			<ConfirmationModal
				visible={deleteModalVisible}
				onConfirm={handleDeleteReceipt}
				onCancel={() => {
					setDeleteModalVisible(false);
					setReceiptToDelete(null);
				}}
				type="danger"
				title="Usuń paragon"
				message={`Czy na pewno chcesz usunąć paragon "${receiptToDelete?.title}"? Tej operacji nie można cofnąć.`}
				confirmText="Usuń"
				cancelText="Anuluj"
			/>

			<LoggedMemberIsland loggedMember={loggedMember} />
		</View>
	);
}
const makeStyles = (colors: any) =>
	StyleSheet.create({
		container: {
			flex: 1,
			backgroundColor: colors.background,
		},
		shareButton: {
			width: "100%",
			paddingVertical: 14,
			borderRadius: 8,
			alignItems: "center",
			flexDirection: "row",
			justifyContent: "center",
			marginTop: 10,
			marginBottom: 20,
			backgroundColor: colors.primary,
		},
		shareButtonText: {
			color: colors.onPrimary,
			marginLeft: 10,
			fontSize: 16,
			fontWeight: "600",
		},
		content: {
			flex: 1,
			padding: 16,
		},
		receiptsContainer: {
			backgroundColor: colors.background,
			borderRadius: 16,
			borderWidth: 1,
			borderColor: colors.border,
			overflow: "hidden",
			marginBottom: 16,
		},
		receiptsHeader: {
			flexDirection: "row",
			alignItems: "center",
			gap: 8,
			padding: 16,
		},
		receiptsHeaderText: {
			fontSize: 12,
			fontWeight: "600",
			letterSpacing: 1,
		},
		receiptsContent: {
			padding: 16,
		},
		receiptsSection: {
			marginBottom: 16,
		},
		sectionTitle: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
		},
		receiptsList: {
			gap: 12,
		},
		receiptCard: {
			backgroundColor: colors.background,
			borderRadius: 16,
			padding: 16,
			borderWidth: 1,
			borderColor: colors.border,
		},
		receiptHeader: {
			flexDirection: "row",
			alignItems: "center",
			marginBottom: 12,
		},
		receiptIcon: {
			width: 40,
			height: 40,
			borderRadius: 20,
			backgroundColor: colors.primary,
			justifyContent: "center",
			alignItems: "center",
			marginRight: 12,
		},
		receiptInfo: {
			flex: 1,
		},
		receiptName: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 2,
		},
		receiptDate: {
			fontSize: 12,
			color: colors.secondary,
		},
		receiptFooter: {
			flexDirection: "row",
			justifyContent: "space-between",
			paddingTop: 12,
		},
		receiptStatus: {
			fontSize: 12,
			color: colors.secondary,
			marginBottom: 4,
		},
		receiptDivided: {
			fontSize: 14,
			fontWeight: "600",
			color: colors.text,
		},
		emptyState: {
			paddingVertical: 48,
			paddingHorizontal: 16,
			alignItems: "center",
		},
		emptyTitle: {
			fontSize: 18,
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
		fabDisabled: {
			opacity: 0.5,
			backgroundColor: colors.secondary,
		},
		loadingText: {
			marginTop: 12,
			fontSize: 14,
			color: colors.secondary,
		},
		centered: {
			justifyContent: "center",
			alignItems: "center",
			padding: 24,
		},
		divider: {
			height: 1,
			backgroundColor: colors.border,
			marginTop: 12,
			marginBottom: 12,
		},
		moreButton: {
			width: "100%",
			paddingVertical: 14,
			borderRadius: 8,
			alignItems: "center",
			justifyContent: "center",
			backgroundColor: colors.primary,
		},
		moreButtonText: {
			color: colors.onPrimary,
			fontSize: 16,
			fontWeight: "600",
		},
	});
