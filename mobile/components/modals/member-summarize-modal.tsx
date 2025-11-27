import { useTheme } from "@/theme/theme-provider";
import { ThemePallete } from "@/theme/types";
import { handleNumericInput, parseNumberToDB } from "@/utils/helpers/form-helper-methods";
import { Member } from "@shared/api/types/members";
import { Receipt } from "@shared/api/types/receipts";
import { Split, SplitMethod } from "@shared/api/types/splits";
import { X } from "lucide-react-native";
import React, { useMemo } from "react";
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface MemberSummarizeModalProps {
	visible: boolean;
	member: Member | null;
	receipt: Receipt | null;
	splits: Split[];
	onClose: () => void;
}

export default function MemberSummarizeModal({ visible, member, receipt, splits, onClose }: MemberSummarizeModalProps) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const memberSplits = useMemo(() => {
		if (!member) return [];
		return splits.filter((split) => split.member_id === member.id);
	}, [member, splits]);

	const memberItems = useMemo(() => {
		if (!receipt || !member) return [];

		return memberSplits
			.map((split) => {
				if (!split.product_id) {
					const totalCost = split.coverage_percentage * receipt.total;
					return {
						id: split.id,
						productName: `${Number(split.coverage_percentage * 100).toFixed(2)}% całkowitego kosztu paragonu`,
						quantity: 0,
						cost: parseNumberToDB(totalCost),
						isPercentageSplit: true,
					};
				}

				const product = receipt.products.find((p) => p.id === split.product_id);
				if (!product) return null;

				let quantity = 0;
				let cost = 0;

				if (split.split_method === SplitMethod.QUANTITY) {
					quantity = split.allocated_quantity;
					cost = quantity * (product.price / product.quantity);
				} else if (split.split_method === SplitMethod.PERCENTAGE) {
					quantity = split.coverage_percentage * product.quantity;
					cost = split.coverage_percentage * product.total;
				}

				return {
					id: split.id,
					productName: product.name,
					quantity: parseNumberToDB(quantity),
					cost: parseNumberToDB(cost),
					isPercentageSplit: false,
				};
			})
			.filter((item) => item !== null);
	}, [memberSplits, receipt, member]);

	const totalCost = useMemo(() => {
		return parseNumberToDB(memberItems.reduce((sum, item) => sum + item.cost, 0));
	}, [memberItems]);

	if (!member || !receipt) return null;

	return (
		<Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
			<View style={styles.modalOverlay}>
				<View style={styles.modalContainer}>
					<View style={styles.modalHeader}>
						<View style={styles.headerContent}>
							<Text style={styles.modalDescription}>Twoje Przydziały</Text>
							<Text style={styles.modalTitle}>@{member.nickname}</Text>
						</View>
						<TouchableOpacity onPress={onClose} style={styles.closeButtonContainer}>
							<X color={colors.textSecondary} size={24} />
						</TouchableOpacity>
					</View>

					<ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
						{memberItems.length > 0 ? (
							<>
								{memberItems.map((item) => (
									<View key={item.id} style={styles.itemContainer}>
										<View style={styles.itemHeader}>
											<Text style={styles.itemName}>{item.productName}</Text>
											{!item.isPercentageSplit && item.quantity > 0 && (
												<Text style={styles.itemQuantity}>{handleNumericInput(item.quantity.toFixed(2))} szt.</Text>
											)}
										</View>
										<View style={styles.itemFooter}>
											<Text style={styles.itemCostLabel}>Do zapłaty</Text>
											<Text style={styles.itemCost}>{handleNumericInput(item.cost.toFixed(2))} zł</Text>
										</View>
									</View>
								))}

								<View style={styles.totalContainer}>
									<Text style={styles.totalLabel}>Razem do zapłaty</Text>
									<Text style={styles.totalAmount}>{handleNumericInput(totalCost.toFixed(2))} zł</Text>
								</View>
							</>
						) : (
							<View style={styles.emptyStateContainer}>
								<Text style={styles.emptyStateText}>Nie ma przydzielonych dla Ciebie żadnych pozycji</Text>
							</View>
						)}
					</ScrollView>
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
			borderTopLeftRadius: 24,
			borderTopRightRadius: 24,
			maxHeight: "95%",
			minHeight: "50%",
			flex: 0.95,
		},
		modalHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "flex-start",
			paddingHorizontal: 24,
			paddingTop: 28,
			paddingBottom: 24,
			borderBottomWidth: 1,
			borderBottomColor: colors.border,
		},
		headerContent: {
			flex: 1,
			alignItems: "center",
		},
		modalDescription: {
			fontSize: 13,
			fontWeight: "500",
			color: colors.textSecondary,
			marginBottom: 8,
			letterSpacing: 0.5,
		},
		modalTitle: {
			fontSize: 28,
			fontWeight: "700",
			color: colors.text,
		},
		closeButtonContainer: {
			padding: 8,
			marginLeft: 16,
		},
		modalContent: {
			padding: 20,
		},
		itemContainer: {
			backgroundColor: colors.background,
			borderRadius: 12,
			borderWidth: 1,
			borderColor: colors.border,
			padding: 16,
			marginBottom: 12,
		},
		itemHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: 12,
		},
		itemName: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
			flex: 1,
		},
		itemQuantity: {
			fontSize: 14,
			color: colors.textSecondary,
			marginLeft: 12,
		},
		itemFooter: {
			flexDirection: "row",
			justifyContent: "flex-end",
			alignItems: "center",
			gap: 8,
			paddingTop: 12,
			borderTopWidth: 1,
			borderTopColor: colors.border,
		},
		itemCostLabel: {
			fontSize: 12,
			color: colors.textSecondary,
		},
		itemCost: {
			fontSize: 14,
			fontWeight: "600",
			color: colors.success,
		},
		totalContainer: {
			backgroundColor: colors.background,
			borderRadius: 12,
			borderWidth: 2,
			borderColor: colors.success,
			padding: 20,
			marginTop: 16,
			marginBottom: 20,
			alignItems: "center",
		},
		totalLabel: {
			fontSize: 14,
			color: colors.textSecondary,
			marginBottom: 12,
		},
		totalAmount: {
			fontSize: 32,
			fontWeight: "700",
			color: colors.success,
		},
		emptyStateContainer: {
			paddingVertical: 48,
			alignItems: "center",
		},
		emptyStateText: {
			fontSize: 14,
			color: colors.textSecondary,
			textAlign: "center",
		},
	});
