import AssignedSplitDisplay from "@/components/common/assigned-split-display";
import MemberNameDisplay from "@/components/common/member-name-display";
import { useTheme } from "@/theme/theme-provider";
import { ThemePallete } from "@/theme/types";
import { handleNumericInput, parseNumberToDB } from "@/utils/helpers/form-helper-methods";
import { Member } from "@shared/api/types/members";
import { Eraser, Users } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

interface PercentageSplitData {
	[memberId: string]: number;
}

interface ReceiptPercentageSplitViewProps {
	members: Member[];
	totalAmount: number;
	initialPercentages: PercentageSplitData;
	onApply: (percentages: PercentageSplitData) => void;
}

export default function ReceiptPercentageSplitView({ members, totalAmount, initialPercentages, onApply }: ReceiptPercentageSplitViewProps) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [percentages, setPercentages] = useState<PercentageSplitData>({});
	const [editingValues, setEditingValues] = useState<{ [memberId: string]: string }>({});
	const [changesMade, setChangesMade] = useState<boolean>(false);

	useEffect(() => {
		setPercentages(initialPercentages);

		const newEditingValues: { [memberId: string]: string } = {};
		Object.entries(initialPercentages).forEach(([id, percentage]) => {
			newEditingValues[id] = handleNumericInput(parseNumberToDB(percentage).toFixed(2));
		});
		setEditingValues(newEditingValues);
	}, [members, initialPercentages]);

	const checkIfSplitsDiffer = (splitA: PercentageSplitData, splitB: PercentageSplitData) => {
		const membersA = Object.keys(splitA);
		const membersB = Object.keys(splitB);
		if (membersA.length !== membersB.length) {
			return true;
		}

		for (const memberId of membersA) {
			if (!membersB.includes(memberId) || splitA[memberId] !== splitB[memberId]) {
				return true;
			}
		}

		return false;
	};

	useEffect(() => {
		if (checkIfSplitsDiffer(percentages, initialPercentages)) {
			setChangesMade(true);
		} else {
			setChangesMade(false);
		}
	}, [percentages]);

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

	const handleClearInput = (memberId: string) => {
		setPercentages({ ...percentages, [memberId]: 0 });
		setEditingValues({ ...editingValues, [memberId]: "" });
	};

	const handleSplitEqually = () => {
		const equalPercentage = parseNumberToDB(100 / members.length);
		const newPercentages: PercentageSplitData = {};
		const newEditingValues: { [memberId: string]: string } = {};

		members.forEach((member, index) => {
			if (index === members.length - 1) {
				const assignedPercentage = equalPercentage * (members.length - 1);
				const finalPercentage = parseNumberToDB(100 - assignedPercentage);
				newPercentages[member.id] = finalPercentage;
				newEditingValues[member.id] = handleNumericInput(finalPercentage.toFixed(2));
			} else {
				newPercentages[member.id] = equalPercentage;
				newEditingValues[member.id] = handleNumericInput(equalPercentage.toFixed(2));
			}
		});

		setPercentages(newPercentages);
		setEditingValues(newEditingValues);
	};

	const handleApply = () => {
		setChangesMade(true);
		onApply(percentages);
	};

	const getTotalPercentage = () => {
		const total = Object.values(percentages).reduce((sum, percentage) => sum + percentage, 0);
		return parseNumberToDB(total);
	};

	const totalPercentage = getTotalPercentage();
	const isValid = Math.abs(totalPercentage - 100) < 0.01;

	return (
		<ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
			<Text style={styles.sectionTitle}>Określ podział procentowy dla każdego uczestnika:</Text>

			<TouchableOpacity style={styles.splitEquallyButton} onPress={handleSplitEqually}>
				<Users color={colors.primary} size={18} />
				<Text style={styles.splitEquallyButtonText}>Podziel równo między wszystkich</Text>
			</TouchableOpacity>

			{members.map((member) => {
				const percentage = percentages[member.id] || 0;
				const amount = (percentage / 100) * totalAmount;
				const editingValue = member.id in editingValues ? editingValues[member.id] : "0,00";

				return (
					<View key={member.id} style={styles.memberContainer}>
						<View style={styles.memberRow}>
							<View style={styles.memberInfo}>
								<MemberNameDisplay member={member} />
							</View>

							<View style={styles.rightSideContainer}>
								<View style={styles.inputContainer}>
									{editingValue !== "" && editingValue !== "0,00" && (
										<TouchableOpacity style={styles.clearButton} onPress={() => handleClearInput(member.id)}>
											<Eraser color={colors.primary} size={14} />
										</TouchableOpacity>
									)}

									<View style={styles.inputGroup}>
										<TextInput
											style={styles.input}
											value={editingValue}
											onChangeText={(value) => handlePercentageChange(member.id, value)}
											onBlur={() => {
												if (editingValue !== "") {
													setEditingValues({
														...editingValues,
														[member.id]: handleNumericInput(parseNumberToDB(percentage).toFixed(2)),
													});
												}
											}}
											keyboardType="decimal-pad"
											placeholder="0,00"
											placeholderTextColor={colors.placeholder}
										/>
										<Text style={styles.inputUnit}>%</Text>
									</View>
								</View>
								<View style={styles.amountContainer}>
									<Text style={styles.amountLabel}>Do zapłaty: </Text>
									<Text style={styles.memberAmount}>{handleNumericInput(parseNumberToDB(amount).toFixed(2))}</Text>
								</View>
							</View>
						</View>
					</View>
				);
			})}

			<AssignedSplitDisplay assignedValue={totalPercentage} maxValue={100} unit="%" />

			<TouchableOpacity
				style={[styles.applyButton, (!isValid || !changesMade) && styles.applyButtonDisabled]}
				onPress={handleApply}
				disabled={!isValid || !changesMade}
			>
				<Text style={[styles.applyButtonText, (!isValid || !changesMade) && styles.applyButtonTextDisabled]}>Zastosuj podział</Text>
			</TouchableOpacity>
		</ScrollView>
	);
}

const makeStyles = (colors: ThemePallete) =>
	StyleSheet.create({
		container: {
			flex: 1,
		},
		splitEquallyButton: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			gap: 8,
			marginBottom: 20,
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
		sectionTitle: {
			fontSize: 14,
			fontWeight: "600",
			color: colors.textSecondary,
			marginBottom: 16,
		},
		memberContainer: {
			paddingVertical: 12,
			borderBottomWidth: 1,
			borderBottomColor: colors.border,
		},
		memberRow: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
		},
		memberInfo: {
			flex: 1,
			marginRight: 12,
		},
		rightSideContainer: {
			alignItems: "flex-end",
			gap: 4,
		},
		amountContainer: {
			flexDirection: "row",
			alignItems: "center",
		},
		amountLabel: {
			fontSize: 11,
			color: colors.textSecondary,
		},
		memberAmount: {
			fontSize: 12,
			color: colors.success,
			fontWeight: "600",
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
			width: 100,
			height: 40,
		},
		input: {
			flex: 1,
			height: "100%",
			fontSize: 16,
			color: colors.text,
			paddingVertical: 0,
			textAlign: "right",
		},
		inputUnit: {
			fontSize: 14,
			fontWeight: "600",
			color: colors.textSecondary,
			marginLeft: 6,
		},
		clearButton: {
			width: 24,
			height: 24,
			borderRadius: 12,
			borderWidth: 1,
			borderColor: colors.primary,
			justifyContent: "center",
			alignItems: "center",
			backgroundColor: colors.background,
		},
		applyButton: {
			height: 56,
			backgroundColor: colors.primary,
			borderRadius: 12,
			justifyContent: "center",
			alignItems: "center",
			marginTop: 24,
			marginBottom: 24,
		},
		applyButtonDisabled: {
			backgroundColor: colors.disabled,
			opacity: 0.5,
		},
		applyButtonText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.onPrimary,
		},
		applyButtonTextDisabled: {
			color: colors.textSecondary,
		},
	});
