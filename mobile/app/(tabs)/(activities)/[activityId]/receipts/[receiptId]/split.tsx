import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, FlatList, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Check } from "lucide-react-native";

interface Participant {
	id: string;
	name: string;
}

interface Product {
	id: string;
	name: string;
	quantity: number;
	price: number;
	totalPrice: number;
}

interface ProductSplitData {
	[participantId: string]: number; // participant ID -> quantity
}

interface SplitData {
	[productId: string]: ProductSplitData;
}

export default function SplitCosts() {
	const router = useRouter();
	const { id: activityId, receiptId } = useLocalSearchParams();

	// Mock participants
	const participants: Participant[] = [
		{ id: "1", name: "Jan Kowalski" },
		{ id: "2", name: "Anna Nowak" },
		{ id: "3", name: "Piotr Wiśniewski" },
		{ id: "4", name: "Maria Dąbrowska" },
	];

	// Mock products
	const products: Product[] = [
		{ id: "1", name: "Mleko 2%", quantity: 2, price: 3.49, totalPrice: 6.98 },
		{ id: "2", name: "Chleb pszenny", quantity: 1, price: 4.5, totalPrice: 4.5 },
		{ id: "3", name: "Masło extra", quantity: 1, price: 8.99, totalPrice: 8.99 },
		{ id: "4", name: "Ser żółty", quantity: 1, price: 12.5, totalPrice: 12.5 },
		{ id: "5", name: "Pomidory", quantity: 1, price: 5.99, totalPrice: 5.99 },
	];

	const totalAmount = products.reduce((sum, p) => sum + p.totalPrice, 0);

	// Split data: { productId: { participantId: quantity } }
	const [splitData, setSplitData] = useState<SplitData>({});

	// Modal state
	const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
	const [tempSplit, setTempSplit] = useState<ProductSplitData>({});

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("pl-PL", {
			style: "currency",
			currency: "PLN",
		}).format(amount);
	};

	const calculateParticipantTotal = (participantId: string): number => {
		let total = 0;
		products.forEach((product) => {
			const productSplit = splitData[product.id] || {};
			const quantity = productSplit[participantId] || 0;
			if (quantity > 0) {
				total += (product.price / product.quantity) * quantity;
			}
		});
		return total;
	};

	const isProductFullySplit = (productId: string): boolean => {
		const product = products.find((p) => p.id === productId);
		if (!product) return false;

		const productSplit = splitData[productId] || {};
		const assignedQty = Object.values(productSplit).reduce((sum, qty) => sum + qty, 0);
		return assignedQty === product.quantity;
	};

	const getAssignedQuantity = (productId: string): number => {
		const productSplit = splitData[productId] || {};
		return Object.values(productSplit).reduce((sum, qty) => sum + qty, 0);
	};

	const openSplitModal = (product: Product) => {
		setSelectedProduct(product);
		setTempSplit(splitData[product.id] || {});
	};

	const closeSplitModal = () => {
		setSelectedProduct(null);
		setTempSplit({});
	};

	const handleQuantityChange = (participantId: string, value: string) => {
		const numValue = parseFloat(value) || 0;
		const product = selectedProduct!;

		const currentAssigned = Object.entries(tempSplit)
			.filter(([id]) => id !== participantId)
			.reduce((sum, [, qty]) => sum + qty, 0);

		const maxAllowed = product.quantity - currentAssigned;

		if (numValue > maxAllowed) {
			Alert.alert("Błąd", `Maksymalna ilość: ${maxAllowed}`);
			return;
		}

		if (numValue === 0) {
			const newSplit = { ...tempSplit };
			delete newSplit[participantId];
			setTempSplit(newSplit);
		} else {
			setTempSplit({ ...tempSplit, [participantId]: numValue });
		}
	};

	const toggleParticipant = (participantId: string) => {
		if (tempSplit[participantId] !== undefined) {
			const newSplit = { ...tempSplit };
			delete newSplit[participantId];
			setTempSplit(newSplit);
		} else {
			const product = selectedProduct!;
			const currentAssigned = Object.values(tempSplit).reduce((sum, qty) => sum + qty, 0);
			const remaining = product.quantity - currentAssigned;

			if (remaining > 0) {
				setTempSplit({ ...tempSplit, [participantId]: remaining });
			} else {
				Alert.alert("Błąd", "Cała ilość została już przypisana");
			}
		}
	};

	const saveSplit = () => {
		if (!selectedProduct) return;

		setSplitData({ ...splitData, [selectedProduct.id]: tempSplit });
		closeSplitModal();
	};

	const handleSaveAll = () => {
		// Sprawdź czy wszystkie produkty są podzielone
		const allSplit = products.every((product) => isProductFullySplit(product.id));

		if (!allSplit) {
			Alert.alert("Uwaga", "Nie wszystkie produkty zostały podzielone. Czy chcesz kontynuować?", [
				{ text: "Anuluj", style: "cancel" },
				{ text: "Zapisz", onPress: () => saveAndNavigate() },
			]);
		} else {
			saveAndNavigate();
		}
	};

	const saveAndNavigate = () => {
		console.log("Saved split data:", splitData);
		Alert.alert("Sukces", "Podział kosztów został zapisany", [{ text: "OK", onPress: () => router.back() }]);
	};

	const renderProduct = ({ item }: { item: Product }) => {
		const isSplit = isProductFullySplit(item.id);
		const assigned = getAssignedQuantity(item.id);

		return (
			<TouchableOpacity
				style={[styles.productCard, isSplit && styles.productCardComplete]}
				onPress={() => openSplitModal(item)}
				activeOpacity={0.7}
			>
				<View style={styles.productHeader}>
					<Text style={styles.productName}>{item.name}</Text>
					{isSplit && (
						<View style={styles.checkIcon}>
							<Check color="#10B981" size={16} />
						</View>
					)}
				</View>

				<View style={styles.productDetails}>
					<Text style={styles.productQuantity}>
						{assigned} / {item.quantity} szt.
					</Text>
					<Text style={styles.productPrice}>{formatCurrency(item.totalPrice)}</Text>
				</View>

				{!isSplit && (
					<View style={styles.productWarning}>
						<Text style={styles.productWarningText}>Nie podzielono</Text>
					</View>
				)}
			</TouchableOpacity>
		);
	};

	const renderParticipantSummary = ({ item }: { item: Participant }) => {
		const total = calculateParticipantTotal(item.id);

		return (
			<View style={styles.summaryItem}>
				<View style={styles.summaryAvatar}>
					<Text style={styles.summaryAvatarText}>{item.name.charAt(0).toUpperCase()}</Text>
				</View>
				<Text style={styles.summaryName}>{item.name}</Text>
				<Text style={styles.summaryAmount}>{formatCurrency(total)}</Text>
			</View>
		);
	};

	return (
		<View style={styles.container}>
			{/* Header */}
			<View style={styles.header}>
				<TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
					<ArrowLeft color="#111827" size={24} />
				</TouchableOpacity>
				<Text style={styles.headerTitle}>Podziel koszty</Text>
				<View style={{ width: 24 }} />
			</View>

			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
				{/* Instructions */}
				<View style={styles.instructionsCard}>
					<Text style={styles.instructionsTitle}>Jak to działa?</Text>
					<Text style={styles.instructionsText}>Kliknij na produkt, wybierz uczestników i określ ilość dla każdego z nich.</Text>
				</View>

				{/* Products List */}
				<View style={styles.section}>
					<Text style={styles.sectionTitle}>Produkty do podziału</Text>
					<FlatList data={products} renderItem={renderProduct} keyExtractor={(item) => item.id} scrollEnabled={false} />
				</View>

				{/* Participants Summary */}
				<View style={styles.section}>
					<Text style={styles.sectionTitle}>Podsumowanie uczestników</Text>
					<FlatList data={participants} renderItem={renderParticipantSummary} keyExtractor={(item) => item.id} scrollEnabled={false} />
				</View>

				{/* Save Button */}
				<TouchableOpacity style={styles.saveButton} onPress={handleSaveAll}>
					<Text style={styles.saveButtonText}>Zapisz podział</Text>
				</TouchableOpacity>
			</ScrollView>

			{/* Split Modal */}
			<Modal visible={!!selectedProduct} animationType="slide" transparent={true} onRequestClose={closeSplitModal}>
				<View style={styles.modalOverlay}>
					<View style={styles.modalContainer}>
						<View style={styles.modalHeader}>
							<View>
								<Text style={styles.modalTitle}>{selectedProduct?.name}</Text>
								<Text style={styles.modalSubtitle}>Ilość: {selectedProduct?.quantity} szt.</Text>
							</View>
							<TouchableOpacity onPress={closeSplitModal}>
								<Text style={styles.closeButton}>✕</Text>
							</TouchableOpacity>
						</View>

						<ScrollView style={styles.modalContent}>
							<Text style={styles.modalSectionTitle}>Wybierz uczestników i określ ilość:</Text>

							{participants.map((participant) => {
								const isSelected = tempSplit[participant.id] !== undefined;
								const quantity = tempSplit[participant.id] || 0;

								return (
									<View key={participant.id} style={styles.participantRow}>
										<TouchableOpacity style={styles.participantCheckbox} onPress={() => toggleParticipant(participant.id)}>
											<View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
												{isSelected && <Check color="#FFFFFF" size={16} />}
											</View>
											<Text style={styles.participantName}>{participant.name}</Text>
										</TouchableOpacity>

										{isSelected && (
											<View style={styles.quantityInput}>
												<TextInput
													style={styles.input}
													value={quantity.toString()}
													onChangeText={(value) => handleQuantityChange(participant.id, value)}
													keyboardType="decimal-pad"
													placeholder="0"
												/>
												<Text style={styles.inputLabel}>szt.</Text>
											</View>
										)}
									</View>
								);
							})}

							{/* Summary */}
							<View style={styles.modalSummary}>
								<Text style={styles.modalSummaryLabel}>Przypisano:</Text>
								<Text style={styles.modalSummaryValue}>
									{Object.values(tempSplit).reduce((sum, qty) => sum + qty, 0)} / {selectedProduct?.quantity} szt.
								</Text>
							</View>
						</ScrollView>

						<View style={styles.modalFooter}>
							<TouchableOpacity style={styles.modalCancelButton} onPress={closeSplitModal}>
								<Text style={styles.modalCancelText}>Anuluj</Text>
							</TouchableOpacity>

							<TouchableOpacity style={styles.modalSaveButton} onPress={saveSplit}>
								<Text style={styles.modalSaveText}>Zapisz</Text>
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
	instructionsCard: {
		backgroundColor: "#EFF6FF",
		borderRadius: 12,
		padding: 16,
		marginBottom: 24,
		borderWidth: 1,
		borderColor: "#DBEAFE",
	},
	instructionsTitle: {
		fontSize: 16,
		fontWeight: "600",
		color: "#1E40AF",
		marginBottom: 8,
	},
	instructionsText: {
		fontSize: 14,
		color: "#1E40AF",
		lineHeight: 20,
	},
	section: {
		marginBottom: 24,
	},
	sectionTitle: {
		fontSize: 16,
		fontWeight: "600",
		color: "#111827",
		marginBottom: 12,
	},
	productCard: {
		backgroundColor: "#FFFFFF",
		borderRadius: 12,
		padding: 16,
		marginBottom: 12,
		borderWidth: 2,
		borderColor: "#E5E7EB",
	},
	productCardComplete: {
		borderColor: "#10B981",
		backgroundColor: "#F0FDF4",
	},
	productHeader: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: 8,
	},
	productName: {
		fontSize: 16,
		fontWeight: "600",
		color: "#111827",
		flex: 1,
	},
	checkIcon: {
		width: 24,
		height: 24,
		borderRadius: 12,
		backgroundColor: "#D1FAE5",
		justifyContent: "center",
		alignItems: "center",
	},
	productDetails: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
	},
	productQuantity: {
		fontSize: 14,
		color: "#6B7280",
	},
	productPrice: {
		fontSize: 14,
		fontWeight: "600",
		color: "#111827",
	},
	productWarning: {
		marginTop: 8,
		paddingTop: 8,
		borderTopWidth: 1,
		borderTopColor: "#FEE2E2",
	},
	productWarningText: {
		fontSize: 12,
		color: "#DC2626",
		fontWeight: "500",
	},
	summaryItem: {
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: "#FFFFFF",
		borderRadius: 12,
		padding: 16,
		marginBottom: 12,
		borderWidth: 1,
		borderColor: "#E5E7EB",
	},
	summaryAvatar: {
		width: 40,
		height: 40,
		borderRadius: 20,
		backgroundColor: "#10B981",
		justifyContent: "center",
		alignItems: "center",
		marginRight: 12,
	},
	summaryAvatarText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#FFFFFF",
	},
	summaryName: {
		flex: 1,
		fontSize: 16,
		color: "#111827",
	},
	summaryAmount: {
		fontSize: 16,
		fontWeight: "600",
		color: "#10B981",
	},
	saveButton: {
		height: 56,
		backgroundColor: "#10B981",
		borderRadius: 12,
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
		alignItems: "flex-start",
		padding: 20,
		borderBottomWidth: 1,
		borderBottomColor: "#E5E7EB",
	},
	modalTitle: {
		fontSize: 20,
		fontWeight: "600",
		color: "#111827",
	},
	modalSubtitle: {
		fontSize: 14,
		color: "#6B7280",
		marginTop: 4,
	},
	closeButton: {
		fontSize: 24,
		color: "#6B7280",
	},
	modalContent: {
		padding: 20,
	},
	modalSectionTitle: {
		fontSize: 14,
		fontWeight: "600",
		color: "#6B7280",
		marginBottom: 16,
	},
	participantRow: {
		marginBottom: 16,
	},
	participantCheckbox: {
		flexDirection: "row",
		alignItems: "center",
		marginBottom: 8,
	},
	checkbox: {
		width: 24,
		height: 24,
		borderRadius: 6,
		borderWidth: 2,
		borderColor: "#D1D5DB",
		justifyContent: "center",
		alignItems: "center",
		marginRight: 12,
	},
	checkboxChecked: {
		backgroundColor: "#10B981",
		borderColor: "#10B981",
	},
	participantName: {
		fontSize: 16,
		color: "#111827",
	},
	quantityInput: {
		flexDirection: "row",
		alignItems: "center",
		marginLeft: 36,
	},
	input: {
		width: 80,
		height: 44,
		borderWidth: 1,
		borderColor: "#D1D5DB",
		borderRadius: 8,
		paddingHorizontal: 12,
		fontSize: 16,
		color: "#111827",
		marginRight: 8,
	},
	inputLabel: {
		fontSize: 14,
		color: "#6B7280",
	},
	modalSummary: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		backgroundColor: "#F3F4F6",
		borderRadius: 8,
		padding: 16,
		marginTop: 16,
	},
	modalSummaryLabel: {
		fontSize: 16,
		fontWeight: "500",
		color: "#6B7280",
	},
	modalSummaryValue: {
		fontSize: 18,
		fontWeight: "700",
		color: "#111827",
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
	modalSaveButton: {
		flex: 1,
		height: 48,
		backgroundColor: "#10B981",
		borderRadius: 8,
		justifyContent: "center",
		alignItems: "center",
	},
	modalSaveText: {
		fontSize: 16,
		fontWeight: "600",
		color: "#FFFFFF",
	},
});
