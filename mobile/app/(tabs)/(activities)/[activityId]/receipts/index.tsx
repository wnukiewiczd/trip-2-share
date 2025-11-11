import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, ActivityIndicator, RefreshControl } from "react-native";
import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router";
import {ArrowLeft, Plus, Share2, Receipt as ReceiptIcon, ChevronRight, Trash2} from "lucide-react-native";
import { useTheme } from "@/theme/theme-provider";
import {deleteReceipt, getReceipts} from "@shared/api/services/receipt-service";
import { Receipt } from "@shared/api/types/receipts";
import Toast from "react-native-toast-message";
import { getActivity } from "@shared/api/services/activity-service";
import { getMember } from "@shared/api/services/member-service";
import { Activity } from "@shared/api/types/activities";
import { Member } from "@shared/api/types/members";
import DeleteConfirmationModal from "@components/modals/delete-confirmation-modal";

export default function ReceiptList() {
	const router = useRouter();
	const { activityId, logged_as_member } = useLocalSearchParams();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const totalSpent = 20;
	const yourTotalShare = 100;
	const youPaid = 10;
	const balance = youPaid - yourTotalShare;

	const [receipts, setReceipts] = useState<Receipt[]>([]);
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);

	const [activity, setActivity] = useState<Activity>();
	const [member, setMember] = useState<Member>();

    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [receiptToDelete, setReceiptToDelete] = useState<string | null>(null);

	const fetchData = async (isRefreshing = false) => {
		try {
			if (!isRefreshing) setLoading(true);

			const fetchedActivity = await getActivity(String(activityId));
			const fetchedMember = await getMember(String(logged_as_member));
			const fetchedReceipts = await getReceipts(String(activityId));

			setActivity(fetchedActivity);
			setMember(fetchedMember);
			setReceipts(fetchedReceipts);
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

	useFocusEffect(
		React.useCallback(() => {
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

    const handleDeletePress = (receiptId: string, e: any) => {
        e.stopPropagation();
        setReceiptToDelete(receiptId);
        setDeleteModalVisible(true);
    };

    const handleDeleteConfirm = async () => {
        if (!receiptToDelete) return;

        try {
            await deleteReceipt(receiptToDelete);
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

    const handleDeleteCancel = () => {
        setDeleteModalVisible(false);
        setReceiptToDelete(null);
    };

	const handleShare = async () => {
		// TODO do zrobienia udostepnianie
	};

	const getBalanceColor = () => {
		if (balance > 0) return "#10B981";
		if (balance < 0) return "#EF4444";
		return "#6B7280";
	};

	const renderReceipt = ({ item }: { item: Receipt }) => (
		<TouchableOpacity
			style={styles.receiptCard}
			onPress={() =>
				router.push({
					pathname: "/(tabs)/(activities)/[activityId]/receipts/[receiptId]",
					params: {
						activityId: String(activityId),
						receiptId: item.id,
						logged_as_member,
					},
				})
			}
			activeOpacity={0.7}
		>
			<View style={styles.receiptHeader}>
				<View style={styles.receiptIcon}>
					<ReceiptIcon color={colors.primary} size={20} />
				</View>
				<View style={styles.receiptInfo}>
					<Text style={styles.receiptName}>{item.title}</Text>
					<Text style={styles.receiptDate}>{formatDate(item.date)}</Text>
				</View>
                <TouchableOpacity
                    onPress={(e) => handleDeletePress(item.id, e)}
                    style={styles.deleteIcon}
                    activeOpacity={0.7}
                >
                    <Trash2 size={20} color={colors.danger} />
                </TouchableOpacity>
                <ChevronRight color={colors.primary} size={20} />
			</View>

			<View style={styles.receiptFooter}>
				<Text style={styles.receiptLabel}>Suma</Text>
				<Text style={styles.receiptTotal}>{item.total}</Text>
			</View>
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
				<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
					<ArrowLeft color={colors.primary} size={24} />
				</TouchableOpacity>
				<View style={styles.headerTitleContainer}>
					<Text style={styles.headerTitle}>{activity?.title}</Text>
					<Text style={styles.headerSubtitle}>{`${member?.first_name} ${member?.last_name} (${member?.nickname})`}</Text>
				</View>
			</View>

			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
				<View style={styles.summaryCard}>
					<Text style={styles.summaryTitle}>Podsumowanie</Text>

					<View style={styles.summaryGrid}>
						<View style={styles.summaryItem}>
							<Text style={styles.summaryLabel}>Suma wydatków</Text>
							<Text style={styles.summaryValue}>{totalSpent}</Text>
						</View>

						<View style={styles.summaryItem}>
							<Text style={styles.summaryLabel}>Twój udział</Text>
							<Text style={styles.summaryValue}>{yourTotalShare}</Text>
						</View>

						<View style={styles.summaryItem}>
							<Text style={styles.summaryLabel}>Zapłaciłeś</Text>
							<Text style={styles.summaryValue}>{youPaid}</Text>
						</View>

						<View style={styles.summaryItem}>
							<Text style={styles.summaryLabel}>Twoje saldo</Text>
							<Text style={[styles.summaryBalance, { color: getBalanceColor() }]}>
								{balance > 0 && "+"}
								{balance}
							</Text>
						</View>
					</View>
				</View>

				<TouchableOpacity onPress={handleShare} style={styles.shareButton}>
					<Share2 color={colors.onPrimary} size={24} />
					<Text style={styles.shareButtonText}>Udostępnij rozliczenie</Text>
				</TouchableOpacity>

				<View style={styles.receiptsSection}>
					<Text style={styles.sectionTitle}>Paragony ({receipts.length})</Text>
				</View>

				{receipts.length > 0 ? (
					<FlatList
						data={receipts}
						renderItem={renderReceipt}
						keyExtractor={(item) => item.id}
						scrollEnabled={false}
						contentContainerStyle={styles.receiptsList}
						refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
					/>
				) : (
					<View style={styles.emptyState}>
						<Text style={styles.emptyTitle}>Brak paragonów</Text>
						<Text style={styles.emptyText}>Dodaj pierwszy paragon, aby zacząć śledzić wydatki</Text>
					</View>
				)}
			</ScrollView>

			<TouchableOpacity
				style={styles.fab}
				onPress={() =>
					router.push({
						pathname: `/(tabs)/(activities)/[activityId]/receipts/upload`,
						params: {
							activityId: String(activityId),
							logged_as_member,
						},
					})
				}
				activeOpacity={0.8}
			>
				<Plus color={colors.onPrimary} size={24} />
			</TouchableOpacity>

            <DeleteConfirmationModal
                visible={deleteModalVisible}
                title="Usuń paragon"
                message="Czy na pewno chcesz usunąć ten paragon? Ta operacja jest nieodwracalna."
                onConfirm={handleDeleteConfirm}
                onCancel={handleDeleteCancel}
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
		headerTitleContainer: {
			flex: 1,
			alignItems: "center",
		},
		headerTitle: {
			fontSize: 18,
			fontWeight: "600",
			color: colors.primary,
		},
		headerSubtitle: {
			fontSize: 14,
			color: colors.secondary,
			marginTop: 2,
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
		summaryCard: {
			backgroundColor: colors.background,
			borderRadius: 16,
			padding: 20,
			marginBottom: 24,
			borderWidth: 1,
			borderColor: colors.border,
		},
		summaryTitle: {
			fontSize: 18,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 16,
		},
		summaryGrid: {
			flexDirection: "row",
			flexWrap: "wrap",
			gap: 16,
		},
		summaryItem: {
			width: "47%",
		},
		summaryLabel: {
			fontSize: 12,
			color: colors.secondary,
			marginBottom: 4,
		},
		summaryValue: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
		},
		summaryBalance: {
			fontSize: 20,
			fontWeight: "700",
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
			marginBottom: 12,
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
		receiptDetails: {
			marginBottom: 12,
			gap: 4,
		},
		receiptCategory: {
			fontSize: 12,
			color: colors.primary,
			fontWeight: "500",
		},
		receiptPaidBy: {
			fontSize: 12,
			color: colors.secondary,
		},
        deleteIcon: {
            padding: 4,
            marginLeft: 8,
            marginRight: 4,
        },
		receiptFooter: {
			flexDirection: "row",
			justifyContent: "space-between",
			paddingTop: 12,
			borderTopWidth: 1,
			borderTopColor: colors.border,
		},
		receiptLabel: {
			fontSize: 12,
			color: colors.secondary,
			marginBottom: 4,
		},
		receiptTotal: {
			fontSize: 14,
			fontWeight: "600",
			color: colors.text,
		},
		receiptShareContainer: {
			alignItems: "flex-end",
		},
		receiptShare: {
			fontSize: 14,
			fontWeight: "600",
			color: colors.primary,
		},
		emptyState: {
			paddingVertical: 48,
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
		loadingText: {
			marginTop: 12,
			fontSize: 14,
			color: colors.secondary,
		},
		centered: {
			justifyContent: "center",
			alignItems: "center",
		},
	});
