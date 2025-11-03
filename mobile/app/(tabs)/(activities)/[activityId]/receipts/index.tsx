import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, Share, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Plus, Share2, Receipt as ReceiptIcon, Calendar, DollarSign, ChevronRight } from "lucide-react-native";
import { useTheme } from "@/theme/theme-provider";

interface ReceiptItem {
	id: string;
	name: string;
	date: string;
	totalAmount: number;
	yourShare: number;
	paidBy: string;
	category: string;
}

export default function ReceiptList() {
	const router = useRouter();
	const { id } = useLocalSearchParams();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [eventName] = useState("Wyjazd na narty");
	const [participantName] = useState("Jan Kowalski");
	const [receipts] = useState<ReceiptItem[]>([
		{
			id: "1",
			name: "Biedronka - zakupy",
			date: "2025-02-15",
			totalAmount: 234.5,
			yourShare: 117.25,
			paidBy: "Jan Kowalski",
			category: "Żywność",
		},
		{
			id: "2",
			name: "Orlen - paliwo",
			date: "2025-02-15",
			totalAmount: 320.0,
			yourShare: 64.0,
			paidBy: "Anna Nowak",
			category: "Transport",
		},
		{
			id: "3",
			name: "Karnet narciarski",
			date: "2025-02-16",
			totalAmount: 450.0,
			yourShare: 90.0,
			paidBy: "Piotr Wiśniewski",
			category: "Rozrywka",
		},
		{
			id: "4",
			name: "Restauracja - obiad",
			date: "2025-02-16",
			totalAmount: 385.0,
			yourShare: 77.0,
			paidBy: "Jan Kowalski",
			category: "Jedzenie na mieście",
		},
		{
			id: "5",
			name: "Apteka",
			date: "2025-02-17",
			totalAmount: 45.5,
			yourShare: 9.1,
			paidBy: "Maria Dąbrowska",
			category: "Zdrowie",
		},
	]);

	const totalSpent = receipts.reduce((sum, receipt) => sum + receipt.totalAmount, 0);
	const yourTotalShare = receipts.reduce((sum, receipt) => sum + receipt.yourShare, 0);
	const youPaid = receipts.filter((receipt) => receipt.paidBy === participantName).reduce((sum, receipt) => sum + receipt.totalAmount, 0);
	const balance = youPaid - yourTotalShare;

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("pl-PL", {
			day: "numeric",
			month: "short",
		});
	};

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("pl-PL", {
			style: "currency",
			currency: "PLN",
		}).format(amount);
	};

	const handleShare = async () => {
		try {
			await Share.share({
				message: `Rozliczenie: ${eventName}\nSuma: ${formatCurrency(totalSpent)}`,
				title: "Udostępnij rozliczenie",
			});
		} catch (error) {
			Alert.alert("Błąd", "Nie udało się udostępnić");
		}
	};

	const getBalanceColor = () => {
		if (balance > 0) return "#10B981";
		if (balance < 0) return "#EF4444";
		return "#6B7280";
	};

	const renderReceipt = ({ item }: { item: ReceiptItem }) => (
		<TouchableOpacity
			style={styles.receiptCard}
			onPress={() => router.push(`/(tabs)/(activities)/${id}/receipts/${item.id}`)}
			activeOpacity={0.7}
		>
			<View style={styles.receiptHeader}>
				<View style={styles.receiptIcon}>
					<ReceiptIcon color={colors.primary} size={20} />
				</View>
				<View style={styles.receiptInfo}>
					<Text style={styles.receiptName}>{item.name}</Text>
					<Text style={styles.receiptDate}>{formatDate(item.date)}</Text>
				</View>
				<ChevronRight color={colors.primary} size={20} />
			</View>

			<View style={styles.receiptDetails}>
				<Text style={styles.receiptCategory}>{item.category}</Text>
				<Text style={styles.receiptPaidBy}>Zapłacił: {item.paidBy}</Text>
			</View>

			<View style={styles.receiptFooter}>
				<View>
					<Text style={styles.receiptLabel}>Suma</Text>
					<Text style={styles.receiptTotal}>{formatCurrency(item.totalAmount)}</Text>
				</View>
				<View style={styles.receiptShareContainer}>
					<Text style={styles.receiptLabel}>Twój udział</Text>
					<Text style={styles.receiptShare}>{formatCurrency(item.yourShare)}</Text>
				</View>
			</View>
		</TouchableOpacity>
	);

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
					<ArrowLeft color={colors.primary} size={24} />
				</TouchableOpacity>
				<View style={styles.headerTitleContainer}>
					<Text style={styles.headerTitle}>{eventName}</Text>
					<Text style={styles.headerSubtitle}>{participantName}</Text>
				</View>
			</View>

			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
				<View style={styles.summaryCard}>
					<Text style={styles.summaryTitle}>Podsumowanie</Text>

					<View style={styles.summaryGrid}>
						<View style={styles.summaryItem}>
							<Text style={styles.summaryLabel}>Suma wydatków</Text>
							<Text style={styles.summaryValue}>{formatCurrency(totalSpent)}</Text>
						</View>

						<View style={styles.summaryItem}>
							<Text style={styles.summaryLabel}>Twój udział</Text>
							<Text style={styles.summaryValue}>{formatCurrency(yourTotalShare)}</Text>
						</View>

						<View style={styles.summaryItem}>
							<Text style={styles.summaryLabel}>Zapłaciłeś</Text>
							<Text style={styles.summaryValue}>{formatCurrency(youPaid)}</Text>
						</View>

						<View style={styles.summaryItem}>
							<Text style={styles.summaryLabel}>Twoje saldo</Text>
							<Text style={[styles.summaryBalance, { color: getBalanceColor() }]}>
								{balance > 0 && "+"}
								{formatCurrency(balance)}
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
					/>
				) : (
					<View style={styles.emptyState}>
						<Text style={styles.emptyTitle}>Brak paragonów</Text>
						<Text style={styles.emptyText}>Dodaj pierwszy paragon, aby zacząć śledzić wydatki</Text>
					</View>
				)}
			</ScrollView>

			<TouchableOpacity style={styles.fab} onPress={() => router.push(`/(tabs)/(activities)/${id}/receipts/upload`)} activeOpacity={0.8}>
				<Plus color={colors.onPrimary} size={24} />
			</TouchableOpacity>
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
            width: '100%',
            paddingVertical: 14,
            borderRadius: 8,
            alignItems: 'center',
            flexDirection: 'row',
            justifyContent: 'center',
            marginTop: 10,
            marginBottom: 20,
            backgroundColor: colors.primary,
		},
        shareButtonText: {
            color: colors.onPrimary,
            marginLeft: 10,
            fontSize: 16,
            fontWeight: '600',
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
	});
