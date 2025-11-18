import { useTheme } from "@/theme/theme-provider";
import { ThemePallete } from "@/theme/types";
import { handleNumericInput } from "@/utils/helpers/form-helper-methods";
import { Member } from "@shared/api/types/members";
import { Product } from "@shared/api/types/receipts";
import { Check, RotateCcw } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

enum SplitMethod {
	PERCENTAGE = "percentage",
	QUANTITY = "quantity",
}

export interface MemberSplit {
	[memberId: string]: {
		percentage: number;
		quantity: number;
	};
}

interface ProductSplitModalProps {
	visible: boolean;
	product: Product | null;
	members: Member[];
	initialSplit: MemberSplit;
	onClose: () => void;
	onSave: (splitData: MemberSplit) => void;
}

export default function ProductSplitModal({ visible, product, members, initialSplit, onClose, onSave }: ProductSplitModalProps) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [splitMethod, setSplitMethod] = useState<SplitMethod>(SplitMethod.PERCENTAGE);
	const [tempSplit, setTempSplit] = useState<MemberSplit>({});

	const [wasManuallyEdited, setWasManuallyEdited] = useState(false);

	const [editingValues, setEditingValues] = useState<{
		[memberId: string]: { percentageText: string; quantityText: string };
	}>({});

	useEffect(() => {
		if (visible && product) {
			setTempSplit(initialSplit);

			const hasInitialData = Object.keys(initialSplit).length > 0;
			setWasManuallyEdited(hasInitialData);
			const newEditingValues: any = {};
			Object.keys(initialSplit).forEach((id) => {
				newEditingValues[id] = {
					percentageText: initialSplit[id].percentage.toFixed(2),
					quantityText: initialSplit[id].quantity.toFixed(2),
				};
			});
			setEditingValues(newEditingValues);
		}
	}, [visible, product]);

	const handlePercentageChange = (memberId: string, value: string) => {
		setWasManuallyEdited(true);

		if (value === "") {
			const newSplit = { ...tempSplit };
			newSplit[memberId] = { percentage: 0, quantity: 0 };
			setTempSplit(newSplit);
			setEditingValues({
				...editingValues,
				[memberId]: {
					percentageText: "",
					quantityText: "0.00",
				},
			});
			return;
		}

		const numValue = parseFloat(value);
		if (isNaN(numValue) && value !== ".") return;

		const validValue = isNaN(numValue) ? 0 : numValue;

		const roundedValue = Math.round(validValue * 100) / 100;

		const currentTotal = Object.entries(tempSplit)
			.filter(([id]) => id !== memberId)
			.reduce((sum, [, data]) => {
				return sum + Math.round(data.percentage * 100) / 100;
			}, 0);

		const roundedTotal = Math.round(currentTotal * 100) / 100;
		const maxAllowed = Math.round((100 - roundedTotal) * 100) / 100;

		if (roundedValue > maxAllowed + 0.005) {
			Alert.alert(
				"Błąd",
				`Maksymalny procent: ${maxAllowed.toLocaleString("pl-PL", {
					minimumFractionDigits: 2,
					maximumFractionDigits: 2,
				})}%`
			);
			return;
		}

		const quantity = (roundedValue / 100) * product!.quantity;
		const roundedQuantity = Math.round(quantity * 100) / 100;

		const newSplit = { ...tempSplit };
		newSplit[memberId] = { percentage: roundedValue, quantity: roundedQuantity };

		setTempSplit(newSplit);
		setEditingValues({
			...editingValues,
			[memberId]: {
				percentageText: value,
				quantityText: roundedQuantity.toFixed(2),
			},
		});
	};

	const handleQuantityChange = (memberId: string, value: string) => {
		setWasManuallyEdited(true);

		if (value === "") {
			const newSplit = { ...tempSplit };
			newSplit[memberId] = { percentage: 0, quantity: 0 };
			setTempSplit(newSplit);
			setEditingValues({
				...editingValues,
				[memberId]: {
					percentageText: "0.00",
					quantityText: "",
				},
			});
			return;
		}

		const numValue = parseFloat(value);
		if (isNaN(numValue) && value !== ".") return;

		const validValue = isNaN(numValue) ? 0 : numValue;

		const roundedValue = Math.round(validValue * 100) / 100;

		const currentTotal = Object.entries(tempSplit)
			.filter(([id]) => id !== memberId)
			.reduce((sum, [, data]) => {
				return sum + Math.round(data.quantity * 100) / 100;
			}, 0);

		const roundedTotal = Math.round(currentTotal * 100) / 100;
		const maxAllowed = Math.round((product!.quantity - roundedTotal) * 100) / 100;

		if (roundedValue > maxAllowed + 0.005) {
			Alert.alert("Błąd", `Maksymalna ilość: ${maxAllowed.toFixed(2)}`);
			return;
		}

		const percentage = (roundedValue / product!.quantity) * 100;
		const roundedPercentage = Math.round(percentage * 100) / 100;

		const newSplit = { ...tempSplit };
		newSplit[memberId] = { percentage: roundedPercentage, quantity: roundedValue };

		setTempSplit(newSplit);
		setEditingValues({
			...editingValues,
			[memberId]: {
				percentageText: roundedPercentage.toFixed(2),
				quantityText: value,
			},
		});
	};

	const toggleMember = (memberId: string) => {
		if (!product) return;

		if (tempSplit[memberId] !== undefined) {
			const newSplit = { ...tempSplit };
			delete newSplit[memberId];

			const newEditingValues = { ...editingValues };
			delete newEditingValues[memberId];

			const remainingMembers = Object.keys(newSplit);

			if (remainingMembers.length === 0) {
				setWasManuallyEdited(false);
				setEditingValues({});
				setTempSplit({});
			} else if (wasManuallyEdited) {
				const assignedPercentage = Object.values(newSplit).reduce((sum, data) => sum + data.percentage, 0);
				const assignedQuantity = Object.values(newSplit).reduce((sum, data) => sum + data.quantity, 0);

				const remainingPercentage = Math.max(0, Math.round((100 - assignedPercentage) * 100) / 100);
				const remainingQuantity = Math.max(0, Math.round((product.quantity - assignedQuantity) * 100) / 100);

				const firstMemberId = remainingMembers[0];
				newSplit[firstMemberId].percentage = Math.round((newSplit[firstMemberId].percentage + remainingPercentage) * 100) / 100;
				newSplit[firstMemberId].quantity = Math.round((newSplit[firstMemberId].quantity + remainingQuantity) * 100) / 100;

				newEditingValues[firstMemberId] = {
					percentageText: newSplit[firstMemberId].percentage.toFixed(2),
					quantityText: newSplit[firstMemberId].quantity.toFixed(2),
				};

				setEditingValues(newEditingValues);
				setTempSplit(newSplit);
			} else {
				setEditingValues(newEditingValues);
				setTempSplit(newSplit);
			}
		} else {
			const newSplit = { ...tempSplit };

			if (wasManuallyEdited) {
				const assignedPercentage = Object.values(newSplit).reduce((sum, data) => sum + data.percentage, 0);
				const assignedQuantity = Object.values(newSplit).reduce((sum, data) => sum + data.quantity, 0);

				const remainingPercentage = Math.max(0, Math.round((100 - assignedPercentage) * 100) / 100);
				const remainingQuantity = Math.max(0, Math.round((product.quantity - assignedQuantity) * 100) / 100);

				newSplit[memberId] = {
					percentage: remainingPercentage,
					quantity: remainingQuantity,
				};

				setEditingValues({
					...editingValues,
					[memberId]: {
						percentageText: remainingPercentage.toFixed(2),
						quantityText: remainingQuantity.toFixed(2),
					},
				});
			} else {
				newSplit[memberId] = { percentage: 0, quantity: 0 };

				const allMembers = Object.keys(newSplit);
				const percentagePerPerson = Math.round((100 / allMembers.length) * 100) / 100;
				const quantityPerPerson = Math.round((product.quantity / allMembers.length) * 100) / 100;

				const newEditingValues = { ...editingValues };

				allMembers.forEach((id, index) => {
					if (index === allMembers.length - 1) {
						const assignedPercentage = percentagePerPerson * (allMembers.length - 1);
						const assignedQuantity = quantityPerPerson * (allMembers.length - 1);

						const finalPercentage = Math.round((100 - assignedPercentage) * 100) / 100;
						const finalQuantity = Math.round((product.quantity - assignedQuantity) * 100) / 100;

						newSplit[id] = {
							percentage: finalPercentage,
							quantity: finalQuantity,
						};

						newEditingValues[id] = {
							percentageText: finalPercentage.toFixed(2),
							quantityText: finalQuantity.toFixed(2),
						};
					} else {
						newSplit[id] = {
							percentage: percentagePerPerson,
							quantity: quantityPerPerson,
						};

						newEditingValues[id] = {
							percentageText: percentagePerPerson.toFixed(2),
							quantityText: quantityPerPerson.toFixed(2),
						};
					}
				});

				setEditingValues(newEditingValues);
			}

			setTempSplit(newSplit);
		}
	};

	const handleReset = () => {
		setTempSplit({});
		setEditingValues({});
		setWasManuallyEdited(false);
	};

	const handleSave = () => {
		onSave(tempSplit);
		onClose();
	};

	const getTotalPercentage = () => {
		const total = Object.values(tempSplit).reduce((sum, data) => sum + data.percentage, 0);
		return Math.round(total * 100) / 100;
	};

	const getTotalQuantity = () => {
		const total = Object.values(tempSplit).reduce((sum, data) => sum + data.quantity, 0);
		return Math.round(total * 100) / 100;
	};

	if (!product) return null;

	return (
		<Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
			<View style={styles.modalOverlay}>
				<View style={styles.modalContainer}>
					<View style={styles.modalHeader}>
						<View>
							<Text style={styles.modalTitle}>{product.name}</Text>
							<Text style={styles.modalSubtitle}>Ilość: {product.quantity.toFixed(2)} szt.</Text>
						</View>
						<TouchableOpacity onPress={onClose}>
							<Text style={styles.closeButton}>✕</Text>
						</TouchableOpacity>
					</View>

					<View style={styles.sectionHeader}>
						<Text style={styles.modalSectionTitle}>Wybierz sposób podziału pozycji paragonu</Text>
					</View>

					<View style={styles.switchContainer}>
						<TouchableOpacity
							style={[styles.switchOption, splitMethod === SplitMethod.PERCENTAGE && styles.switchOptionActive]}
							onPress={() => setSplitMethod(SplitMethod.PERCENTAGE)}
						>
							<Text style={[styles.switchText, splitMethod === SplitMethod.PERCENTAGE && styles.switchTextActive]}>Procentowy</Text>
						</TouchableOpacity>
						<TouchableOpacity
							style={[styles.switchOption, splitMethod === SplitMethod.QUANTITY && styles.switchOptionActive]}
							onPress={() => setSplitMethod(SplitMethod.QUANTITY)}
						>
							<Text style={[styles.switchText, splitMethod === SplitMethod.QUANTITY && styles.switchTextActive]}>Sztuki</Text>
						</TouchableOpacity>
					</View>

					<ScrollView style={styles.modalContent}>
						<Text style={styles.modalSectionTitle}>Wybierz uczestników i określ podział:</Text>

						{members.map((member) => {
							const isSelected = tempSplit[member.id] !== undefined;
							const data = tempSplit[member.id] || { percentage: 0, quantity: 0 };
							const editingData = editingValues[member.id] || {
								percentageText: "0.00",
								quantityText: "0.00",
							};

							return (
								<View key={member.id} style={styles.memberRow}>
									<TouchableOpacity style={styles.memberCheckbox} onPress={() => toggleMember(member.id)}>
										<View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
											{isSelected && <Check color="#FFFFFF" size={16} />}
										</View>
										<Text style={styles.memberName}>
											{member.first_name} {member.last_name}
										</Text>
									</TouchableOpacity>

									{isSelected && (
										<View style={styles.inputContainer}>
											{splitMethod === SplitMethod.PERCENTAGE ? (
												<View style={styles.inputGroup}>
													<TextInput
														style={styles.input}
														value={handleNumericInput(editingData.percentageText?.toString() || "")}
														onChangeText={(value) => handlePercentageChange(member.id, value)}
														onBlur={() => {
															setEditingValues({
																...editingValues,
																[member.id]: {
																	...editingValues[member.id],
																	percentageText: data.percentage.toFixed(2),
																},
															});
														}}
														keyboardType="decimal-pad"
														placeholder="0,00"
														placeholderTextColor={colors.placeholder}
													/>
													<Text style={styles.inputUnit}>%</Text>
												</View>
											) : (
												<View style={styles.inputGroup}>
													<TextInput
														style={styles.input}
														value={handleNumericInput(editingData.quantityText?.toString() || "")}
														onChangeText={(value) => handleQuantityChange(member.id, value)}
														onBlur={() => {
															setEditingValues({
																...editingValues,
																[member.id]: {
																	...editingValues[member.id],
																	quantityText: data.quantity.toFixed(2),
																},
															});
														}}
														keyboardType="decimal-pad"
														placeholder="0.00"
														placeholderTextColor={colors.placeholder}
													/>
													<Text style={styles.inputUnit}>szt.</Text>
												</View>
											)}
										</View>
									)}
								</View>
							);
						})}

						<View style={styles.modalSummary}>
							<View style={styles.summaryRow}>
								<Text style={styles.modalSummaryLabel}>Przypisano:</Text>
								<Text style={styles.modalSummaryValue}>
									{splitMethod === SplitMethod.PERCENTAGE
										? `${getTotalPercentage().toLocaleString("pl-PL", {
												minimumFractionDigits: 2,
												maximumFractionDigits: 2,
										  })}%`
										: `${getTotalQuantity().toLocaleString("pl-PL", {
												minimumFractionDigits: 2,
												maximumFractionDigits: 2,
										  })} szt.`}
								</Text>
							</View>
						</View>

						<TouchableOpacity style={styles.resetButton} onPress={handleReset}>
							<RotateCcw color={colors.error} size={18} />
							<Text style={styles.resetButtonText}>Resetuj podział</Text>
						</TouchableOpacity>
					</ScrollView>

					<View style={styles.modalFooter}>
						<TouchableOpacity style={styles.modalCancelButton} onPress={onClose}>
							<Text style={styles.modalCancelText}>Anuluj</Text>
						</TouchableOpacity>

						<TouchableOpacity style={styles.modalSaveButton} onPress={handleSave}>
							<Text style={styles.modalSaveText}>Zapisz</Text>
						</TouchableOpacity>
					</View>
				</View>
			</View>
		</Modal>
	);
}

const makeStyles = (colors: ThemePallete) =>
	StyleSheet.create({
		modalOverlay: {
			flex: 1,
			backgroundColor: "rgba(0, 0, 0, 0.5)",
			justifyContent: "flex-end",
		},
		modalContainer: {
			backgroundColor: colors.background,
			borderTopLeftRadius: 20,
			borderTopRightRadius: 20,
			maxHeight: "90%",
		},
		modalHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "flex-start",
			padding: 20,
			borderBottomWidth: 1,
			borderBottomColor: colors.border,
		},
		modalTitle: {
			fontSize: 20,
			fontWeight: "600",
			color: colors.text,
		},
		modalSubtitle: {
			fontSize: 14,
			color: colors.textSecondary,
			marginTop: 4,
		},
		closeButton: {
			fontSize: 24,
			color: colors.textSecondary,
		},
		sectionHeader: {
			paddingHorizontal: 20,
			paddingTop: 16,
			paddingBottom: 8,
		},
		switchContainer: {
			flexDirection: "row",
			marginHorizontal: 16,
			marginBottom: 8,
			backgroundColor: colors.background,
			borderRadius: 8,
			padding: 4,
			borderWidth: 1,
			borderColor: colors.border,
		},
		switchOption: {
			flex: 1,
			paddingVertical: 8,
			alignItems: "center",
			borderRadius: 6,
		},
		switchOptionActive: {
			backgroundColor: colors.primary,
		},
		switchText: {
			fontSize: 14,
			fontWeight: "600",
			color: colors.text,
		},
		switchTextActive: {
			color: colors.onPrimary,
		},
		modalContent: {
			padding: 20,
		},
		modalSectionTitle: {
			fontSize: 14,
			fontWeight: "600",
			color: colors.textSecondary,
			marginBottom: 16,
		},
		memberRow: {
			marginBottom: 16,
		},
		memberCheckbox: {
			flexDirection: "row",
			alignItems: "center",
			marginBottom: 8,
		},
		checkbox: {
			width: 24,
			height: 24,
			borderRadius: 6,
			borderWidth: 2,
			borderColor: colors.border,
			justifyContent: "center",
			alignItems: "center",
			marginRight: 12,
		},
		checkboxChecked: {
			backgroundColor: colors.primary,
			borderColor: colors.primary,
		},
		memberName: {
			fontSize: 16,
			color: colors.text,
		},
		inputContainer: {
			marginLeft: 36,
		},
		inputGroup: {
			flexDirection: "row",
			alignItems: "center",
			borderWidth: 1,
			borderColor: colors.primary,
			borderRadius: 8,
			backgroundColor: colors.background,
			paddingRight: 12,
		},
		input: {
			flex: 1,
			height: 44,
			paddingHorizontal: 12,
			fontSize: 16,
			color: colors.text,
		},
		inputUnit: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.textSecondary,
			minWidth: 40,
			textAlign: "right",
		},
		modalSummary: {
			backgroundColor: colors.background,
			borderRadius: 8,
			padding: 16,
			marginTop: 16,
			borderWidth: 1,
			borderColor: colors.border,
		},
		summaryRow: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
		},
		modalSummaryLabel: {
			fontSize: 16,
			fontWeight: "500",
			color: colors.textSecondary,
		},
		modalSummaryValue: {
			fontSize: 18,
			fontWeight: "700",
			color: colors.text,
		},
		resetButton: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			gap: 8,
			marginTop: 16,
			paddingVertical: 12,
			paddingHorizontal: 16,
			borderRadius: 8,
			borderWidth: 1,
			borderColor: colors.error,
			backgroundColor: colors.background,
		},
		resetButtonText: {
			fontSize: 14,
			fontWeight: "600",
			color: colors.error,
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
			borderWidth: 1,
			borderColor: colors.border,
		},
		modalCancelText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
		},
		modalSaveButton: {
			flex: 1,
			height: 48,
			backgroundColor: colors.primary,
			borderRadius: 8,
			justifyContent: "center",
			alignItems: "center",
		},
		modalSaveText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
	});
