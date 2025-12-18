import { PieChart, List, Package, ChevronLeft } from "lucide-react";
import type { Product } from "@shared/api/types/receipts";
import Avatar from "@/components/ui/avatar";
import { formatNumber, formatPercent } from "@shared/locale/number";
import { getMemberInlineDisplayName } from "@shared/helpers/member-helpers";
import type { ViewProps } from "./types";

interface SplitsListProps extends ViewProps {
	isPercentageSplit: boolean;
	onProductClick: (product: Product) => void;
}

export default function SplitsList({ receipt, splits, getMember, isPercentageSplit, onProductClick }: SplitsListProps) {
	return (
		<>
			<div className="mb-4">
				<div className="flex items-center gap-2 text-sm text-textSecondary">
					{isPercentageSplit ? <PieChart className="w-4 h-4" /> : <List className="w-4 h-4" />}
					<span className="">
						Sposób podziału: <span className="text-text font-medium">{isPercentageSplit ? "Procentowy" : "Ręczny"}</span>
					</span>
				</div>
			</div>

			<div className="flex-1 overflow-y-auto">
				{isPercentageSplit ? (
					<div className="space-y-3">
						{splits.map((split) => {
							const member = getMember(split.member_id);
							if (!member) return null;

							return (
								<div key={split.id} className="flex items-center justify-between p-3 bg-secondary/5 rounded-xl border border-border">
									<div className="flex items-center gap-3">
										<Avatar member={member} size="sm" />
										<span className="font-medium text-text">{getMemberInlineDisplayName(member)}</span>
									</div>
									<div className="flex flex-col items-end">
										<span className="font-bold text-text">{formatPercent(split.coverage_percentage)}</span>
										<span className="text-xs text-textSecondary">Do zapłaty {formatNumber(receipt.total * split.coverage_percentage)}</span>
									</div>
								</div>
							);
						})}
					</div>
				) : (
					<div className="space-y-2">
						{receipt.products.map((product, index) => {
							const productSplits = splits.filter((s) => s.product_id === product.id);
							const isSplit = productSplits.length > 0;

							return (
								<div
									key={product.id || index}
									onClick={() => isSplit && onProductClick(product)}
									className={`flex items-center justify-between p-2 rounded-lg transition-colors border border-transparent ${
										isSplit ? "hover:bg-secondary/5 cursor-pointer hover:border-border" : ""
									}`}
								>
									<div className="flex items-center gap-3 overflow-hidden flex-1">
										<div className="bg-secondary/10 p-2 rounded-lg shrink-0">
											<Package className="w-4 h-4 text-primary" />
										</div>
										<div className="flex flex-col overflow-hidden">
											<span className="font-medium text-text truncate">{product.name}</span>
											<span className="text-xs text-textSecondary">Do zapłaty {formatNumber(product.total)}</span>
										</div>
									</div>
									{isSplit && <ChevronLeft className="w-4 h-4 text-textSecondary rotate-180" />}
								</div>
							);
						})}
					</div>
				)}
			</div>
		</>
	);
}
