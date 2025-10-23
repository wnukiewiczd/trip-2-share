import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert, Platform } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Plus, Trash2, Calendar as CalendarIcon } from "lucide-react-native";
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

const makeStyles = (colors: ThemePallete) =>
	StyleSheet.create({
		container: {
			flex: 1,
			backgroundColor: colors.background,
		},
		header: {
			flexDirection: "row",
			alignItems: "center",
			padding: 16,
			backgroundColor: colors.background,
			borderBottomWidth: 1,
			borderBottomColor: colors.border,
		},
		headerTitle: {
			fontSize: 20,
			fontWeight: "bold",
			color: colors.primary,
			marginLeft: 16,
		},
		backButton: {
			padding: 8,
		},
		content: {
			flex: 1,
			padding: 16,
		},
		card: {
			backgroundColor: colors.background,
			borderRadius: 8,
			padding: 16,
			marginBottom: 16,
			borderWidth: 1,
			borderColor: colors.border,
		},
		cardTitle: {
			fontSize: 18,
			fontWeight: "bold",
			color: colors.text,
			marginBottom: 16,
		},
		input: {
			height: 40,
			borderColor: colors.border,
			borderWidth: 1,
			marginBottom: 12,
			paddingHorizontal: 8,
			borderRadius: 4,
			backgroundColor: colors.background,
			color: colors.text,
		},
		inputGroup: {
			marginBottom: 16,
		},
		label: {
			fontSize: 16,
			marginBottom: 4,
			color: colors.text,
		},
		dateButton: {
			flexDirection: "row",
			alignItems: "center",
			height: 40,
			borderColor: colors.border,
			borderWidth: 1,
			borderRadius: 4,
			paddingHorizontal: 8,
			backgroundColor: colors.background,
		},
		dateText: {
			marginLeft: 8,
			fontSize: 16,
			color: colors.text,
		},
		pickerButton: {
			flexDirection: "row",
			alignItems: "center",
			height: 40,
			borderColor: colors.border,
			borderWidth: 1,
			borderRadius: 4,
			paddingHorizontal: 8,
			backgroundColor: colors.background,
		},
		pickerButtonText: {
			fontSize: 16,
			color: colors.text,
		},
		productsHeader: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			marginBottom: 16,
		},
		addButton: {
			padding: 8,
			backgroundColor: colors.primary,
			borderRadius: 4,
			flexDirection: "row",
			alignItems: "center",
		},
		addButtonText: {
			color: colors.onPrimary,
			marginLeft: 4,
		},
		button: {
			backgroundColor: colors.primary,
			padding: 12,
			borderRadius: 8,
			alignItems: "center",
			marginBottom: 12,
		},
		buttonText: {
			color: colors.onPrimary,
			fontSize: 16,
			fontWeight: "bold",
		},
		modalContainer: {
			flex: 1,
			justifyContent: "center",
			alignItems: "center",
			backgroundColor: "rgba(0, 0, 0, 0.5)",
		},
		modalContent: {
			backgroundColor: colors.background,
			padding: 16,
			borderRadius: 8,
			width: "80%",
		},
		modalTitle: {
			fontSize: 20,
			fontWeight: "bold",
			marginBottom: 16,
			textAlign: "center",
			color: colors.text,
		},
		modalButtons: {
			flexDirection: "row",
			justifyContent: "space-between",
			marginTop: 16,
		},
		modalButton: {
			padding: 8,
			borderRadius: 4,
			width: "45%",
			alignItems: "center",
		},
		modalButtonText: {
			color: colors.onPrimary,
			fontSize: 16,
		},
		modalCancelButton: {
			backgroundColor: colors.secondary,
		},
		modalAddButton: {
			backgroundColor: colors.primary,
		},
		errorText: {
			color: colors.error,
			marginBottom: 12,
		},
		productCard: {
			backgroundColor: colors.background,
			borderRadius: 8,
			padding: 16,
			marginBottom: 16,
			borderWidth: 1,
			borderColor: colors.border,
		},
		productHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: 16,
		},
		productTitle: {
			fontSize: 16,
			fontWeight: "bold",
			color: colors.text,
		},
		productRow: {
			flexDirection: "row",
			justifyContent: "space-between",
		},
		productTotal: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginTop: 16,
			paddingTop: 16,
			borderTopWidth: 1,
			borderTopColor: colors.border,
		},
		productTotalLabel: {
			fontSize: 16,
			fontWeight: "bold",
			color: colors.text,
		},
		productTotalValue: {
			fontSize: 16,
			fontWeight: "bold",
			color: colors.primary,
		},
		emptyState: {
			alignItems: "center",
			justifyContent: "center",
			padding: 24,
		},
		emptyText: {
			color: colors.textSecondary,
			textAlign: "center",
			fontSize: 16,
		},
		totalCard: {
			backgroundColor: colors.background,
			borderRadius: 8,
			padding: 16,
			marginBottom: 16,
			borderWidth: 1,
			borderColor: colors.border,
		},
		totalLabel: {
			fontSize: 18,
			fontWeight: "bold",
			color: colors.text,
		},
		totalAmount: {
			fontSize: 24,
			fontWeight: "bold",
			color: colors.primary,
			marginTop: 8,
		},
		saveButton: {
			backgroundColor: colors.primary,
			padding: 16,
			borderRadius: 8,
			alignItems: "center",
			marginTop: 8,
		},
		saveButtonText: {
			color: colors.onPrimary,
			fontSize: 16,
			fontWeight: "bold",
		},
		modalOverlay: {
			flex: 1,
			backgroundColor: "rgba(0, 0, 0, 0.5)",
			justifyContent: "center",
			alignItems: "center",
		},
		modalHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: 16,
			paddingHorizontal: 16,
			paddingTop: 16,
		},
		closeButton: {
			fontSize: 24,
			color: colors.text,
			padding: 4,
		},
		modalTotal: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginTop: 16,
			paddingTop: 16,
			borderTopWidth: 1,
			borderTopColor: colors.border,
		},
		modalTotalLabel: {
			fontSize: 16,
			fontWeight: "bold",
			color: colors.text,
		},
		modalTotalValue: {
			fontSize: 16,
			fontWeight: "bold",
			color: colors.primary,
		},
		modalFooter: {
			flexDirection: "row",
			justifyContent: "space-between",
			marginTop: 16,
			paddingHorizontal: 16,
			paddingBottom: 16,
		},
		modalCancelText: {
			color: colors.textSecondary,
			fontSize: 16,
			textAlign: "center",
		},
		modalAddText: {
			color: colors.onPrimary,
			fontSize: 16,
			fontWeight: "bold",
			textAlign: "center",
		},
	});

export default function CreateReceipt() {
	const router = useRouter();
	const { id: activityId } = useLocalSearchParams();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [receiptName, setReceiptName] = useState("");
	const [date, setDate] = useState(new Date());
	const [showDatePicker, setShowDatePicker] = useState(false);
	const [paidBy, setPaidBy] = useState("Jan Kowalski");
	const [category, setCategory] = useState("");
	const [showPaidByPicker, setShowPaidByPicker] = useState(false);

	const users = ["Jan Kowalski", "Anna Nowak", "Piotr Wiśniewski", "Maria Kowalczyk"];

	const [products, setProducts] = useState<Product[]>([]);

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
		if (!receiptName.trim()) {
			Alert.alert("Błąd", "Podaj nazwę paragonu");
			return;
		}

		if (products.length === 0) {
			Alert.alert("Błąd", "Dodaj co najmniej jeden produkt");
			return;
		}

		console.log("Creating receipt:", {
			activityId,
			name: receiptName,
			date,
			paidBy,
			category,
			products,
			totalAmount,
		});

		Alert.alert("Sukces", "Paragon został dodany", [{ text: "OK", onPress: () => router.back() }]);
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
				<Text style={styles.headerTitle}>Dodaj paragon</Text>
				<View style={{ width: 24 }} />
			</View>

			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
				<View style={styles.card}>
					<Text style={styles.cardTitle}>Podstawowe informacje</Text>

					<View style={styles.inputGroup}>
						<Text style={styles.label}>Nazwa paragonu *</Text>
						<TextInput
							style={styles.input}
							value={receiptName}
							onChangeText={setReceiptName}
							placeholder="np. Biedronka - zakupy"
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
							placeholder="np. Żywność"
							placeholderTextColor="#9CA3AF"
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

					{products.length > 0 ? (
						products.map((product, index) => (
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
						))
					) : (
						<View style={styles.emptyState}>
							<Text style={styles.emptyText}>Brak produktów. Dodaj pierwszy produkt.</Text>
						</View>
					)}
				</View>

				{products.length > 0 && (
					<View style={styles.totalCard}>
						<Text style={styles.totalLabel}>Suma całkowita</Text>
						<Text style={styles.totalAmount}>{formatCurrency(totalAmount)}</Text>
					</View>
				)}

				<TouchableOpacity style={styles.saveButton} onPress={handleSave}>
					<Text style={styles.saveButtonText}>Dodaj paragon</Text>
				</TouchableOpacity>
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
							<Text style={styles.modalTitle}>Dodaj produkt</Text>
							<TouchableOpacity onPress={() => setIsAddProductModalOpen(false)}>
								<Text style={styles.closeButton}>✕</Text>
							</TouchableOpacity>
						</View>

						<ScrollView style={styles.modalContent}>
							<View style={styles.inputGroup}>
								<Text style={styles.label}>Nazwa produktu *</Text>
								<TextInput
									style={styles.input}
									value={newProductName}
									onChangeText={setNewProductName}
									placeholder="Wpisz nazwę produktu"
									placeholderTextColor="#9CA3AF"
									autoFocus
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
								<Text style={styles.label}>Cena jedn. (PLN)</Text>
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
