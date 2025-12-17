import type { Receipt, Product } from "@shared/api/types/receipts";
import type { Member } from "@shared/api/types/members";
import type { Split } from "@shared/api/types/splits";

export function useSplitCalculations(receipt: Receipt, members: Member[], splits: Split[]) {
	const getMember = (id: string) => members.find((m) => m.id === id);

	const isPercentageSplit = splits.length > 0 && splits.every((s) => !s.product_id);

	const calculateSplitCost = (split: Split, product?: Product) => {
		if (!product) {
			return receipt.total * split.coverage_percentage;
		}

		if (split.split_method === "percentage") {
			return product.total * split.coverage_percentage;
		} else {
			const quantity = product.quantity || 1;
			const unitPrice = product.total / quantity;
			return unitPrice * split.allocated_quantity;
		}
	};

	const calculateMemberTotal = (memberId: string) => {
		if (isPercentageSplit) {
			const split = splits.find((s) => s.member_id === memberId);
			return split ? receipt.total * split.coverage_percentage : 0;
		}

		const memberSplits = splits.filter((s) => s.member_id === memberId);
		let total = 0;
		memberSplits.forEach((split) => {
			const product = receipt.products.find((p) => p.id === split.product_id);
			if (product) {
				total += calculateSplitCost(split, product);
			}
		});
		return total;
	};

	return {
		getMember,
		isPercentageSplit,
		calculateSplitCost,
		calculateMemberTotal,
	};
}
