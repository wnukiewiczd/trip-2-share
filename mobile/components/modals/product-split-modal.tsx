import AssignedSplitDisplay from "@/components/common/assigned-split-display";
import MemberNameDisplay from "@/components/common/member-name-display";
import { useTheme } from "@/theme/theme-provider";
import { ThemePallete } from "@/theme/types";
import { handleNumericInput, parseNumberToDB } from "@/utils/helpers/form-helper-methods";
import { Member } from "@shared/api/types/members";
import { Product } from "@shared/api/types/receipts";
import { SplitMethod } from "@shared/api/types/splits";
import { Check, Eraser, RotateCcw, Users } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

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
	initialSplitMethod: SplitMethod;
	initialSplit: MemberSplit;
	onClose: () => void;
	onSave: (splitMethod: SplitMethod, splitData: MemberSplit) => void;
}

export default function ProductSplitModal({
	visible,
	product,
	members,
	initialSplitMethod,
	initialSplit,
	onClose,
	onSave,
}: ProductSplitModalProps) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [tempSplit, setTempSplit] = useState<MemberSplit>({});
	const [splitMethod, setSplitMethod] = useState<SplitMethod>(SplitMethod.PERCENTAGE);

	const [wasManuallyEdited, setWasManuallyEdited] = useState(false);
	const [changesMade, setChangesMade] = useState(false);

	const [editingValues, setEditingValues] = useState<{
		[memberId: string]: { percentageText: string; quantityText: string };
	}>({});

	useEffect(() => {
		if (visible && product) {
			setTempSplit(initialSplit);
			setSplitMethod(initialSplitMethod || SplitMethod.PERCENTAGE);
			setWasManuallyEdited(false);
			setChangesMade(false);

			const newEditingValues: any = {};
			Object.keys(initialSplit).forEach((id) => {
				newEditingValues[id] = {
					percentageText: handleNumericInput(parseNumberToDB(initialSplit[id].percentage).toFixed(2)),
					quantityText: handleNumericInput(parseNumberToDB(initialSplit[id].quantity).toFixed(2)),
				};
			});
			setEditingValues(newEditingValues);
		}
	}, [visible, product]);

	const checkIfSplitsDiffer = (splitA: MemberSplit, splitB: MemberSplit) => {
		const membersA = Object.keys(splitA);
		const membersB = Object.keys(splitB);
		if (membersA.length !== membersB.length) {
			return true;
		}

		if (splitMethod !== initialSplitMethod) {
			return true;
		}

		for (const memberId of membersA) {
			if (
				!membersB.includes(memberId) ||
				splitA[memberId].percentage !== splitB[memberId].percentage ||
				splitA[memberId].quantity !== splitB[memberId].quantity
			) {
				return true;
			}
		}

		return false;
	};

	useEffect(() => {
		if (checkIfSplitsDiffer(tempSplit, initialSplit)) {
			setChangesMade(true);
		} else {
			setChangesMade(false);
		}
	}, [tempSplit, splitMethod]);

	const handlePercentageChange = (memberId: string, value: string) => {
		setWasManuallyEdited(true);

		if (handleNumericInput(value) === "") {
			const newSplit = { ...tempSplit };
			newSplit[memberId] = { percentage: 0, quantity: 0 };
			setTempSplit(newSplit);
			setEditingValues({
				...editingValues,
				[memberId]: {
					percentageText: "",
					quantityText: handleNumericInput("0"),
				},
			});
			return;
		}

		const numValue = parseNumberToDB(value);
		const quantity = (numValue / 100) * product!.quantity;
		const roundedQuantity = parseNumberToDB(quantity);

		const newSplit = { ...tempSplit };
		newSplit[memberId] = { percentage: numValue, quantity: roundedQuantity };

		setTempSplit(newSplit);
		setEditingValues({
			...editingValues,
			[memberId]: {
				percentageText: value,
				quantityText: handleNumericInput(roundedQuantity.toFixed(2)),
			},
		});
	};

	const handleQuantityChange = (memberId: string, value: string) => {
		setWasManuallyEdited(true);

		if (handleNumericInput(value) === "") {
			const newSplit = { ...tempSplit };
			newSplit[memberId] = { percentage: 0, quantity: 0 };
			setTempSplit(newSplit);
			setEditingValues({
				...editingValues,
				[memberId]: {
					percentageText: handleNumericInput("0"),
					quantityText: "",
				},
			});
			return;
		}

		const numValue = parseNumberToDB(value);
		const percentage = (numValue / product!.quantity) * 100;
		const roundedPercentage = parseNumberToDB(percentage);

		const newSplit = { ...tempSplit };
		newSplit[memberId] = { percentage: roundedPercentage, quantity: numValue };

		setTempSplit(newSplit);
		setEditingValues({
			...editingValues,
			[memberId]: {
				percentageText: handleNumericInput(roundedPercentage.toFixed(2)),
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
				setEditingValues(newEditingValues);
				setTempSplit(newSplit);
			} else {
				const percentagePerPerson = parseNumberToDB(100 / remainingMembers.length);
				const quantityPerPerson = parseNumberToDB(product.quantity / remainingMembers.length);

				remainingMembers.forEach((id, index) => {
					if (index === remainingMembers.length - 1) {
						const assignedPercentage = percentagePerPerson * (remainingMembers.length - 1);
						const assignedQuantity = quantityPerPerson * (remainingMembers.length - 1);

						const finalPercentage = parseNumberToDB(100 - assignedPercentage);
						const finalQuantity = parseNumberToDB(product.quantity - assignedQuantity);

						newSplit[id] = {
							percentage: finalPercentage,
							quantity: finalQuantity,
						};

						newEditingValues[id] = {
							percentageText: handleNumericInput(finalPercentage.toFixed(2)),
							quantityText: handleNumericInput(finalQuantity.toFixed(2)),
						};
					} else {
						newSplit[id] = {
							percentage: percentagePerPerson,
							quantity: quantityPerPerson,
						};

						newEditingValues[id] = {
							percentageText: handleNumericInput(percentagePerPerson.toFixed(2)),
							quantityText: handleNumericInput(quantityPerPerson.toFixed(2)),
						};
					}
				});

				setEditingValues(newEditingValues);
				setTempSplit(newSplit);
			}
		} else {
			const newSplit = { ...tempSplit };

			if (wasManuallyEdited) {
				const assignedPercentage = Object.values(newSplit).reduce((sum, data) => sum + data.percentage, 0);
				const assignedQuantity = Object.values(newSplit).reduce((sum, data) => sum + data.quantity, 0);

				const remainingPercentage = Math.max(0, parseNumberToDB(100 - assignedPercentage));
				const remainingQuantity = Math.max(0, parseNumberToDB(product.quantity - assignedQuantity));

				newSplit[memberId] = {
					percentage: remainingPercentage,
					quantity: remainingQuantity,
				};

				setEditingValues({
					...editingValues,
					[memberId]: {
						percentageText: handleNumericInput(remainingPercentage.toFixed(2)),
						quantityText: handleNumericInput(remainingQuantity.toFixed(2)),
					},
				});
			} else {
				newSplit[memberId] = { percentage: 0, quantity: 0 };

				const allMembers = Object.keys(newSplit);
				const percentagePerPerson = parseNumberToDB(100 / allMembers.length);
				const quantityPerPerson = parseNumberToDB(product.quantity / allMembers.length);

				const newEditingValues = { ...editingValues };

				allMembers.forEach((id, index) => {
					if (index === allMembers.length - 1) {
						const assignedPercentage = percentagePerPerson * (allMembers.length - 1);
						const assignedQuantity = quantityPerPerson * (allMembers.length - 1);

						const finalPercentage = parseNumberToDB(100 - assignedPercentage);
						const finalQuantity = parseNumberToDB(product.quantity - assignedQuantity);

						newSplit[id] = {
							percentage: finalPercentage,
							quantity: finalQuantity,
						};

						newEditingValues[id] = {
							percentageText: handleNumericInput(finalPercentage.toFixed(2)),
							quantityText: handleNumericInput(finalQuantity.toFixed(2)),
						};
					} else {
						newSplit[id] = {
							percentage: percentagePerPerson,
							quantity: quantityPerPerson,
						};

						newEditingValues[id] = {
							percentageText: handleNumericInput(percentagePerPerson.toFixed(2)),
							quantityText: handleNumericInput(quantityPerPerson.toFixed(2)),
						};
					}
				});

				setEditingValues(newEditingValues);
			}

			setTempSplit(newSplit);
		}
	};

	const handleSplitEqually = () => {
		if (!product) return;

		const newSplit: MemberSplit = {};
		const newEditingValues: any = {};

		const percentagePerPerson = parseNumberToDB(100 / members.length);
		const quantityPerPerson = parseNumberToDB(product.quantity / members.length);

		members.forEach((member, index) => {
			if (index === members.length - 1) {
				const assignedPercentage = percentagePerPerson * (members.length - 1);
				const assignedQuantity = quantityPerPerson * (members.length - 1);

				const finalPercentage = parseNumberToDB(100 - assignedPercentage);
				const finalQuantity = parseNumberToDB(product.quantity - assignedQuantity);

				newSplit[member.id] = {
					percentage: finalPercentage,
					quantity: finalQuantity,
				};

				newEditingValues[member.id] = {
					percentageText: handleNumericInput(finalPercentage.toFixed(2)),
					quantityText: handleNumericInput(finalQuantity.toFixed(2)),
				};
			} else {
				newSplit[member.id] = {
					percentage: percentagePerPerson,
					quantity: quantityPerPerson,
				};

				newEditingValues[member.id] = {
					percentageText: handleNumericInput(percentagePerPerson.toFixed(2)),
					quantityText: handleNumericInput(quantityPerPerson.toFixed(2)),
				};
			}
		});

		setTempSplit(newSplit);
		setEditingValues(newEditingValues);
		setWasManuallyEdited(false);
	};

	const handleReset = () => {
		setTempSplit({});
		setEditingValues({});
		setWasManuallyEdited(false);
	};

	const handleSave = () => {
		onSave(splitMethod, tempSplit);
		onClose();
	};

	const getTotalPercentage = () => {
		const total = Object.values(tempSplit).reduce((sum, data) => sum + data.percentage, 0);
		return parseNumberToDB(total);
	};

	const getTotalQuantity = () => {
		const total = Object.values(tempSplit).reduce((sum, data) => sum + data.quantity, 0);
		return parseNumberToDB(total);
	};

	const getAmountToPay = (memberId: string = "") => {
		if (!product || !tempSplit[memberId]) return 0;

		const memberData = tempSplit[memberId];

		if (splitMethod === SplitMethod.QUANTITY) {
			const effectivePricePerUnit = product.total / product.quantity;
			return memberData.quantity * effectivePricePerUnit;
		} else if (splitMethod === SplitMethod.PERCENTAGE) {
			return (memberData.percentage / 100) * product.total;
		}
	};

	const isSaveButtonAvailable = () => {
		const tempSplitEmpty = Object.keys(tempSplit).length === 0;
		if (tempSplitEmpty || isValid) {
			return changesMade;
		}

		return false;
	};

	const totalPercentage = getTotalPercentage();
	const totalQuantity = getTotalQuantity();
	const isValidPercentage = Math.abs(totalPercentage - 100) < 0.01;
	const isValidQuantity = Math.abs(totalQuantity - product?.quantity!) < 0.01;
	const isValid = isValidPercentage && isValidQuantity;

	if (!product) return null;

	return (
		<Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
			<View style={styles.modalOverlay}>
				<View style={styles.modalContainer}>
					<View style={styles.modalHeader}>
						<View style={styles.headerTextContainer}>
							<Text style={styles.modalProductName}>{product.name}</Text>
							<Text style={styles.modalSubtitle}>Ilość: {handleNumericInput(parseNumberToDB(product.quantity).toFixed(2))} szt.</Text>
						</View>
						<TouchableOpacity onPress={onClose} style={styles.closeButtonContainer}>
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
							<Text style={[styles.switchText, splitMethod === SplitMethod.QUANTITY && styles.switchTextActive]}>Na sztuki</Text>
						</TouchableOpacity>
					</View>

					<ScrollView style={styles.modalContent}>
						<Text style={styles.modalSectionTitle}>Wybierz uczestników i określ podział:</Text>

						<TouchableOpacity style={styles.splitEquallyButton} onPress={handleSplitEqually}>
							<Users color={colors.primary} size={18} />
							<Text style={styles.splitEquallyButtonText}>Podziel równo między wszystkich</Text>
						</TouchableOpacity>

						{members.map((member) => {
							const isSelected = tempSplit[member.id] !== undefined;
							const data = tempSplit[member.id] || { percentage: 0, quantity: 0 };
							const editingData = editingValues[member.id] || {
								percentageText: handleNumericInput("0"),
								quantityText: handleNumericInput("0"),
							};

							return (
								<View key={member.id} style={styles.memberContainer}>
									<View style={styles.memberRow}>
										<TouchableOpacity style={styles.memberCheckbox} onPress={() => toggleMember(member.id)}>
											<View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
												{isSelected && <Check color="#FFFFFF" size={16} />}
											</View>
											<View style={styles.memberTextInfo}>
												<MemberNameDisplay member={member} />
											</View>
										</TouchableOpacity>

										{isSelected && (
											<View style={styles.inputContainer}>
												{splitMethod === SplitMethod.PERCENTAGE ? (
													<View style={styles.inputWrapper}>
														{editingData.percentageText !== "" && editingData.percentageText !== "0,00" && (
															<TouchableOpacity
																style={styles.clearButton}
																onPress={() => {
																	const newSplit = { ...tempSplit };
																	newSplit[member.id] = { percentage: 0, quantity: 0 };
																	setTempSplit(newSplit);
																	setEditingValues({
																		...editingValues,
																		[member.id]: {
																			percentageText: "",
																			quantityText: handleNumericInput("0"),
																		},
																	});
																}}
															>
																<Eraser color={colors.primary} size={16} />
															</TouchableOpacity>
														)}
														<View style={styles.inputGroup}>
															<TextInput
																style={styles.input}
																value={editingData.percentageText}
																onChangeText={(value) => handlePercentageChange(member.id, value)}
																onBlur={() => {
																	setEditingValues({
																		...editingValues,
																		[member.id]: {
																			...editingValues[member.id],
																			percentageText: handleNumericInput(parseNumberToDB(data.percentage).toFixed(2)),
																		},
																	});
																}}
																keyboardType="decimal-pad"
																placeholder="0,00"
																placeholderTextColor={colors.placeholder}
															/>
															<Text style={styles.inputUnit}>%</Text>
														</View>
													</View>
												) : (
													<View style={styles.inputWrapper}>
														{editingData.quantityText !== "" && editingData.quantityText !== "0,00" && (
															<TouchableOpacity
																style={styles.clearButton}
																onPress={() => {
																	const newSplit = { ...tempSplit };
																	newSplit[member.id] = { percentage: 0, quantity: 0 };
																	setTempSplit(newSplit);
																	setEditingValues({
																		...editingValues,
																		[member.id]: {
																			percentageText: handleNumericInput("0"),
																			quantityText: "",
																		},
																	});
																}}
															>
																<Eraser color={colors.primary} size={16} />
															</TouchableOpacity>
														)}
														<View style={styles.inputGroup}>
															<TextInput
																style={styles.input}
																value={editingData.quantityText}
																onChangeText={(value) => handleQuantityChange(member.id, value)}
																onBlur={() => {
																	setEditingValues({
																		...editingValues,
																		[member.id]: {
																			...editingValues[member.id],
																			quantityText: handleNumericInput(parseNumberToDB(data.quantity).toFixed(2)),
																		},
																	});
																}}
																keyboardType="decimal-pad"
																placeholder="0,00"
																placeholderTextColor={colors.placeholder}
															/>
															<Text style={styles.inputUnit}>szt.</Text>
														</View>
													</View>
												)}
											</View>
										)}
									</View>
									{isSelected && (
										<View style={styles.amountContainer}>
											<Text style={styles.amountLabel}>Do zapłaty: </Text>
											<Text style={styles.memberAmount}>
												{handleNumericInput(parseNumberToDB(getAmountToPay(member.id) || 0).toFixed(2))}
											</Text>
										</View>
									)}
								</View>
							);
						})}

						{splitMethod === SplitMethod.PERCENTAGE ? (
							<AssignedSplitDisplay assignedValue={totalPercentage} maxValue={100} unit="%" />
						) : (
							<AssignedSplitDisplay assignedValue={totalQuantity} maxValue={product.quantity} unit="szt." />
						)}

						<TouchableOpacity style={styles.resetButton} onPress={handleReset}>
							<RotateCcw color={colors.error} size={18} />
							<Text style={styles.resetButtonText}>Wyczyść podział</Text>
						</TouchableOpacity>
					</ScrollView>

					<View style={styles.modalFooter}>
						<TouchableOpacity style={styles.modalCancelButton} onPress={onClose}>
							<Text style={styles.modalCancelText}>Anuluj</Text>
						</TouchableOpacity>

						<TouchableOpacity
							style={[styles.modalSaveButton, !isSaveButtonAvailable() && styles.modalSaveButtonDisabled]}
							onPress={handleSave}
							disabled={!isSaveButtonAvailable()}
						>
							<Text style={[styles.modalSaveText, !isSaveButtonAvailable() && styles.modalSaveTextDisabled]}>Zastosuj podział</Text>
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
		headerTextContainer: {
			flex: 1,
			paddingRight: 16,
		},
		modalProductName: {
			fontSize: 18,
			fontWeight: "700",
			color: colors.text,
			marginBottom: 4,
		},
		modalSubtitle: {
			fontSize: 14,
			color: colors.textSecondary,
		},
		closeButtonContainer: {
			padding: 4,
			marginTop: -4,
		},
		closeButton: {
			fontSize: 24,
			color: colors.textSecondary,
			lineHeight: 24,
		},
		modalTitle: {
			fontSize: 20,
			fontWeight: "600",
			color: colors.text,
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
		memberContainer: {
			marginBottom: 16,
			flexDirection: "column",
			gap: 4,
		},
		memberRow: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: 4,
		},
		memberCheckbox: {
			flexDirection: "row",
			alignItems: "center",
			flex: 1,
			paddingRight: 8,
		},
		checkbox: {
			width: 24,
			height: 24,
			borderRadius: 6,
			borderWidth: 2,
			borderColor: colors.border,
			justifyContent: "center",
			alignItems: "center",
		},
		checkboxChecked: {
			backgroundColor: colors.primary,
			borderColor: colors.primary,
		},
		inputContainer: {
			flexDirection: "row",
			alignItems: "center",
			gap: 8,
		},
		inputGroup: {
			flexDirection: "row",
			alignItems: "center",
			borderWidth: 1,
			borderColor: colors.primary,
			borderRadius: 8,
			backgroundColor: colors.background,
			paddingHorizontal: 8,
			height: 40,
		},
		input: {
			height: "100%",
			width: 60,
			paddingLeft: 0,
			fontSize: 16,
			color: colors.text,
			textAlign: "center",
		},
		inputUnit: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
			width: 30,
			textAlign: "center",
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
			marginTop: 24,
			marginBottom: 24,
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
		splitEquallyButton: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			gap: 8,
			marginBottom: 16,
			paddingVertical: 12,
			paddingHorizontal: 16,
			borderRadius: 8,
			borderWidth: 1,
			borderColor: colors.primary,
			backgroundColor: colors.primary + "10",
		},
		splitEquallyButtonText: {
			fontSize: 14,
			fontWeight: "600",
			color: colors.primary,
		},
		modalSummaryError: {
			borderColor: colors.error,
			backgroundColor: colors.error + "10",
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
		modalSaveButtonDisabled: {
			backgroundColor: colors.disabled,
			opacity: 0.5,
		},
		modalSaveTextDisabled: {
			color: colors.textSecondary,
		},
		inputWrapper: {
			flexDirection: "row",
			alignItems: "center",
			gap: 8,
		},
		clearButton: {
			width: 32,
			height: 32,
			borderRadius: 16,
			borderWidth: 1,
			borderColor: colors.primary,
			justifyContent: "center",
			alignItems: "center",
		},
		memberTextInfo: {
			marginLeft: 12,
		},
		amountContainer: {
			flexDirection: "row",
			alignItems: "center",
			alignSelf: "flex-end",
			marginRight: 6,
		},
		amountLabel: {
			fontSize: 12,
			color: colors.textSecondary,
		},
		memberAmount: {
			fontSize: 14,
			color: colors.success,
			fontWeight: "500",
		},
	});
