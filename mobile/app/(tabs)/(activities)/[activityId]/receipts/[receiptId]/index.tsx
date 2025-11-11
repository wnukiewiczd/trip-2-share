import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import {ArrowLeft, Calendar, User, Edit, Share2, Receipt as ReceiptIcon, Split, Trash2} from "lucide-react-native";
import { Picker } from "@react-native-picker/picker";
import { useTheme } from "@/theme/theme-provider";
import { ThemePallete } from "@/theme/types";
import {deleteReceipt} from "@shared/api/services/receipt-service";
import Toast from "react-native-toast-message";
import DeleteConfirmationModal from "@components/modals/delete-confirmation-modal";

interface Product {
	id: string;
	name: string;
	quantity: number;
	price: number;
	totalPrice: number;
}

export default function ReceiptDetails() {
	const router = useRouter();
	const { activityId, receiptId } = useLocalSearchParams();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [receiptData, setReceiptData] = useState({
		id: receiptId as string,
		name: "Biedronka - zakupy",
		date: "2025-02-15",
		paidBy: "Jan Kowalski",
		store: "Biedronka",
		category: "Żywność",
	});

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
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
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

    const handleDeleteReceipt = async () => {
        try {
            await deleteReceipt(receiptData.id);
            Toast.show({
                type: "success",
                text1: "Sukces",
                text2: "Paragon został usunięty",
            });
            setDeleteModalVisible(false);
            router.back();
        } catch (error) {
            console.error("Error deleting receipt:", error);
            Toast.show({
                type: "error",
                text1: "Błąd",
                text2: "Nie udało się usunąć paragonu",
            });
        }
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
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft color={colors.primary} size={24} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Szczegóły paragonu</Text>
                <View style={styles.headerButtonsContainer}>
                    <TouchableOpacity onPress={() => setDeleteModalVisible(true)} style={styles.headerDeleteButton}>
                        <Text style={styles.headerDeleteButtonText}>Usuń</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleEdit} style={styles.editButton}>
                        <Text style={styles.editButtonText}>Edytuj</Text>
                    </TouchableOpacity>
                </View>
            </View>

			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
				<View style={styles.card}>
					<View style={styles.receiptHeader}>
						<View style={styles.receiptIconContainer}>
							<ReceiptIcon color="#10B981" size={32} />
						</View>
						<View style={styles.receiptTitleContainer}>
							<Text style={styles.receiptName}>{receiptData.name}</Text>
							<Text style={styles.receiptStore}>{receiptData.store}</Text>
						</View>
					</View>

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
				</View>

				<TouchableOpacity style={styles.splitButton} onPress={handleSplitCosts} activeOpacity={0.7}>
					<Split color="#FFFFFF" size={18} />
					<Text style={styles.splitButtonText}>Podziel koszty</Text>
				</TouchableOpacity>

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

					<View style={styles.totalContainer}>
						<Text style={styles.totalLabel}>Suma</Text>
						<Text style={styles.totalAmount}>{formatCurrency(totalAmount)}</Text>
					</View>
				</View>
			</ScrollView>

            <DeleteConfirmationModal
                visible={deleteModalVisible}
                title="Usuń paragon"
                message="Czy na pewno chcesz usunąć ten paragon? Wszystkie przypisane produkty i podziały również zostaną usunięte. Ta operacja jest nieodwracalna."
                onConfirm={handleDeleteReceipt}
                onCancel={() => setDeleteModalVisible(false)}
            />
		</View>
	);
}

const makeStyles = (colors: ThemePallete) =>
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
        headerButtonsContainer: {
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
        },
        headerDeleteButton: {
            backgroundColor: colors.danger,
            padding: 8,
            borderRadius: 8,
        },
        headerDeleteButtonText: {
            fontSize: 16,
            fontWeight: "600",
            color: colors.onPrimary,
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
            borderRadius: 16,
            padding: 20,
            marginBottom: 16,
            borderWidth: 1,
            borderColor: colors.border,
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
            backgroundColor: colors.success + "20",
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
            color: colors.text,
            marginBottom: 4,
        },
        receiptStore: {
            fontSize: 14,
            color: colors.textSecondary,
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
            color: colors.textSecondary,
        },
        detailValue: {
            fontSize: 16,
            color: colors.text,
        },
        pickerButton: {
            height: 44,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 8,
            paddingHorizontal: 12,
            justifyContent: "center",
            backgroundColor: colors.background,
        },
        pickerButtonText: {
            fontSize: 16,
            color: colors.text,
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
            backgroundColor: colors.primary,
            borderRadius: 8,
            marginBottom: 16,
        },
        splitButtonText: {
            fontSize: 16,
            fontWeight: "600",
            color: colors.onPrimary,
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
            color: colors.text,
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
            color: colors.text,
            marginBottom: 4,
        },
        productQuantity: {
            fontSize: 14,
            color: colors.textSecondary,
        },
        productTotal: {
            fontSize: 16,
            fontWeight: "600",
            color: colors.text,
        },
        productSeparator: {
            height: 1,
            backgroundColor: colors.border,
        },
        totalContainer: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingTop: 16,
            marginTop: 16,
            borderTopWidth: 2,
            borderTopColor: colors.border,
        },
        totalLabel: {
            fontSize: 18,
            fontWeight: "600",
            color: colors.text,
        },
        totalAmount: {
            fontSize: 24,
            fontWeight: "700",
            color: colors.primary,
        },
    });
