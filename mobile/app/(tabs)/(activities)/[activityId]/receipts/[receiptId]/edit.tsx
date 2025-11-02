import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Platform, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Calendar as CalendarIcon, Plus, Trash2 } from "lucide-react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { useTheme } from "@/theme/theme-provider";
import { ThemePallete } from "@/theme/types";

interface Product {
	id: string;
	name: string;
	quantity: number;
	price: number;
	totalPrice: number;
}

export default function EditReceipt() {
	const router = useRouter();
	const { id: activityId, id: receiptId } = useLocalSearchParams();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [receiptName, setReceiptName] = useState("Biedronka - zakupy");
	const [date, setDate] = useState(new Date("2025-02-15"));
	const [showDatePicker, setShowDatePicker] = useState(false);
	const [paidBy, setPaidBy] = useState("Jan Kowalski");
	const [category, setCategory] = useState("Żywność");
	const [showPaidByPicker, setShowPaidByPicker] = useState(false);

	const users = ["Jan Kowalski", "Anna Nowak", "Piotr Wiśniewski", "Maria Kowalczyk"];

	const [products, setProducts] = useState<Product[]>([
		{ id: "1", name: "Mleko 2%", quantity: 2, price: 3.49, totalPrice: 6.98 },
		{ id: "2", name: "Chleb pszenny", quantity: 1, price: 4.5, totalPrice: 4.5 },
		{ id: "3", name: "Masło extra", quantity: 1, price: 8.99, totalPrice: 8.99 },
		{ id: "4", name: "Ser żółty", quantity: 1, price: 12.5, totalPrice: 12.5 },
		{ id: "5", name: "Pomidory", quantity: 1, price: 5.99, totalPrice: 5.99 },
		{ id: "6", name: "Ogórki", quantity: 2, price: 3.99, totalPrice: 7.98 },
		{ id: "7", name: "Jabłka", quantity: 1, price: 6.5, totalPrice: 6.5 },
		{ id: "8", name: "Sok pomarańczowy", quantity: 3, price: 5.99, totalPrice: 17.97 },
	]);

	const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
	const [newProductName, setNewProductName] = useState("");
	const [newProductQuantity, setNewProductQuantity] = useState("1");
	const [newProductPrice, setNewProductPrice] = useState("0");

	const updateProduct = (id: string, field: keyof Product, value: string | number) => {
		setProducts(
			products.map((product) => {
				if (product.id === id) {
					const updatedProduct = { ...product, [field]: value };

					if (field === "quantity" || field === "price") {
						const quantity = field === "quantity" ? (value as number) : updatedProduct.quantity;
						const price = field === "price" ? (value as number) : updatedProduct.price;
						updatedProduct.totalPrice = quantity * price;
					}

					return updatedProduct;
				}
				return product;
			})
		);
	};

	const addProduct = () => {
		if (!newProductName.trim()) {
			Alert.alert("Błąd", "Podaj nazwę produktu");
			return;
		}

		const quantity = parseFloat(newProductQuantity) || 0;
		const price = parseFloat(newProductPrice) || 0;

		const newProduct: Product = {
			id: Date.now().toString(),
			name: newProductName.trim(),
			quantity,
			price,
			totalPrice: quantity * price,
		};

		setProducts([...products, newProduct]);
		setIsAddProductModalOpen(false);
		setNewProductName("");
		setNewProductQuantity("1");
		setNewProductPrice("0");
	};

	const removeProduct = (id: string) => {
		Alert.alert("Usuń produkt", "Czy na pewno chcesz usunąć ten produkt?", [
			{ text: "Anuluj", style: "cancel" },
			{
				text: "Usuń",
				style: "destructive",
				onPress: () => {
					setProducts(products.filter((product) => product.id !== id));
				},
			},
		]);
	};

	const totalAmount = products.reduce((sum, product) => sum + product.totalPrice, 0);

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("pl-PL", {
			style: "currency",
			currency: "PLN",
		}).format(amount);
	};

	const handleSave = () => {
		Alert.alert("Sukces", "Paragon został zapisany", [{ text: "OK", onPress: () => router.back() }]);
	};

	const onDateChange = (event: any, selectedDate?: Date) => {
		setShowDatePicker(Platform.OS === "ios");
		if (selectedDate) {
			setDate(selectedDate);
		}
	};

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
					<ArrowLeft color={colors.primary} size={24} />
				</TouchableOpacity>
				<Text style={styles.headerTitle}>Edytuj paragon</Text>
                <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                    <Text style={styles.saveButtonText}>Zapisz</Text>
                </TouchableOpacity>
			</View>

			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
				<View style={styles.card}>
					<Text style={styles.cardTitle}>Podstawowe informacje</Text>

					<View style={styles.inputGroup}>
						<Text style={styles.label}>Nazwa paragonu</Text>
						<TextInput
							style={styles.input}
							value={receiptName}
							onChangeText={setReceiptName}
							placeholder="Wpisz nazwę"
							placeholderTextColor={colors.textSecondary}
						/>
					</View>

					<View style={styles.inputGroup}>
						<Text style={styles.label}>Data zakupu</Text>
						<TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
							<CalendarIcon color={colors.textSecondary} size={20} />
							<Text style={styles.dateText}>{date.toLocaleDateString("pl-PL")}</Text>
						</TouchableOpacity>
					</View>

					{showDatePicker && (
						<DateTimePicker value={date} mode="date" display={Platform.OS === "ios" ? "spinner" : "default"} onChange={onDateChange} />
					)}

					<View style={styles.inputGroup}>
						<Text style={styles.label}>Zapłacił</Text>
						<TouchableOpacity style={styles.pickerButton} onPress={() => setShowPaidByPicker(!showPaidByPicker)}>
							<Text style={styles.pickerButtonText}>{paidBy}</Text>
						</TouchableOpacity>

						{showPaidByPicker && (
							<Picker
								selectedValue={paidBy}
								onValueChange={(value: string) => {
									setPaidBy(value);
									setShowPaidByPicker(false);
								}}
							>
								{users.map((user) => (
									<Picker.Item key={user} label={user} value={user} />
								))}
							</Picker>
						)}
					</View>

					<View style={styles.inputGroup}>
						<Text style={styles.label}>Kategoria</Text>
						<TextInput
							style={styles.input}
							value={category}
							onChangeText={setCategory}
							placeholder="Kategoria"
							placeholderTextColor={colors.textSecondary}
						/>
					</View>
				</View>

				<View style={styles.card}>
					<View style={styles.productsHeader}>
						<Text style={styles.cardTitle}>Produkty ({products.length})</Text>
						<TouchableOpacity style={styles.addButton} onPress={() => setIsAddProductModalOpen(true)}>
							<Plus color={colors.onPrimary} size={16} />
							<Text style={styles.addButtonText}>Dodaj</Text>
						</TouchableOpacity>
					</View>

					{products.map((product, index) => (
						<View key={product.id} style={styles.productCard}>
							<View style={styles.productHeader}>
								<Text style={styles.productTitle}>Produkt {index + 1}</Text>
								<TouchableOpacity onPress={() => removeProduct(product.id)}>
									<Trash2 color={colors.error} size={18} />
								</TouchableOpacity>
							</View>

							<View style={styles.inputGroup}>
								<Text style={styles.label}>Nazwa produktu</Text>
								<TextInput
									style={styles.input}
									value={product.name}
									onChangeText={(text) => updateProduct(product.id, "name", text)}
									placeholder="Nazwa"
									placeholderTextColor={colors.textSecondary}
								/>
							</View>

							<View style={styles.productRow}>
								<View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
									<Text style={styles.label}>Ilość</Text>
									<TextInput
										style={styles.input}
										value={product.quantity.toString()}
										onChangeText={(text) => updateProduct(product.id, "quantity", parseFloat(text) || 0)}
										keyboardType="numeric"
										placeholderTextColor={colors.textSecondary}
									/>
								</View>

								<View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
									<Text style={styles.label}>Cena jedn.</Text>
									<TextInput
										style={styles.input}
										value={product.price.toString()}
										onChangeText={(text) => updateProduct(product.id, "price", parseFloat(text) || 0)}
										keyboardType="decimal-pad"
										placeholderTextColor={colors.textSecondary}
									/>
								</View>
							</View>

							<View style={styles.productTotal}>
								<Text style={styles.productTotalLabel}>Suma</Text>
								<Text style={styles.productTotalValue}>{formatCurrency(product.totalPrice)}</Text>
							</View>
						</View>
					))}

					{products.length === 0 && <Text style={styles.emptyText}>Brak produktów. Dodaj pierwszy produkt.</Text>}
				</View>

				<View style={styles.totalCard}>
					<Text style={styles.totalLabel}>Suma całkowita</Text>
					<Text style={styles.totalAmount}>{formatCurrency(totalAmount)}</Text>
				</View>

			</ScrollView>

			<Modal
				visible={isAddProductModalOpen}
				animationType="slide"
				transparent={true}
				onRequestClose={() => setIsAddProductModalOpen(false)}
			>
				<View style={styles.modalOverlay}>
					<View style={styles.modalContainer}>
						<View style={styles.modalHeader}>
							<Text style={styles.modalTitle}>Dodaj nowy produkt</Text>
							<TouchableOpacity onPress={() => setIsAddProductModalOpen(false)}>
								<Text style={styles.closeButton}>✕</Text>
							</TouchableOpacity>
						</View>

						<ScrollView style={styles.modalContent}>
							<View style={styles.inputGroup}>
								<Text style={styles.label}>Nazwa produktu</Text>
								<TextInput
									style={styles.input}
									value={newProductName}
									onChangeText={setNewProductName}
									placeholder="Wpisz nazwę produktu"
									placeholderTextColor={colors.textSecondary}
								/>
							</View>

							<View style={styles.inputGroup}>
								<Text style={styles.label}>Ilość</Text>
								<TextInput
									style={styles.input}
									value={newProductQuantity}
									onChangeText={setNewProductQuantity}
									keyboardType="numeric"
									placeholderTextColor={colors.textSecondary}
								/>
							</View>

							<View style={styles.inputGroup}>
								<Text style={styles.label}>Cena jedn.</Text>
								<TextInput
									style={styles.input}
									value={newProductPrice}
									onChangeText={setNewProductPrice}
									keyboardType="decimal-pad"
									placeholderTextColor={colors.textSecondary}
								/>
							</View>

							<View style={styles.modalTotal}>
								<Text style={styles.modalTotalLabel}>Suma</Text>
								<Text style={styles.modalTotalValue}>
									{formatCurrency((parseFloat(newProductQuantity) || 0) * (parseFloat(newProductPrice) || 0))}
								</Text>
							</View>
						</ScrollView>

						<View style={styles.modalFooter}>
							<TouchableOpacity style={styles.modalCancelButton} onPress={() => setIsAddProductModalOpen(false)}>
								<Text style={styles.modalCancelText}>Anuluj</Text>
							</TouchableOpacity>

							<TouchableOpacity style={styles.modalAddButton} onPress={addProduct}>
								<Text style={styles.modalAddText}>Dodaj produkt</Text>
							</TouchableOpacity>
						</View>
					</View>
				</View>
			</Modal>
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
		cardTitle: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 16,
		},
		inputGroup: {
			marginBottom: 16,
		},
		label: {
			fontSize: 14,
			fontWeight: "500",
			color: colors.textSecondary,
			marginBottom: 8,
		},
		input: {
			height: 48,
			borderWidth: 1,
			borderColor: colors.border,
			borderRadius: 8,
			paddingHorizontal: 16,
			fontSize: 16,
			color: colors.text,
			backgroundColor: colors.background,
		},
		dateButton: {
			flexDirection: "row",
			alignItems: "center",
			gap: 12,
			height: 48,
			borderWidth: 1,
			borderColor: colors.border,
			borderRadius: 8,
			paddingHorizontal: 16,
			backgroundColor: colors.background,
		},
		dateText: {
			fontSize: 16,
			color: colors.text,
		},
		pickerButton: {
			height: 48,
			borderWidth: 1,
			borderColor: colors.border,
			borderRadius: 8,
			paddingHorizontal: 16,
			justifyContent: "center",
			backgroundColor: colors.background,
		},
		pickerButtonText: {
			fontSize: 16,
			color: colors.text,
		},
		productsHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: 16,
		},
		addButton: {
			flexDirection: "row",
			alignItems: "center",
			gap: 6,
			backgroundColor: colors.primary,
			paddingHorizontal: 12,
			paddingVertical: 8,
			borderRadius: 6,
		},
		addButtonText: {
			fontSize: 14,
			fontWeight: "600",
			color: colors.onPrimary,
		},
		productCard: {
			backgroundColor: colors.background,
			borderRadius: 8,
			padding: 12,
			marginBottom: 12,
			borderWidth: 1,
			borderColor: colors.border,
		},
		productHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: 12,
		},
		productTitle: {
			fontSize: 14,
			fontWeight: "600",
			color: colors.textSecondary,
		},
		productRow: {
			flexDirection: "row",
		},
		productTotal: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			paddingTop: 12,
			borderTopWidth: 1,
			borderTopColor: colors.border,
		},
		productTotalLabel: {
			fontSize: 14,
			fontWeight: "500",
			color: colors.textSecondary,
		},
		productTotalValue: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
		},
		emptyText: {
			fontSize: 14,
			color: colors.textSecondary,
			textAlign: "center",
			paddingVertical: 24,
		},
		totalCard: {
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
		saveButton: {
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            backgroundColor: colors.primary,
            padding: 8,
            borderRadius: 8,
		},
		saveButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
		modalOverlay: {
			flex: 1,
			backgroundColor: "rgba(0, 0, 0, 0.5)",
			justifyContent: "flex-end",
		},
		modalContainer: {
			backgroundColor: colors.background,
			borderTopLeftRadius: 20,
			borderTopRightRadius: 20,
			maxHeight: "80%",
		},
		modalHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			padding: 20,
			borderBottomWidth: 1,
			borderBottomColor: colors.border,
		},
		modalTitle: {
			fontSize: 20,
			fontWeight: "600",
			color: colors.text,
		},
		closeButton: {
			fontSize: 24,
			color: colors.textSecondary,
		},
		modalContent: {
			padding: 20,
		},
		modalTotal: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			paddingVertical: 16,
			paddingHorizontal: 12,
			backgroundColor: colors.background,
			borderRadius: 8,
		},
		modalTotalLabel: {
			fontSize: 16,
			fontWeight: "500",
			color: colors.textSecondary,
		},
		modalTotalValue: {
			fontSize: 20,
			fontWeight: "700",
			color: colors.primary,
		},
		modalFooter: {
			flexDirection: "row",
			gap: 12,
			padding: 20,
			borderTopWidth: 1,
			borderTopColor: colors.border,
		},
		modalCancelButton: {
			flex: 1,
			height: 48,
			backgroundColor: colors.background,
			borderRadius: 8,
			justifyContent: "center",
			alignItems: "center",
		},
		modalCancelText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.textSecondary,
		},
		modalAddButton: {
			flex: 1,
			height: 48,
			backgroundColor: colors.primary,
			borderRadius: 8,
			justifyContent: "center",
			alignItems: "center",
		},
		modalAddText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
	});
