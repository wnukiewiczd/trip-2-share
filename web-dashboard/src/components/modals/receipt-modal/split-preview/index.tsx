import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import type { Product } from "@shared/api/types/receipts";
import type { Member } from "@shared/api/types/members";
import type { SplitPreviewProps } from "./types";
import { useSplitCalculations } from "./utils";
import EmptyState from "./empty-state";
import MemberDetailView from "./member-detail-view";
import ProductDetailView from "./product-detail-view";
import MembersSummary from "./members-summary";
import SplitsList from "./splits-list";

export default function SplitPreview({ receipt, members, splits, onBack }: SplitPreviewProps) {
	const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
	const [selectedMember, setSelectedMember] = useState<Member | null>(null);

	const { getMember, isPercentageSplit, calculateSplitCost, calculateMemberTotal } = useSplitCalculations(receipt, members, splits);

	if (splits.length === 0) {
		return <EmptyState onBack={onBack} />;
	}

	const viewProps = {
		receipt,
		members,
		splits,
		onBack,
		getMember,
		calculateSplitCost,
		calculateMemberTotal,
	};

	if (selectedMember) {
		return <MemberDetailView {...viewProps} member={selectedMember} onBackToMain={() => setSelectedMember(null)} />;
	}

	if (selectedProduct) {
		return <ProductDetailView {...viewProps} product={selectedProduct} onBackToMain={() => setSelectedProduct(null)} />;
	}

	return (
		<div className="flex flex-col h-full overflow-y-auto animate-in slide-in-from-right duration-200">
			<div
				className="flex items-center gap-2 mb-4 md:mb-6 cursor-pointer text-textSecondary hover:text-primary transition-colors"
				onClick={onBack}
			>
				<ChevronLeft className="w-4 h-4" />
				<span className="text-sm font-medium">Wróć</span>
			</div>

			<MembersSummary members={members} calculateMemberTotal={calculateMemberTotal} onMemberClick={setSelectedMember} />

			<SplitsList {...viewProps} isPercentageSplit={isPercentageSplit} onProductClick={setSelectedProduct} />
		</div>
	);
}
