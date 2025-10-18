import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Calendar, User, Edit, Share2, Receipt as ReceiptIcon } from "lucide-react-native";
import { Picker } from "@react-native-picker/picker";

interface Product {
	id: string;
	name: string;
	quantity: number;
	price: number;
	totalPrice: number;
}

export default function ReceiptDetails() {
	const router = useRouter();
	const { id: activityId, id: receiptId } = useLocalSearchParams();

	// Mock data
	const [receiptData, setReceiptData] = useState({
		id: receiptId as string,
		name: "Biedronka - zakupy",
		date: "2025-02-15",
		paidBy: "Jan Kowalski",
		store: "Biedronka",
		category: "Żywność",
	});

	// Mock users list
	const users = [
		{ id: "1", name: "Jan Kowalski" },
		{ id: "2", name: "Anna Nowak" },
		{ id: "3", name: "Piotr Wiśniewski" },
		{ id: "4", name: "Maria Kowalczyk" },
	];

	const [products] = useState<Product[]>([
		{
			id: "1",
			name: "Mleko 2%",
			quantity: 2,
			price: 3.49,
			totalPrice: 6.98,
		},
		{
			id: "2",
			name: "Chleb pszenny",
			quantity: 1,
			price: 4.5,
			totalPrice: 4.5,
		},
		{
			id: "3",
			name: "Masło extra",
			quantity: 1,
			price: 8.99,
			totalPrice: 8.99,
		},
		{
			id: "4",
			name: "Ser żółty",
			quantity: 1,
			price: 12.5,
			totalPrice: 12.5,
		},
		{
			id: "5",
			name: "Pomidory",
			quantity: 1,
			price: 5.99,
			totalPrice: 5.99,
		},
		{
			id: "6",
			name: "Ogórki",
			quantity: 2,
			price: 3.99,
			totalPrice: 7.98,
		},
		{
			id: "7",
			name: "Jabłka",
			quantity: 1,
			price: 6.5,
			totalPrice: 6.5,
		},
		{
			id: "8",
			name: "Sok pomarańczowy",
			quantity: 3,
			price: 5.99,
			totalPrice: 17.97,
		},
	]);

	const [showPicker, setShowPicker] = useState(false);

	const totalAmount = products.reduce((sum, product) => sum + product.totalPrice, 0);

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("pl-PL", {
			day: "numeric",
			month: "long",
			year: "numeric",
		});
	};

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("pl-PL", {
			style: "currency",
			currency: "PLN",
		}).format(amount);
	};

	const handleSplitCosts = () => {
		router.push(`/(tabs)/(activities)/${activityId}/receipts/${receiptId}/split`);
	};

	const handleEdit = () => {
		router.push(`/(tabs)/(activities)/${activityId}/receipts/${receiptId}/edit`);
	};

	const renderProduct = ({ item }: { item: Product }) => (
		<View style={styles.productItem}>
			<View style={styles.productInfo}>
				<Text style={styles.productName}>{item.name}</Text>
				<Text style={styles.productQuantity}>
					{item.quantity} × {formatCurrency(item.price)}
				</Text>
			</View>
			<Text style={styles.productTotal}>{formatCurrency(item.totalPrice)}</Text>
		</View>
	);

	return (
		<View style={styles.container}>
			{/* Header */}
			<View style={styles.header}>
				<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
					<ArrowLeft color="#111827" size={24} />
				</TouchableOpacity>
				<Text style={styles.headerTitle}>Szczegóły paragonu</Text>
				<View style={{ width: 24 }} />
				<TouchableOpacity onPress={handleEdit} style={styles.editButton}>
					<Edit color="#10B981" size={18} />
					<Text style={styles.editButtonText}>Edytuj</Text>
				</TouchableOpacity>
			</View>

			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
				{/* Receipt Info Card */}
				<View style={styles.card}>
					{/* Receipt Icon & Name */}
					<View style={styles.receiptHeader}>
						<View style={styles.receiptIconContainer}>
							<ReceiptIcon color="#10B981" size={32} />
						</View>
						<View style={styles.receiptTitleContainer}>
							<Text style={styles.receiptName}>{receiptData.name}</Text>
							<Text style={styles.receiptStore}>{receiptData.store}</Text>
						</View>
					</View>

					{/* Receipt Details */}
					<View style={styles.detailsGrid}>
						<View style={styles.detailItem}>
							<View style={styles.detailLabel}>
								<Calendar color="#6B7280" size={16} />
								<Text style={styles.detailLabelText}>Data zakupu</Text>
							</View>
							<Text style={styles.detailValue}>{formatDate(receiptData.date)}</Text>
						</View>

						<View style={styles.detailItem}>
							<View style={styles.detailLabel}>
								<User color="#6B7280" size={16} />
								<Text style={styles.detailLabelText}>Zapłacił</Text>
							</View>

							<TouchableOpacity style={styles.pickerButton} onPress={() => setShowPicker(!showPicker)}>
								<Text style={styles.pickerButtonText}>{receiptData.paidBy}</Text>
							</TouchableOpacity>

							{showPicker && (
								<Picker
									selectedValue={receiptData.paidBy}
									onValueChange={(value: string) => {
										setReceiptData({ ...receiptData, paidBy: value });
										setShowPicker(false);
									}}
									style={styles.picker}
								>
									{users.map((user) => (
										<Picker.Item key={user.id} label={user.name} value={user.name} />
									))}
								</Picker>
							)}
						</View>
					</View>

					{/* Split Costs Button */}
					<TouchableOpacity style={styles.splitButton} onPress={handleSplitCosts} activeOpacity={0.7}>
						<Share2 color="#FFFFFF" size={18} />
						<Text style={styles.splitButtonText}>Podziel koszty</Text>
					</TouchableOpacity>
				</View>

				{/* Products List */}
				<View style={styles.card}>
					<View style={styles.productsHeader}>
						<Text style={styles.productsTitle}>Produkty ({products.length})</Text>
					</View>

					<FlatList
						data={products}
						renderItem={renderProduct}
						keyExtractor={(item) => item.id}
						scrollEnabled={false}
						ItemSeparatorComponent={() => <View style={styles.productSeparator} />}
					/>

					{/* Total */}
					<View style={styles.totalContainer}>
						<Text style={styles.totalLabel}>Suma</Text>
						<Text style={styles.totalAmount}>{formatCurrency(totalAmount)}</Text>
					</View>
				</View>
			</ScrollView>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#F9FAFB",
	},
	header: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 16,
		paddingTop: 60,
		paddingBottom: 16,
		backgroundColor: "#FFFFFF",
		borderBottomWidth: 1,
		borderBottomColor: "#E5E7EB",
	},
	backButton: {
		padding: 4,
	},
	headerTitle: {
		fontSize: 18,
		fontWeight: "600",
		color: "#111827",
	},
	content: {
		flex: 1,
		padding: 16,
	},
	card: {
		backgroundColor: "#FFFFFF",
		borderRadius: 16,
		padding: 20,
		marginBottom: 16,
		borderWidth: 1,
		borderColor: "#E5E7EB",
	},
	receiptHeader: {
		flexDirection: "row",
		alignItems: "center",
		marginBottom: 24,
	},
	receiptIconContainer: {
		width: 64,
		height: 64,
		borderRadius: 32,
		backgroundColor: "#D1FAE5",
		justifyContent: "center",
		alignItems: "center",
		marginRight: 16,
	},
	receiptTitleContainer: {
		flex: 1,
	},
	receiptName: {
		fontSize: 20,
		fontWeight: "600",
		color: "#111827",
		marginBottom: 4,
	},
	receiptStore: {
		fontSize: 14,
		color: "#6B7280",
	},
	detailsGrid: {
		gap: 16,
		marginBottom: 20,
	},
	detailItem: {
		gap: 8,
	},
	detailLabel: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
	},
	detailLabelText: {
		fontSize: 12,
		fontWeight: "500",
		color: "#6B7280",
	},
	detailValue: {
		fontSize: 16,
		color: "#111827",
	},
	pickerButton: {
		height: 44,
		borderWidth: 1,
		borderColor: "#D1D5DB",
		borderRadius: 8,
		paddingHorizontal: 12,
		justifyContent: "center",
		backgroundColor: "#F9FAFB",
	},
	pickerButtonText: {
		fontSize: 16,
		color: "#111827",
	},
	picker: {
		height: 150,
	},
	splitButton: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 8,
		height: 48,
		backgroundColor: "#10B981",
		borderRadius: 8,
	},
	splitButtonText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#FFFFFF",
	},
	productsHeader: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: 16,
	},
	productsTitle: {
		fontSize: 18,
		fontWeight: "600",
		color: "#111827",
	},
	editButton: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
	},
	editButtonText: {
		fontSize: 14,
		fontWeight: "600",
		color: "#10B981",
	},
	productItem: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		paddingVertical: 12,
	},
	productInfo: {
		flex: 1,
	},
	productName: {
		fontSize: 16,
		color: "#111827",
		marginBottom: 4,
	},
	productQuantity: {
		fontSize: 14,
		color: "#6B7280",
	},
	productTotal: {
		fontSize: 16,
		fontWeight: "600",
		color: "#111827",
	},
	productSeparator: {
		height: 1,
		backgroundColor: "#E5E7EB",
	},
	totalContainer: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		paddingTop: 16,
		marginTop: 16,
		borderTopWidth: 2,
		borderTopColor: "#E5E7EB",
	},
	totalLabel: {
		fontSize: 18,
		fontWeight: "600",
		color: "#111827",
	},
	totalAmount: {
		fontSize: 24,
		fontWeight: "700",
		color: "#10B981",
	},
});
