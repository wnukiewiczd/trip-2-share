import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Platform, Alert, ActivityIndicator } from "react-native";
import { useRouter, useLocalSearchParams, useFocusEffect } from "expo-router";
import { ArrowLeft, Calendar as CalendarIcon, Plus, Trash2 } from "lucide-react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { useTheme } from "@/theme/theme-provider";
import { ThemePallete } from "@/theme/types";
import AddProductModal from "@/components/modals/add-product-modal";
import {deleteReceipt, getReceipt, updateReceipt} from "@shared/api/services/receipt-service";
import { getActivity } from "@shared/api/services/activity-service";
import { Receipt, Product } from "@shared/api/types/receipts";
import { Member } from "@shared/api/types/members";
import Toast from "react-native-toast-message";
import { handleNumericInput, handleIntegerInput, parseNumberToDB } from "@/utils/helpers/form-helper-methods";
import ConfirmationModal from "@components/modals/confirmation-modal";

export default function EditReceipt() {
	const router = useRouter();
	const { activityId, receiptId, logged_as_member } = useLocalSearchParams();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [receipt, setReceipt] = useState<Receipt | null>(null);
	const [members, setMembers] = useState<Member[]>([]);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);

	const [receiptName, setReceiptName] = useState("");
	const [date, setDate] = useState(new Date());
	const [showDatePicker, setShowDatePicker] = useState(false);
	const [paidBy, setPaidBy] = useState("");
	const [businessName, setBusinessName] = useState("");
	const [showPaidByPicker, setShowPaidByPicker] = useState(false);

	const [products, setProducts] = useState<Product[]>([]);
	const [addingProduct, setAddingProduct] = useState(false);

    const [deleteModalVisible, setDeleteModalVisible] = useState(false);

	const fetchData = async () => {
		try {
			setLoading(true);
			const fetchedReceipt = await getReceipt(String(receiptId));
			const fetchedActivity = await getActivity(String(activityId));

			setReceipt(fetchedReceipt);
			setMembers(fetchedActivity.members || []);

			setReceiptName(fetchedReceipt.title);
			setBusinessName(fetchedReceipt.business_name || "");
			setDate(new Date(fetchedReceipt.date));
			setPaidBy(fetchedReceipt.payer_id || "");

			let productsArray: Product[] = [];
			if (typeof fetchedReceipt.products === "string") {
				try {
					productsArray = JSON.parse(fetchedReceipt.products);
				} catch (e) {
					productsArray = [];
				}
			} else if (Array.isArray(fetchedReceipt.products)) {
				productsArray = fetchedReceipt.products;
			}

			setProducts(productsArray);
		} catch (error) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się pobrać paragonu",
			});
		} finally {
			setLoading(false);
		}
	};

	useFocusEffect(
		React.useCallback(() => {
			fetchData();
		}, [receiptId, activityId])
	);

    const handleDeleteReceipt = async () => {
        try {
            await deleteReceipt(String(receiptId));
            Toast.show({
                type: "success",
                text1: "Sukces",
                text2: "Paragon został usunięty",
            });
            setDeleteModalVisible(false);
            router.replace({
                pathname: "/(tabs)/(activities)/[activityId]/receipts",
                params: {
                    activityId: String(activityId),
                    logged_as_member: String(logged_as_member),
                },
            });
        } catch (error) {
            Toast.show({
                type: "error",
                text1: "Błąd",
                text2: "Nie udało się usunąć paragonu",
            });
        }
    };

	const updateProduct = (id: string, field: keyof Product, value: string | number) => {
		setProducts(
			products.map((product) => {
				if (product.id === id) {
					const updatedProduct = { ...product, [field]: value };

					if (field === "quantity" || field === "price" || field === "discount") {
						const quantity = parseNumberToDB(field === "quantity" ? value : updatedProduct.quantity);
						const price = parseNumberToDB(field === "price" ? value : updatedProduct.price);
						const discount = parseNumberToDB(field === "discount" ? value : updatedProduct.discount || 0);
						updatedProduct.total = quantity * price - discount;
						updatedProduct.total = Math.max(updatedProduct.total, 0);
					}

					return updatedProduct;
				}
				return product;
			})
		);
	};

	const addProduct = (name: string, quantity: number, price: number, discount: number = 0.0) => {
		const newProduct: Product = {
			id: Date.now().toString(),
			name,
			quantity,
			price,
			discount,
			total: quantity * price - discount,
		};
		newProduct.total = Math.max(newProduct.total, 0);
		setProducts([...products, newProduct]);
		setAddingProduct(false);
	};

	const removeProduct = (id: string) => {
		if (Platform.OS === "web") {
			if (window.confirm("Czy na pewno chcesz usunąć ten produkt?")) {
				setProducts(products.filter((product) => product.id !== id));
			}
		} else {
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
		}
	};

	const totalAmount = Array.isArray(products) ? products.reduce((sum, product) => sum + product.total, 0) : 0;

	const handleSave = async () => {
		try {
			setSaving(true);

			const updatedData = {
				activity_id: String(activityId),
				title: receiptName,
				business_name: businessName,
				date: date.toISOString().split("T")[0],
				payer_id: paidBy || undefined,
				total: parseNumberToDB(totalAmount),
				products,
                is_divided: receipt?.is_divided ?? false,
			};

			await updateReceipt(String(receiptId), updatedData);

			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Paragon został zaktualizowany",
			});

			router.back();
		} catch (error) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się zaktualizować paragonu",
			});
		} finally {
			setSaving(false);
		}
	};

	const onDateChange = (event: any, selectedDate?: Date) => {
		setShowDatePicker(Platform.OS === "ios");
		if (selectedDate) {
			setDate(selectedDate);
		}
	};

	const getPayerName = () => {
		if (!paidBy) return "Wybierz płatnika";
		const payer = members.find((m) => m.id === paidBy);
		return payer ? `${payer.first_name} ${payer.last_name}` : "Wybierz płatnika";
	};

	if (loading) {
		return (
			<View style={[styles.container, styles.centered]}>
				<ActivityIndicator size="large" color={colors.primary} />
				<Text style={styles.loadingText}>Ładowanie paragonu...</Text>
			</View>
		);
	}

	if (!receipt) {
		return (
			<View style={[styles.container, styles.centered]}>
				<Text style={styles.loadingText}>Nie znaleziono paragonu</Text>
			</View>
		);
	}

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
					<ArrowLeft color={colors.primary} size={24} />
				</TouchableOpacity>
				<Text style={styles.headerTitle}>Edytuj paragon</Text>

                <View style={styles.headerButtonsContainer}>
                    <TouchableOpacity onPress={() => setDeleteModalVisible(true)} style={styles.headerDeleteButton}>
                        <Text style={styles.headerDeleteButtonText}>Usuń</Text>
                    </TouchableOpacity>
                    <View style={{ width: 6 }} />
                    <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={saving}>
                        {saving ? <ActivityIndicator size="small" color={colors.onPrimary} /> : <Text style={styles.saveButtonText}>Zapisz</Text>}
                    </TouchableOpacity>
                </View>
            </View>

			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
				<View style={styles.card}>
					<Text style={styles.cardTitle}>Podstawowe informacje</Text>

					<View style={styles.inputGroup}>
						<Text style={styles.label}>
							Nazwa paragonu <Text style={{ color: colors.danger }}>*</Text>
						</Text>
						<TextInput
							style={styles.input}
							value={receiptName}
							onChangeText={setReceiptName}
							placeholder="Wpisz nazwę"
							placeholderTextColor={colors.textSecondary}
						/>
					</View>

					<View style={styles.inputGroup}>
						<Text style={styles.label}>Nazwa sklepu</Text>
						<TextInput
							style={styles.input}
							value={businessName}
							onChangeText={setBusinessName}
							placeholder="Wpisz nazwę sklepu"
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
							<Text style={styles.pickerButtonText}>{getPayerName()}</Text>
						</TouchableOpacity>

						{showPaidByPicker && (
							<Picker
								selectedValue={paidBy}
								onValueChange={(value: string) => {
									setPaidBy(value);
									setShowPaidByPicker(false);
								}}
							>
								<Picker.Item label="Wybierz płatnika" value="" />
								{members.map((member) => (
									<Picker.Item key={member.id} label={`${member.first_name} ${member.last_name}`} value={member.id} />
								))}
							</Picker>
						)}
					</View>
				</View>

				<View style={styles.card}>
					<View style={styles.productsHeader}>
						<Text style={styles.cardTitle}>Produkty ({products.length})</Text>
						<TouchableOpacity style={styles.addButton} onPress={() => setAddingProduct(true)}>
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
										value={handleIntegerInput(product.quantity.toString())}
										onChangeText={(text) => updateProduct(product.id, "quantity", text)}
										keyboardType="numeric"
										placeholderTextColor={colors.textSecondary}
									/>
								</View>

								<View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
									<Text style={styles.label}>Cena jedn.</Text>
									<TextInput
										style={styles.input}
										value={handleNumericInput(product.price.toString())}
										onChangeText={(text) => updateProduct(product.id, "price", text)}
										keyboardType="decimal-pad"
										placeholderTextColor={colors.textSecondary}
									/>
								</View>
							</View>

							<View style={styles.productRow}>
								<View style={[styles.inputGroup, { flex: 1 }]}>
									<Text style={styles.label}>Rabat</Text>
									<TextInput
										style={styles.input}
										value={handleNumericInput(product.discount?.toString() || "")}
										onChangeText={(text) => updateProduct(product.id, "discount", text)}
										keyboardType="decimal-pad"
										placeholderTextColor={colors.textSecondary}
									/>
								</View>
							</View>

							<View style={styles.productTotal}>
								<Text style={styles.productTotalLabel}>Suma</Text>
								<Text style={styles.productTotalValue}>
									{product.total.toLocaleString("pl-PL", {
										minimumFractionDigits: 2,
										maximumFractionDigits: 2,
									})}
								</Text>
							</View>
						</View>
					))}

					{products.length === 0 && (
						<View style={styles.emptyContainer}>
							<Text style={styles.emptyText}>Brak produktów. Dodaj pierwszy produkt.</Text>
						</View>
					)}
				</View>

				<View style={styles.card}>
					<View style={styles.totalCard}>
						<Text style={styles.totalLabel}>Suma całkowita</Text>
						<Text style={styles.totalAmount}>
							{Number(totalAmount).toLocaleString("pl-PL", {
								minimumFractionDigits: 2,
								maximumFractionDigits: 2,
							})}
						</Text>
					</View>
				</View>
			</ScrollView>
			<AddProductModal
                visible={addingProduct}
                onClose={() => setAddingProduct(false)} onAdd={addProduct}
            />
            <ConfirmationModal
                visible={deleteModalVisible}
                type="danger"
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
		centered: {
			justifyContent: "center",
			alignItems: "center",
		},
		loadingText: {
			marginTop: 12,
			fontSize: 14,
			color: colors.textSecondary,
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
		emptyContainer: {
			paddingVertical: 24,
		},
		emptyText: {
			fontSize: 14,
			color: colors.textSecondary,
			textAlign: "center",
		},
		totalCard: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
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
			minWidth: 70,
			justifyContent: "center",
		},
		saveButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
	});
