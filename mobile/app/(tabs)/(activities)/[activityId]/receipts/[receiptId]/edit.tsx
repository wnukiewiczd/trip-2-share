import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert, Platform } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Plus, Trash2, Calendar as CalendarIcon } from "lucide-react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";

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

	// Basic receipt info
	const [receiptName, setReceiptName] = useState("Biedronka - zakupy");
	const [date, setDate] = useState(new Date("2025-02-15"));
	const [showDatePicker, setShowDatePicker] = useState(false);
	const [paidBy, setPaidBy] = useState("Jan Kowalski");
	const [category, setCategory] = useState("Żywność");
	const [showPaidByPicker, setShowPaidByPicker] = useState(false);

	// Mock users
	const users = ["Jan Kowalski", "Anna Nowak", "Piotr Wiśniewski", "Maria Kowalczyk"];

	// Products state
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

	// Add product modal state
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
			name: newProductName,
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
			{/* Header */}
			<View style={styles.header}>
				<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
					<ArrowLeft color="#111827" size={24} />
				</TouchableOpacity>
				<Text style={styles.headerTitle}>Edytuj paragon</Text>
				<View style={{ width: 24 }} />
			</View>

			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
				{/* Basic Information */}
				<View style={styles.card}>
					<Text style={styles.cardTitle}>Podstawowe informacje</Text>

					<View style={styles.inputGroup}>
						<Text style={styles.label}>Nazwa paragonu</Text>
						<TextInput
							style={styles.input}
							value={receiptName}
							onChangeText={setReceiptName}
							placeholder="Wpisz nazwę"
							placeholderTextColor="#9CA3AF"
						/>
					</View>

					<View style={styles.inputGroup}>
						<Text style={styles.label}>Data zakupu</Text>
						<TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
							<CalendarIcon color="#6B7280" size={20} />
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
							placeholderTextColor="#9CA3AF"
						/>
					</View>
				</View>

				{/* Products List */}
				<View style={styles.card}>
					<View style={styles.productsHeader}>
						<Text style={styles.cardTitle}>Produkty ({products.length})</Text>
						<TouchableOpacity style={styles.addButton} onPress={() => setIsAddProductModalOpen(true)}>
							<Plus color="#FFFFFF" size={16} />
							<Text style={styles.addButtonText}>Dodaj</Text>
						</TouchableOpacity>
					</View>

					{products.map((product, index) => (
						<View key={product.id} style={styles.productCard}>
							<View style={styles.productHeader}>
								<Text style={styles.productTitle}>Produkt {index + 1}</Text>
								<TouchableOpacity onPress={() => removeProduct(product.id)}>
									<Trash2 color="#EF4444" size={18} />
								</TouchableOpacity>
							</View>

							<View style={styles.inputGroup}>
								<Text style={styles.label}>Nazwa produktu</Text>
								<TextInput
									style={styles.input}
									value={product.name}
									onChangeText={(text) => updateProduct(product.id, "name", text)}
									placeholder="Nazwa"
									placeholderTextColor="#9CA3AF"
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
										placeholderTextColor="#9CA3AF"
									/>
								</View>

								<View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
									<Text style={styles.label}>Cena jedn.</Text>
									<TextInput
										style={styles.input}
										value={product.price.toString()}
										onChangeText={(text) => updateProduct(product.id, "price", parseFloat(text) || 0)}
										keyboardType="decimal-pad"
										placeholderTextColor="#9CA3AF"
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

				{/* Total */}
				<View style={styles.totalCard}>
					<Text style={styles.totalLabel}>Suma całkowita</Text>
					<Text style={styles.totalAmount}>{formatCurrency(totalAmount)}</Text>
				</View>

				{/* Save Button */}
				<TouchableOpacity style={styles.saveButton} onPress={handleSave}>
					<Text style={styles.saveButtonText}>Zapisz zmiany</Text>
				</TouchableOpacity>
			</ScrollView>

			{/* Add Product Modal */}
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
									placeholderTextColor="#9CA3AF"
								/>
							</View>

							<View style={styles.inputGroup}>
								<Text style={styles.label}>Ilość</Text>
								<TextInput
									style={styles.input}
									value={newProductQuantity}
									onChangeText={setNewProductQuantity}
									keyboardType="numeric"
									placeholderTextColor="#9CA3AF"
								/>
							</View>

							<View style={styles.inputGroup}>
								<Text style={styles.label}>Cena jedn.</Text>
								<TextInput
									style={styles.input}
									value={newProductPrice}
									onChangeText={setNewProductPrice}
									keyboardType="decimal-pad"
									placeholderTextColor="#9CA3AF"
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
		borderRadius: 12,
		padding: 16,
		marginBottom: 16,
		borderWidth: 1,
		borderColor: "#E5E7EB",
	},
	cardTitle: {
		fontSize: 16,
		fontWeight: "600",
		color: "#111827",
		marginBottom: 16,
	},
	inputGroup: {
		marginBottom: 16,
	},
	label: {
		fontSize: 14,
		fontWeight: "500",
		color: "#374151",
		marginBottom: 8,
	},
	input: {
		height: 48,
		borderWidth: 1,
		borderColor: "#D1D5DB",
		borderRadius: 8,
		paddingHorizontal: 16,
		fontSize: 16,
		color: "#111827",
		backgroundColor: "#FFFFFF",
	},
	dateButton: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
		height: 48,
		borderWidth: 1,
		borderColor: "#D1D5DB",
		borderRadius: 8,
		paddingHorizontal: 16,
		backgroundColor: "#FFFFFF",
	},
	dateText: {
		fontSize: 16,
		color: "#111827",
	},
	pickerButton: {
		height: 48,
		borderWidth: 1,
		borderColor: "#D1D5DB",
		borderRadius: 8,
		paddingHorizontal: 16,
		justifyContent: "center",
		backgroundColor: "#F9FAFB",
	},
	pickerButtonText: {
		fontSize: 16,
		color: "#111827",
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
		backgroundColor: "#10B981",
		paddingHorizontal: 12,
		paddingVertical: 8,
		borderRadius: 6,
	},
	addButtonText: {
		fontSize: 14,
		fontWeight: "600",
		color: "#FFFFFF",
	},
	productCard: {
		backgroundColor: "#F9FAFB",
		borderRadius: 8,
		padding: 12,
		marginBottom: 12,
		borderWidth: 1,
		borderColor: "#E5E7EB",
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
		color: "#6B7280",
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
		borderTopColor: "#E5E7EB",
	},
	productTotalLabel: {
		fontSize: 14,
		fontWeight: "500",
		color: "#6B7280",
	},
	productTotalValue: {
		fontSize: 16,
		fontWeight: "600",
		color: "#111827",
	},
	emptyText: {
		fontSize: 14,
		color: "#6B7280",
		textAlign: "center",
		paddingVertical: 24,
	},
	totalCard: {
		backgroundColor: "#10B981",
		borderRadius: 12,
		padding: 20,
		marginBottom: 16,
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
	},
	totalLabel: {
		fontSize: 18,
		fontWeight: "600",
		color: "#FFFFFF",
	},
	totalAmount: {
		fontSize: 24,
		fontWeight: "700",
		color: "#FFFFFF",
	},
	saveButton: {
		height: 48,
		backgroundColor: "#10B981",
		borderRadius: 8,
		justifyContent: "center",
		alignItems: "center",
		marginBottom: 24,
	},
	saveButtonText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#FFFFFF",
	},
	modalOverlay: {
		flex: 1,
		backgroundColor: "rgba(0, 0, 0, 0.5)",
		justifyContent: "flex-end",
	},
	modalContainer: {
		backgroundColor: "#FFFFFF",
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
		borderBottomColor: "#E5E7EB",
	},
	modalTitle: {
		fontSize: 20,
		fontWeight: "600",
		color: "#111827",
	},
	closeButton: {
		fontSize: 24,
		color: "#6B7280",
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
		backgroundColor: "#F3F4F6",
		borderRadius: 8,
	},
	modalTotalLabel: {
		fontSize: 16,
		fontWeight: "500",
		color: "#6B7280",
	},
	modalTotalValue: {
		fontSize: 20,
		fontWeight: "700",
		color: "#10B981",
	},
	modalFooter: {
		flexDirection: "row",
		gap: 12,
		padding: 20,
		borderTopWidth: 1,
		borderTopColor: "#E5E7EB",
	},
	modalCancelButton: {
		flex: 1,
		height: 48,
		backgroundColor: "#F3F4F6",
		borderRadius: 8,
		justifyContent: "center",
		alignItems: "center",
	},
	modalCancelText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#374151",
	},
	modalAddButton: {
		flex: 1,
		height: 48,
		backgroundColor: "#10B981",
		borderRadius: 8,
		justifyContent: "center",
		alignItems: "center",
	},
	modalAddText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#FFFFFF",
	},
});
