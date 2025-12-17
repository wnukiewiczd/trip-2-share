import React, { useEffect, useState } from "react";
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Plus, Trash2, Calendar as CalendarIcon, X } from "lucide-react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useTheme } from "@/theme/theme-provider";
import { ThemePallete } from "@/theme/types";
import AddProductModal from "@/components/modals/add-product-modal";
import { Product, Receipt, ReceiptPayerDisplay, ReceiptRequest } from "@shared/api/types/receipts";
import Toast from "react-native-toast-message";
import { Member } from "@shared/api/types/members";
import { getActivity } from "@shared/api/services/activity-service";
import { createReceipt } from "@shared/api/services/receipt-service";
import { handleNumericInput, handleIntegerInput, parseNumberToDB } from "@/utils/helpers/form-helper-methods";
import MemberNameDisplay from "@/components/common/member-name-display";

export default function CreateReceipt() {
	const router = useRouter();
	const { activityId, ocrData, logged_as_member } = useLocalSearchParams();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [receiptName, setReceiptName] = useState("");
	const [businessName, setBusinessName] = useState("");
	const [date, setDate] = useState(new Date());
	const [showDatePicker, setShowDatePicker] = useState(false);

	const [paidBy, setPaidBy] = useState<ReceiptPayerDisplay[]>([{ id: String(logged_as_member), amount: "0,00" }]);
	const [showPaidByPicker, setShowPaidByPicker] = useState(false);
	const [paidByEquallySplitted, setPaidByEquallySplitted] = useState(false);

	const [members, setMembers] = useState<Member[]>([]);

	const [products, setProducts] = useState<Product[]>([]);

	const [addingProduct, setAddingProduct] = useState(false);

	useEffect(() => {
		if (ocrData) {
			try {
				const extractedReceiptData: Receipt = JSON.parse(ocrData as string);

				if (extractedReceiptData) {
					setReceiptName(extractedReceiptData.business_name || "");
					setBusinessName(extractedReceiptData.business_name || "");
					setDate(extractedReceiptData.date ? new Date(extractedReceiptData.date) : new Date());
					if (Array.isArray(extractedReceiptData.products)) {
						const productsFromData = extractedReceiptData.products.map((item: any, index: number) => ({
							id: index.toString(),
							name: item.name || "",
							quantity: parseFloat(item.quantity) || 1,
							price: parseFloat(item.price) || 0,
							discount: parseFloat(item.discount) || 0,
							total: (parseFloat(item.quantity) || 1) * (parseFloat(item.price) || 0) - (parseFloat(item.discount) || 0),
						}));

						setProducts(productsFromData);
					}

					setPaidBy((previousPaidBy) => {
						const paidByCount = previousPaidBy.length;
						const updatedPaidBy: ReceiptPayerDisplay[] = previousPaidBy.map((payer) => ({
							...payer,
							amount: (extractedReceiptData.total / paidByCount).toFixed(2),
						}));
						return updatedPaidBy;
					});
				}
			} catch (e) {
				console.warn("Invalid ocrData in URL", e);
			}
		}
	}, [ocrData]);

	useEffect(() => {
		fetchActivityData();
	}, [activityId]);

	useEffect(() => {
		if (getAvailableMembers().length === 0) {
			setShowPaidByPicker(false);
		}
	}, [paidBy]);

	useEffect(() => {
		if (products.length > 0 && paidBy.length > 0) {
			const total = products.reduce((sum, product) => sum + product.total, 0);
			const amountPerPayer = parseNumberToDB(total / paidBy.length).toFixed(2);
			setPaidBy((prev) =>
				prev.map((payer) => ({
					...payer,
					amount: handleNumericInput(amountPerPayer),
				}))
			);
			setPaidByEquallySplitted(true);
		}
	}, [products]);

	const fetchActivityData = async () => {
		if (!activityId || typeof activityId !== "string") {
			return router.back();
		}

		try {
			const fetchedActivity = await getActivity(activityId);
			setMembers(fetchedActivity.members || []);
		} catch (error) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się pobrać listy uczestników",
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

	const totalAmount = products.reduce((sum, product) => sum + product.total, 0);

	const handleSave = async () => {
		if (!receiptName.trim()) {
			Alert.alert("Błąd", "Podaj nazwę paragonu");
			return;
		}

		if (products.length === 0) {
			Alert.alert("Błąd", "Dodaj co najmniej jeden produkt");
			return;
		}

		const paidSum = Number(getPaidByTotalAmount().toFixed(2));
		const receiptTotal = Number(totalAmount.toFixed(2));

		if (paidSum < receiptTotal) {
			Alert.alert("Błąd", "Kwota wpłaty jest mniejsza niż kwota całego paragonu");
			return;
		}

		const receiptData: ReceiptRequest = {
			title: receiptName.trim(),
			business_name: businessName.trim(),
			date: date.toISOString(),
			activity_id: String(activityId),
			uploader_id: String(logged_as_member),
			payers: paidBy.map((payer) => ({ id: payer.id, amount: parseNumberToDB(payer.amount) })),
			total: parseNumberToDB(totalAmount),
			products,
			is_divided: false,
		};

		await createReceipt(receiptData);

		Toast.show({
			type: "success",
			text1: "Sukces",
			text2: "Paragon został utworzony!",
		});

		router.replace({
			pathname: "/(tabs)/(activities)/[activityId]/receipts",
			params: {
				activityId: String(activityId),
				logged_as_member,
			},
		});
	};

	const onDateChange = (event: any, selectedDate?: Date) => {
		setShowDatePicker(Platform.OS === "ios");
		if (selectedDate) {
			setDate(selectedDate);
		}
	};

	const getMemberById = (id: string) => {
		return members.find((mem) => mem.id === id);
	};

	const getAvailableMembers = () => {
		return members.filter((member) => !paidBy.some((p) => p.id === member.id));
	};

	const toggleMemberSelection = (memberId: string) => {
		const totalAmount = products.reduce((sum, product) => sum + product.total, 0);

		setPaidBy((prev) => {
			if (prev.some((p) => p.id === memberId)) {
				const newPayerList = prev.filter((p) => p.id !== memberId);
				const amountPerPayer = parseNumberToDB(totalAmount / newPayerList.length);
				return newPayerList.map((payer) => ({
					...payer,
					amount: handleNumericInput(amountPerPayer.toFixed(2)),
				}));
			} else {
				const newPayerList = [...prev, { id: memberId, amount: "0.00" }];
				const amountPerPayer = parseNumberToDB(totalAmount / newPayerList.length);
				return newPayerList.map((payer) => ({
					...payer,
					amount: handleNumericInput(amountPerPayer.toFixed(2)),
				}));
			}
		});

		setPaidByEquallySplitted(true);
	};

	const getPaidByTotalAmount = () => {
		const total = paidBy.reduce((sum, p) => {
			const parsedAmount = parseNumberToDB(p.amount || 0);
			return sum + parsedAmount;
		}, 0);

		return total;
	};

	const updatePayerAmount = (memberId: string, value: string) => {
		setPaidBy((prev) => prev.map((p) => (p.id === memberId ? { ...p, amount: handleNumericInput(value) } : p)));
		setPaidByEquallySplitted(false);
	};

	const handlePayerAmountInputBlur = (memberId: string) => {
		setPaidBy((prev) =>
			prev.map((p) => {
				if (p.id !== memberId) return p;

				const numericAmount = parseNumberToDB(p.amount);
				return {
					...p,
					amount: numericAmount.toLocaleString("pl-PL", {
						minimumFractionDigits: 2,
						maximumFractionDigits: 2,
					}),
				};
			})
		);
	};

	return (
		<View style={styles.container}>
			<View style={styles.header}>
				<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
					<ArrowLeft color={colors.primary} size={24} />
				</TouchableOpacity>
				<Text style={styles.headerTitle}>Dodawanie paragonu</Text>
				<View style={{ width: 24 }} />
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
							placeholder="Wpisz nazwę paragonu"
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
						<Text style={styles.label}>
							Data zakupu <Text style={{ color: colors.danger }}>*</Text>
						</Text>
						<TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
							<CalendarIcon color="#6B7280" size={20} />
							<Text style={styles.dateText}>{date ? date.toLocaleDateString("pl-PL") : "Wpisz datę paragonu"}</Text>
						</TouchableOpacity>
					</View>

					{showDatePicker && (
						<DateTimePicker value={date} mode="date" display={Platform.OS === "ios" ? "spinner" : "default"} onChange={onDateChange} />
					)}
				</View>

				<View style={styles.card}>
					<Text style={styles.cardTitle}>
						Wpłacił <Text style={{ color: colors.danger }}>*</Text>
					</Text>

					<View style={styles.inputGroup}>
						{paidBy.length > 0 && (
							<>
								<View style={styles.paidTotalRow}>
									<Text style={styles.paidTotalLabel}>Łącznie wpłacono</Text>
									<Text style={styles.paidTotalValue}>
										{(paidByEquallySplitted ? totalAmount : Math.min(getPaidByTotalAmount(), totalAmount)).toLocaleString("pl-PL", {
											minimumFractionDigits: 2,
											maximumFractionDigits: 2,
										})}
									</Text>
								</View>
								{getPaidByTotalAmount() - totalAmount > 0 && (
									<View style={[styles.paidTotalRow, { paddingLeft: 12 }]}>
										<Text style={[styles.paidTotalLabel, { fontSize: 10 }]}>Dodatkowa nadpłata</Text>
										<Text style={[styles.paidTotalValue, { fontSize: 10 }]}>
											+
											{(getPaidByTotalAmount() - totalAmount).toLocaleString("pl-PL", {
												minimumFractionDigits: 2,
												maximumFractionDigits: 2,
											})}
										</Text>
									</View>
								)}
							</>
						)}
						{paidBy.length > 0 && (
							<View style={styles.selectedMembersContainer}>
								{paidBy.map((payer) => {
									const member = getMemberById(payer.id);
									if (!member) return null;
									return (
										<View key={payer.id} style={styles.memberCard}>
											<View style={styles.memberCardDisplay}>
												<TouchableOpacity onPress={() => toggleMemberSelection(payer.id)}>
													<X color={colors.onPrimary} size={20} />
												</TouchableOpacity>
												<MemberNameDisplay member={member} />
											</View>
											<TextInput
												style={styles.memberAmountInput}
												value={payer.amount}
												onChangeText={(text) => updatePayerAmount(payer.id, text)}
												onBlur={() => handlePayerAmountInputBlur(payer.id)}
												keyboardType="decimal-pad"
												placeholder="0,00"
												placeholderTextColor={colors.textSecondary}
											/>
										</View>
									);
								})}
							</View>
						)}

						<View style={[styles.payerInput, { borderWidth: showPaidByPicker ? 2 : 0 }]}>
							<TouchableOpacity
								style={[
									styles.selectPayerButton,
									{ backgroundColor: colors.primary },
									getAvailableMembers().length === 0 && {
										backgroundColor: colors.disabled,
									},
									!showPaidByPicker && {
										borderBottomLeftRadius: 10,
										borderBottomRightRadius: 10,
									},
								]}
								onPress={() => setShowPaidByPicker(!showPaidByPicker)}
								disabled={getAvailableMembers().length === 0}
							>
								<Text style={styles.selectPayerButtonText}>{showPaidByPicker ? "Schowaj" : "Wybierz płacącego"}</Text>
							</TouchableOpacity>

							{showPaidByPicker && (
								<View style={styles.multiSelectContainer}>
									{getAvailableMembers().length > 0 ? (
										getAvailableMembers().map((member) => (
											<TouchableOpacity key={member.id} style={styles.memberOption} onPress={() => toggleMemberSelection(member.id)}>
												<MemberNameDisplay member={member} />
											</TouchableOpacity>
										))
									) : (
										<View style={styles.emptyMembersMessage}>
											<Text style={styles.emptyMembersText}>Brak uczestników do dodania</Text>
										</View>
									)}
								</View>
							)}
						</View>
					</View>
				</View>

				<View style={styles.card}>
					<View style={styles.productsHeader}>
						<Text style={styles.cardTitle}>
							Produkty ({products.length}) <Text style={{ color: colors.danger }}>*</Text>
						</Text>
						<TouchableOpacity style={styles.addButton} onPress={() => setAddingProduct(true)}>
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
											value={handleIntegerInput(product.quantity.toString())}
											onChangeText={(text) => updateProduct(product.id, "quantity", text)}
											keyboardType="numeric"
											placeholderTextColor="#9CA3AF"
										/>
									</View>

									<View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
										<Text style={styles.label}>Cena jedn.</Text>
										<TextInput
											style={styles.input}
											value={handleNumericInput(product.price.toString())}
											onChangeText={(text) => updateProduct(product.id, "price", text)}
											keyboardType="decimal-pad"
											placeholderTextColor="#9CA3AF"
										/>
									</View>
								</View>

								<View style={styles.productRow}>
									<View style={[styles.inputGroup, { flex: 1 }]}>
										<Text style={styles.label}>Rabat</Text>
										<TextInput
											style={styles.input}
											value={product.discount?.toString()}
											onChangeText={(text) => updateProduct(product.id, "discount", handleNumericInput(text))}
											keyboardType="decimal-pad"
											placeholderTextColor="#9CA3AF"
										/>
									</View>
								</View>

								<View style={styles.productTotal}>
									<Text style={styles.productTotalLabel}>Suma pozycji paragonu</Text>
									<Text style={styles.productTotalValue}>
										{Number(product.total).toLocaleString("pl-PL", {
											minimumFractionDigits: 2,
											maximumFractionDigits: 2,
										})}
									</Text>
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
						<Text style={styles.totalAmount}>
							{Number(totalAmount).toLocaleString("pl-PL", {
								minimumFractionDigits: 2,
								maximumFractionDigits: 2,
							})}
						</Text>
					</View>
				)}

				<TouchableOpacity style={styles.saveButton} onPress={handleSave}>
					<Text style={styles.saveButtonText}>Dodaj paragon</Text>
				</TouchableOpacity>
			</ScrollView>

			<AddProductModal visible={addingProduct} onClose={() => setAddingProduct(false)} onAdd={addProduct} />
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
		selectedMembersContainer: {
			flexDirection: "row",
			flexWrap: "wrap",
			gap: 8,
			marginBottom: 12,
			marginTop: 12,
		},
		memberCard: {
			flexDirection: "row",
			width: "100%",
			alignItems: "center",
			justifyContent: "space-between",
			padding: 18,
			borderRadius: 16,
			borderColor: colors.border,
			borderWidth: 1,
		},
		memberCardDisplay: {
			flexDirection: "row",
			alignItems: "center",
			gap: 8,
		},
		memberAmountInput: {
			width: 90,
			height: 36,
			marginLeft: 8,
			borderRadius: 6,
			paddingHorizontal: 8,
			backgroundColor: colors.background,
			color: colors.text,
			borderWidth: 1,
			borderColor: colors.border,
		},
		memberCardText: {
			color: colors.onPrimary,
			fontSize: 14,
			fontWeight: "500",
		},
		payerInput: {
			backgroundColor: colors.background,
			color: colors.text,
		},
		selectPayerButton: {
			paddingVertical: 12,
			paddingHorizontal: 16,
			borderTopLeftRadius: 10,
			borderTopRightRadius: 10,
			alignItems: "center",
		},
		selectPayerButtonText: {
			color: colors.onPrimary,
			fontSize: 16,
			fontWeight: "600",
		},
		multiSelectContainer: {
			borderColor: colors.primary,
			borderWidth: 2,
			borderTopWidth: 0,
			borderBottomLeftRadius: 10,
			borderBottomRightRadius: 10,
			backgroundColor: colors.background,
			flexDirection: "row",
			justifyContent: "center",
			gap: 4,
			paddingVertical: 16,
			flexWrap: "wrap",
			overflow: "hidden",
		},
		memberOption: {
			alignItems: "center",
			padding: 12,
			margin: 8,
			borderWidth: 2,
			borderRadius: 4,
			borderColor: colors.border,
		},
		checkbox: {
			width: 24,
			height: 24,
			borderRadius: 4,
			borderWidth: 2,
			borderColor: colors.border,
			alignItems: "center",
			justifyContent: "center",
			marginRight: 12,
		},
		emptyMembersMessage: {
			padding: 16,
			alignItems: "center",
			justifyContent: "center",
			width: "100%",
		},
		emptyMembersText: {
			fontSize: 14,
			color: colors.textSecondary,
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
			display: "flex",
			justifyContent: "center",
			alignItems: "center",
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
		paidTotalRow: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
		},
		paidTotalLabel: {
			fontSize: 16,
			color: colors.text,
		},
		paidTotalValue: {
			fontSize: 16,
			fontWeight: "bold",
			color: colors.primary,
		},
	});
