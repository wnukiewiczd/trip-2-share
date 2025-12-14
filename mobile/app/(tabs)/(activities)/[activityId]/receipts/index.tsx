import ShareActivityModal from "@/components/modals/share-activity-modal";
import { useTheme } from "@/theme/theme-provider";
import { getActivity } from "@shared/api/services/activity-service";
import { getMember } from "@shared/api/services/member-service";
import { getReceipts } from "@shared/api/services/receipt-service";
import { Activity } from "@shared/api/types/activities";
import { Member } from "@shared/api/types/members";
import { Receipt } from "@shared/api/types/receipts";
import { WEB_BASE_URL } from "@shared/config";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, ChevronRight, Plus, Receipt as ReceiptIcon, Share2 } from "lucide-react-native";
import React, { useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";

export default function ReceiptList() {
	const router = useRouter();
	const { activityId, logged_as_member } = useLocalSearchParams();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [receipts, setReceipts] = useState<Receipt[]>([]);
	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);

	const [activity, setActivity] = useState<Activity>();
	const [member, setMember] = useState<Member>();

	const [isShareModalVisible, setIsShareModalVisible] = useState(false);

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

	const handleShare = async () => {
		setIsShareModalVisible(true);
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

	const activityShareLink = activityId ? `${WEB_BASE_URL}/${activityId}` : "";

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
					<ArrowLeft color={colors.primary} size={24} />
				</TouchableOpacity>
				<View style={styles.headerTitleContainer}>
					<Text style={styles.headerTitle}>{activity?.title}</Text>
					<Text style={styles.headerSubtitle}>{`${member?.nickname}`}</Text>
				</View>
			</View>

			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
				<TouchableOpacity onPress={handleShare} style={styles.shareButton}>
					<Share2 color={colors.onPrimary} size={24} />
					<Text style={styles.shareButtonText}>Udostępnij</Text>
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

			<ShareActivityModal
				visible={isShareModalVisible}
				onClose={() => setIsShareModalVisible(false)}
				activityTitle={activity?.title || "Aktywność"}
				linkToShare={activityShareLink}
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
			alignItems: "flex-start",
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
		receiptFooter: {
			flexDirection: "row",
			justifyContent: "space-between",
			paddingTop: 12,
			borderTopWidth: 1,
			borderTopColor: colors.border,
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
