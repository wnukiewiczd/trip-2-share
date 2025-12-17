import { ChevronLeft, Percent, Hash } from "lucide-react";
import type { Product } from "@shared/api/types/receipts";
import Avatar from "@/components/ui/avatar";
import { formatNumber, formatPercent } from "@shared/locale/number";
import { getMemberInlineDisplayName } from "@shared/helpers/member-helpers";
import type { ViewProps } from "./types";

interface ProductDetailViewProps extends ViewProps {
	product: Product;
	onBackToMain: () => void;
}

export default function ProductDetailView({ product, splits, onBackToMain, getMember, calculateSplitCost }: ProductDetailViewProps) {
	const productSplits = splits.filter((s) => s.product_id === product.id);
	const splitMethod = productSplits[0]?.split_method || "percentage";

	return (
		<div className="flex flex-col h-full animate-in slide-in-from-right duration-200">
			<div
				className="flex items-center gap-2 mb-4 md:mb-6 cursor-pointer text-textSecondary hover:text-primary transition-colors"
				onClick={onBackToMain}
			>
				<ChevronLeft className="w-4 h-4" />
				<span className="text-sm font-medium">Wróć</span>
			</div>

			<div className="mb-6 flex flex-col items-center">
				<h3 className="text-xl font-bold text-text mb-2">{product.name}</h3>
				<div className="text-3xl font-bold text-primary">{formatNumber(product.total)}</div>
				<div className="flex items-center gap-2 mt-2 text-sm text-textSecondary bg-secondary/10 px-3 py-1 rounded-full">
					{splitMethod === "percentage" ? <Percent className="w-3 h-3" /> : <Hash className="w-3 h-3" />}
					<span>{splitMethod === "percentage" ? "Podział procentowy" : "Podział na sztuki"}</span>
				</div>
			</div>

			<div className="flex-1 overflow-y-auto space-y-3">
				{productSplits.map((split) => {
					const member = getMember(split.member_id);
					if (!member) return null;

					const amount = calculateSplitCost(split, product);

					return (
						<div key={split.id} className="flex items-center justify-between p-3 bg-secondary/5 rounded-xl border border-border">
							<div className="flex items-center gap-3">
								<Avatar member={member} size="sm" />
								<span className="font-medium text-text">{getMemberInlineDisplayName(member)}</span>
							</div>
							<div className="flex flex-col items-end">
								<span className="font-bold text-text">
									{splitMethod === "percentage" ? formatPercent(split.coverage_percentage) : `${split.allocated_quantity} szt.`}
								</span>
								<span className="text-xs text-textSecondary">Do zapłaty {formatNumber(amount)}</span>
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
}
