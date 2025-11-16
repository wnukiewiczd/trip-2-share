import { useTheme } from "@/theme/theme-provider";
import { ThemePallete } from "@/theme/types";
import { Member } from "@shared/api/types/members";
import { Product } from "@shared/api/types/receipts";
import { Check } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

enum SplitMethod {
	PERCENTAGE = "percentage",
	QUANTITY = "quantity",
}

interface ParticipantSplit {
	[participantId: string]: {
		percentage: number;
		quantity: number;
	};
}

interface ProductSplitModalProps {
	visible: boolean;
	product: Product | null;
	participants: Member[];
	initialSplit: ParticipantSplit;
	onClose: () => void;
	onSave: (splitData: ParticipantSplit) => void;
}

export default function ProductSplitModal({ visible, product, participants, initialSplit, onClose, onSave }: ProductSplitModalProps) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [splitMethod, setSplitMethod] = useState<SplitMethod>(SplitMethod.PERCENTAGE);
	const [tempSplit, setTempSplit] = useState<ParticipantSplit>({});

	const [wasManuallyEdited, setWasManuallyEdited] = useState(false);

	const [editingValues, setEditingValues] = useState<{
		[participantId: string]: { percentageText: string; quantityText: string };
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

	const handlePercentageChange = (participantId: string, value: string) => {
		setWasManuallyEdited(true);

		if (value === "") {
			const newSplit = { ...tempSplit };
			newSplit[participantId] = { percentage: 0, quantity: 0 };
			setTempSplit(newSplit);
			setEditingValues({
				...editingValues,
				[participantId]: {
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
			.filter(([id]) => id !== participantId)
			.reduce((sum, [, data]) => {
				return sum + Math.round(data.percentage * 100) / 100;
			}, 0);

		const roundedTotal = Math.round(currentTotal * 100) / 100;
		const maxAllowed = Math.round((100 - roundedTotal) * 100) / 100;

		if (roundedValue > maxAllowed + 0.005) {
			Alert.alert("Błąd", `Maksymalny procent: ${maxAllowed.toFixed(2)}%`);
			return;
		}

		const quantity = (roundedValue / 100) * product!.quantity;
		const roundedQuantity = Math.round(quantity * 100) / 100;

		const newSplit = { ...tempSplit };
		newSplit[participantId] = { percentage: roundedValue, quantity: roundedQuantity };

		setTempSplit(newSplit);
		setEditingValues({
			...editingValues,
			[participantId]: {
				percentageText: value,
				quantityText: roundedQuantity.toFixed(2),
			},
		});
	};

	const handleQuantityChange = (participantId: string, value: string) => {
		setWasManuallyEdited(true);

		if (value === "") {
			const newSplit = { ...tempSplit };
			newSplit[participantId] = { percentage: 0, quantity: 0 };
			setTempSplit(newSplit);
			setEditingValues({
				...editingValues,
				[participantId]: {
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
			.filter(([id]) => id !== participantId)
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
		newSplit[participantId] = { percentage: roundedPercentage, quantity: roundedValue };

		setTempSplit(newSplit);
		setEditingValues({
			...editingValues,
			[participantId]: {
				percentageText: roundedPercentage.toFixed(2),
				quantityText: value,
			},
		});
	};

	const toggleParticipant = (participantId: string) => {
		if (!product) return;

		if (tempSplit[participantId] !== undefined) {
			const newSplit = { ...tempSplit };
			delete newSplit[participantId];

			const newEditingValues = { ...editingValues };
			delete newEditingValues[participantId];
			setEditingValues(newEditingValues);

			if (Object.keys(newSplit).length === 0) {
				setWasManuallyEdited(false);
			}

			setTempSplit(newSplit);
		} else {
			const newSplit = { ...tempSplit };

			if (wasManuallyEdited) {
				const assignedPercentage = Object.values(newSplit).reduce((sum, data) => sum + data.percentage, 0);
				const assignedQuantity = Object.values(newSplit).reduce((sum, data) => sum + data.quantity, 0);

				const remainingPercentage = Math.max(0, Math.round((100 - assignedPercentage) * 100) / 100);
				const remainingQuantity = Math.max(0, Math.round((product.quantity - assignedQuantity) * 100) / 100);

				newSplit[participantId] = {
					percentage: remainingPercentage,
					quantity: remainingQuantity,
				};

				setEditingValues({
					...editingValues,
					[participantId]: {
						percentageText: remainingPercentage.toFixed(2),
						quantityText: remainingQuantity.toFixed(2),
					},
				});
			} else {
				newSplit[participantId] = { percentage: 0, quantity: 0 };

				const allParticipants = Object.keys(newSplit);
				const percentagePerPerson = Math.round((100 / allParticipants.length) * 100) / 100;
				const quantityPerPerson = Math.round((product.quantity / allParticipants.length) * 100) / 100;

				const newEditingValues = { ...editingValues };

				allParticipants.forEach((id, index) => {
					if (index === allParticipants.length - 1) {
						const assignedPercentage = percentagePerPerson * (allParticipants.length - 1);
						const assignedQuantity = quantityPerPerson * (allParticipants.length - 1);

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
							<Text style={styles.modalSubtitle}>Ilość: {product.quantity} szt.</Text>
						</View>
						<TouchableOpacity onPress={onClose}>
							<Text style={styles.closeButton}>✕</Text>
						</TouchableOpacity>
					</View>

					<View style={styles.switchContainer}>
						<TouchableOpacity
							style={[styles.switchOption, splitMethod === SplitMethod.PERCENTAGE && styles.switchOptionActive]}
							onPress={() => setSplitMethod(SplitMethod.PERCENTAGE)}
						>
							<Text style={[styles.switchText, splitMethod === SplitMethod.PERCENTAGE && styles.switchTextActive]}>Procent</Text>
						</TouchableOpacity>
						<TouchableOpacity
							style={[styles.switchOption, splitMethod === SplitMethod.QUANTITY && styles.switchOptionActive]}
							onPress={() => setSplitMethod(SplitMethod.QUANTITY)}
						>
							<Text style={[styles.switchText, splitMethod === SplitMethod.QUANTITY && styles.switchTextActive]}>Ilość</Text>
						</TouchableOpacity>
					</View>

					<ScrollView style={styles.modalContent}>
						<Text style={styles.modalSectionTitle}>Wybierz uczestników i określ podział:</Text>

						{participants.map((participant) => {
							const isSelected = tempSplit[participant.id] !== undefined;
							const data = tempSplit[participant.id] || { percentage: 0, quantity: 0 };
							const editingData = editingValues[participant.id] || {
								percentageText: "0.00",
								quantityText: "0.00",
							};

							return (
								<View key={participant.id} style={styles.participantRow}>
									<TouchableOpacity style={styles.participantCheckbox} onPress={() => toggleParticipant(participant.id)}>
										<View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
											{isSelected && <Check color="#FFFFFF" size={16} />}
										</View>
										<Text style={styles.participantName}>
											{participant.first_name} {participant.last_name}
										</Text>
									</TouchableOpacity>

									{isSelected && (
										<View style={styles.inputContainer}>
											<View style={styles.inputGroup}>
												<TextInput
													style={[styles.input, splitMethod === SplitMethod.PERCENTAGE ? styles.inputEditable : styles.inputDisabled]}
													value={editingData.percentageText}
													onChangeText={(value) => handlePercentageChange(participant.id, value)}
													onBlur={() => {
														setEditingValues({
															...editingValues,
															[participant.id]: {
																...editingValues[participant.id],
																percentageText: data.percentage.toFixed(2),
															},
														});
													}}
													keyboardType="decimal-pad"
													editable={splitMethod === SplitMethod.PERCENTAGE}
													placeholder="0.00"
													placeholderTextColor={colors.placeholder}
												/>
												<Text style={styles.inputLabel}>%</Text>
											</View>
											<View style={styles.inputGroup}>
												<TextInput
													style={[styles.input, splitMethod === SplitMethod.QUANTITY ? styles.inputEditable : styles.inputDisabled]}
													value={editingData.quantityText}
													onChangeText={(value) => handleQuantityChange(participant.id, value)}
													onBlur={() => {
														setEditingValues({
															...editingValues,
															[participant.id]: {
																...editingValues[participant.id],
																quantityText: data.quantity.toFixed(2),
															},
														});
													}}
													keyboardType="decimal-pad"
													editable={splitMethod === SplitMethod.QUANTITY}
													placeholder="0.00"
													placeholderTextColor={colors.placeholder}
												/>
												<Text style={styles.inputLabel}>szt.</Text>
											</View>
										</View>
									)}
								</View>
							);
						})}

						<View style={styles.modalSummary}>
							<View style={styles.summaryRow}>
								<Text style={styles.modalSummaryLabel}>Przypisano:</Text>
								<Text style={styles.modalSummaryValue}>
									{getTotalPercentage().toFixed(2)}% / {getTotalQuantity().toFixed(2)} szt.
								</Text>
							</View>
							<View style={styles.summaryRow}>
								<Text style={styles.modalSummaryLabel}>Pozostało:</Text>
								<Text style={styles.modalSummaryValue}>
									{(100 - getTotalPercentage()).toFixed(2)}% / {(product.quantity - getTotalQuantity()).toFixed(2)} szt.
								</Text>
							</View>
						</View>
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
		switchContainer: {
			flexDirection: "row",
			margin: 16,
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
			borderColor: colors.border,
			justifyContent: "center",
			alignItems: "center",
			marginRight: 12,
		},
		checkboxChecked: {
			backgroundColor: colors.primary,
			borderColor: colors.primary,
		},
		participantName: {
			fontSize: 16,
			color: colors.text,
		},
		inputContainer: {
			flexDirection: "row",
			marginLeft: 36,
			gap: 12,
		},
		inputGroup: {
			flexDirection: "row",
			alignItems: "center",
			flex: 1,
		},
		input: {
			flex: 1,
			height: 44,
			borderWidth: 1,
			borderRadius: 8,
			paddingHorizontal: 12,
			fontSize: 16,
			color: colors.text,
			marginRight: 8,
		},
		inputEditable: {
			borderColor: colors.primary,
			backgroundColor: colors.background,
		},
		inputDisabled: {
			borderColor: colors.border,
			backgroundColor: colors.disabled,
			color: colors.textSecondary,
		},
		inputLabel: {
			fontSize: 14,
			color: colors.textSecondary,
			minWidth: 30,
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
			marginBottom: 8,
		},
		modalSummaryLabel: {
			fontSize: 16,
			fontWeight: "500",
			color: colors.textSecondary,
		},
		modalSummaryValue: {
			fontSize: 16,
			fontWeight: "700",
			color: colors.text,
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
