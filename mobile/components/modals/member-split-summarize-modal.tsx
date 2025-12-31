import MemberNameDisplay from "@/components/common/member-name-display";
import type { MemberSplit } from "@/components/modals/product-split-modal";
import { useTheme } from "@/theme/theme-provider";
import { ThemePallete } from "@/theme/types";
import { handleNumericInput, parseNumberToDB } from "@/utils/helpers/form-helper-methods";
import { recoverPrecisePercentages } from "@/utils/helpers/split-helper-methods";
import { Member } from "@shared/api/types/members";
import { Receipt } from "@shared/api/types/receipts";
import { SplitMethod } from "@shared/api/types/splits";
import { X } from "lucide-react-native";
import React, { useMemo } from "react";
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface SplitData {
	[productId: string]: {
		split_method: SplitMethod;
		member_splits: MemberSplit;
	};
}

interface PercentageSplitData {
	[memberId: string]: number;
}

type MemberItem =
	| {
			id: string;
			productName: string;
			quantity: number;
			cost: number;
			isPercentageSplit: false;
	  }
	| {
			id: string;
			productName: string;
			quantity: number;
			percentage: number;
			cost: number;
			isPercentageSplit: true;
	  };

interface MemberSplitSummarizeModalProps {
	visible: boolean;
	member: Member | null;
	receipt: Receipt | null;
	splitData: SplitData;
	percentageSplitData: PercentageSplitData;
	onClose: () => void;
}

export default function MemberSplitSummarizeModal({
	visible,
	member,
	receipt,
	splitData,
	percentageSplitData,
	onClose,
}: MemberSplitSummarizeModalProps) {
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const hasPercentageSplit = useMemo(() => Object.keys(percentageSplitData).length > 0, [percentageSplitData]);

	const manualItems: MemberItem[] = useMemo(() => {
		if (!member || !receipt || hasPercentageSplit) return [];

		const items: MemberItem[] = [];

		for (const product of receipt.products) {
			const productSplit = splitData[product.id];
			if (!productSplit) continue;
			const rawPercentages: { [id: string]: number } = {};
			const totalQty = parseNumberToDB(product.quantity);

			Object.keys(productSplit.member_splits).forEach((mId) => {
				const mSplit = productSplit.member_splits[mId];
				const allocated = parseNumberToDB(mSplit.quantity);

				if (totalQty > 0) {
					rawPercentages[mId] = (allocated / totalQty) * 100;
				} else {
					rawPercentages[mId] = parseNumberToDB(mSplit.percentage);
				}
			});

			const smoothedPercentages = recoverPrecisePercentages(rawPercentages);
			const myPercentage = smoothedPercentages[member.id];
			if (!myPercentage || myPercentage <= 0) continue;
			const quantity = (myPercentage / 100) * product.quantity;
			const cost = (myPercentage / 100) * product.total;

			items.push({
				id: `${product.id}-${member.id}`,
				productName: product.name,
				quantity: parseNumberToDB(quantity),
				cost: parseNumberToDB(cost),
				isPercentageSplit: false,
			});
		}

		return items;
	}, [member, receipt, splitData, hasPercentageSplit]);

	const percentageItem: MemberItem | null = useMemo(() => {
		if (!member || !receipt || !hasPercentageSplit) return null;

		const memberPercentage = percentageSplitData[member.id] || 0;
		const normalizedPercentage = parseNumberToDB(memberPercentage);

		if (normalizedPercentage <= 0) return null;

		const totalCost = parseNumberToDB((normalizedPercentage / 100) * receipt.total);

		return {
			id: `percentage-${member.id}`,
			productName: "Cały paragon",
			quantity: 0,
			percentage: normalizedPercentage,
			cost: totalCost,
			isPercentageSplit: true,
		};
	}, [member, receipt, percentageSplitData, hasPercentageSplit]);

	const memberItems: MemberItem[] = useMemo(() => {
		if (hasPercentageSplit) {
			return percentageItem ? [percentageItem] : [];
		}
		return manualItems;
	}, [hasPercentageSplit, manualItems, percentageItem]);

	const totalCost = useMemo(() => {
		if (!memberItems.length) return 0;

		if (hasPercentageSplit && percentageItem) {
			return percentageItem.cost;
		}

		const sum = manualItems.reduce((acc, item) => acc + item.cost, 0);
		return parseNumberToDB(sum);
	}, [memberItems, hasPercentageSplit, percentageItem, manualItems]);

	if (!member || !receipt || memberItems.length === 0) return null;

	return (
		<Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
			<View style={styles.modalOverlay}>
				<View style={styles.modalContainer}>
					<View style={styles.modalHeader}>
						<View style={styles.headerContent}>
							<Text style={styles.modalTitle}>{<MemberNameDisplay member={member} />}</Text>
						</View>
						<TouchableOpacity onPress={onClose} style={styles.closeButtonContainer}>
							<X color={colors.textSecondary} size={24} />
						</TouchableOpacity>
					</View>

					<ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
						{memberItems.map((item) => (
							<View key={item.id} style={styles.itemContainer}>
								<View style={styles.itemHeader}>
									<Text style={styles.itemName}>{item.productName}</Text>

									{item.isPercentageSplit ? (
										<Text style={styles.itemPercentage}>
											{handleNumericInput((item as Extract<MemberItem, { isPercentageSplit: true }>).percentage.toFixed(2))}%
										</Text>
									) : (
										item.quantity > 0 && <Text style={styles.itemQuantity}>{handleNumericInput(item.quantity.toFixed(2))} szt.</Text>
									)}
								</View>

								{!item.isPercentageSplit && (
									<View style={styles.itemFooter}>
										<Text style={styles.itemCostLabel}>Do zapłaty</Text>
										<Text style={styles.itemCost}>{handleNumericInput(item.cost.toFixed(2))}</Text>
									</View>
								)}
							</View>
						))}

						<View style={styles.totalContainer}>
							<Text style={styles.totalLabel}>Razem do zapłaty</Text>
							<Text style={styles.totalAmount}>{handleNumericInput(totalCost.toFixed(2))}</Text>
						</View>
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
		itemPercentage: {
			fontSize: 14,
			fontWeight: "600",
			color: colors.primary,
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
	});
