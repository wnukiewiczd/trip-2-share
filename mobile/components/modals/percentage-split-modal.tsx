import { useTheme } from "@/theme/theme-provider";
import { ThemePallete } from "@/theme/types";
import { handleNumericInput, parseNumberToDB } from "@/utils/helpers/form-helper-methods";
import { Member } from "@shared/api/types/members";
import { RotateCcw } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

interface PercentageSplitData {
	[memberId: string]: number;
}

interface PercentageSplitModalProps {
	visible: boolean;
	members: Member[];
	totalAmount: number;
	initialPercentages: PercentageSplitData;
	onClose: () => void;
	onSave: (percentages: PercentageSplitData) => void;
}

export default function PercentageSplitModal({
	visible,
	members,
	totalAmount,
	initialPercentages,
	onClose,
	onSave,
}: PercentageSplitModalProps) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [percentages, setPercentages] = useState<PercentageSplitData>({});
	const [editingValues, setEditingValues] = useState<{ [memberId: string]: string }>({});

	useEffect(() => {
		if (visible) {
			setPercentages(initialPercentages);

			const newEditingValues: { [memberId: string]: string } = {};
			Object.entries(initialPercentages).forEach(([id, percentage]) => {
				newEditingValues[id] = percentage.toFixed(2);
			});
			setEditingValues(newEditingValues);
		}
	}, [visible, initialPercentages]);

	const handlePercentageChange = (memberId: string, value: string) => {
		const formattedValue = handleNumericInput(value);

		if (formattedValue === "") {
			setPercentages({ ...percentages, [memberId]: 0 });
			setEditingValues({ ...editingValues, [memberId]: "" });
			return;
		}

		const numValue = parseNumberToDB(formattedValue);

		setPercentages({ ...percentages, [memberId]: numValue });
		setEditingValues({ ...editingValues, [memberId]: formattedValue });
	};

	const handleReset = () => {
		const equalPercentage = Math.round((100 / members.length) * 100) / 100;
		const newPercentages: PercentageSplitData = {};
		const newEditingValues: { [memberId: string]: string } = {};

		members.forEach((member, index) => {
			if (index === members.length - 1) {
				const assignedPercentage = equalPercentage * (members.length - 1);
				const finalPercentage = Math.round((100 - assignedPercentage) * 100) / 100;
				newPercentages[member.id] = finalPercentage;
				newEditingValues[member.id] = finalPercentage.toFixed(2);
			} else {
				newPercentages[member.id] = equalPercentage;
				newEditingValues[member.id] = equalPercentage.toFixed(2);
			}
		});

		setPercentages(newPercentages);
		setEditingValues(newEditingValues);
	};

	const handleSave = () => {
		onSave(percentages);
		onClose();
	};

	const getTotalPercentage = () => {
		const total = Object.values(percentages).reduce((sum, percentage) => sum + percentage, 0);
		return Math.round(total * 100) / 100;
	};

	const totalPercentage = getTotalPercentage();
	const isValid = Math.abs(totalPercentage - 100) < 0.01;

	return (
		<Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
			<View style={styles.modalOverlay}>
				<View style={styles.modalContainer}>
					<View style={styles.modalHeader}>
						<View>
							<Text style={styles.modalTitle}>Podział procentowy</Text>
							<Text style={styles.modalSubtitle}>
								Całkowita kwota:{" "}
								{totalAmount.toLocaleString("pl-PL", {
									minimumFractionDigits: 2,
									maximumFractionDigits: 2,
								})}{" "}
								zł
							</Text>
						</View>
						<TouchableOpacity onPress={onClose}>
							<Text style={styles.closeButton}>✕</Text>
						</TouchableOpacity>
					</View>

					<ScrollView style={styles.modalContent}>
						<Text style={styles.modalSectionTitle}>Określ procent dla każdego uczestnika:</Text>

						{members.map((member) => {
							const percentage = percentages[member.id] || 0;
							const amount = (percentage / 100) * totalAmount;
							const editingValue = editingValues[member.id] || "0.00";

							return (
								<View key={member.id} style={styles.memberRow}>
									<View style={styles.memberInfo}>
										<Text style={styles.memberName}>
											{member.first_name} {member.last_name}
										</Text>
										<Text style={styles.memberAmount}>
											{amount.toLocaleString("pl-PL", {
												minimumFractionDigits: 2,
												maximumFractionDigits: 2,
											})}{" "}
											zł
										</Text>
									</View>

									<View style={styles.inputGroup}>
										<TextInput
											style={styles.input}
											value={editingValue}
											onChangeText={(value) => handlePercentageChange(member.id, value)}
											onBlur={() => {
												const formatted = percentage.toFixed(2).replace(".", ",");
												setEditingValues({
													...editingValues,
													[member.id]: formatted,
												});
											}}
											keyboardType="decimal-pad"
											placeholder="0,00"
											placeholderTextColor={colors.placeholder}
										/>

										<Text style={styles.inputUnit}>%</Text>
									</View>
								</View>
							);
						})}

						<View style={[styles.modalSummary, !isValid && styles.modalSummaryError]}>
							<View style={styles.summaryRow}>
								<Text style={styles.modalSummaryLabel}>Suma procentów:</Text>
								<Text style={[styles.modalSummaryValue, !isValid && styles.summaryError]}>
									{totalPercentage.toLocaleString("pl-PL", {
										minimumFractionDigits: 2,
										maximumFractionDigits: 2,
									})}
									%
								</Text>
							</View>
							{!isValid && <Text style={styles.errorText}>Suma musi wynosić dokładnie 100,00% aby zapisać</Text>}
						</View>

						<TouchableOpacity style={styles.resetButton} onPress={handleReset}>
							<RotateCcw color={colors.error} size={18} />
							<Text style={styles.resetButtonText}>Resetuj do równego podziału</Text>
						</TouchableOpacity>
					</ScrollView>

					<View style={styles.modalFooter}>
						<TouchableOpacity style={styles.modalCancelButton} onPress={onClose}>
							<Text style={styles.modalCancelText}>Anuluj</Text>
						</TouchableOpacity>

						<TouchableOpacity
							style={[styles.modalSaveButton, !isValid && styles.modalSaveButtonDisabled]}
							onPress={handleSave}
							disabled={!isValid}
						>
							<Text style={[styles.modalSaveText, !isValid && styles.modalSaveTextDisabled]}>Zapisz</Text>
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
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: 16,
			paddingBottom: 16,
			borderBottomWidth: 1,
			borderBottomColor: colors.border,
		},
		memberInfo: {
			flex: 1,
			marginRight: 12,
		},
		memberName: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 4,
		},
		memberAmount: {
			fontSize: 14,
			color: colors.success,
			fontWeight: "500",
		},
		inputGroup: {
			flexDirection: "row",
			alignItems: "center",
			borderWidth: 1,
			borderColor: colors.primary,
			borderRadius: 8,
			backgroundColor: colors.background,
			paddingRight: 12,
			width: 120,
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
			minWidth: 20,
			textAlign: "right",
		},
		modalSummary: {
			backgroundColor: colors.background,
			borderRadius: 8,
			padding: 16,
			marginTop: 16,
			borderWidth: 2,
			borderColor: colors.success,
		},
		modalSummaryError: {
			borderColor: colors.error,
			backgroundColor: colors.error + "10",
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
			color: colors.success,
		},
		summaryError: {
			color: colors.error,
		},
		errorText: {
			fontSize: 12,
			color: colors.error,
			marginTop: 8,
			fontWeight: "500",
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
		modalSaveButtonDisabled: {
			backgroundColor: colors.disabled,
			opacity: 0.5,
		},
		modalSaveText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
		modalSaveTextDisabled: {
			color: colors.textSecondary,
		},
	});
