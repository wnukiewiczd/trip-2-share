import { ChevronLeft, PieChart, Package } from "lucide-react";
import type { Member } from "@shared/api/types/members";
import Avatar from "@/components/ui/avatar";
import { formatNumber, formatPercent } from "@shared/locale/number";
import { getMemberInlineDisplayName } from "@shared/helpers/member-helpers";
import type { ViewProps } from "./types";

interface MemberDetailViewProps extends ViewProps {
	member: Member;
	onBackToMain: () => void;
}

export default function MemberDetailView({
	member,
	receipt,
	splits,
	onBackToMain,
	calculateSplitCost,
	calculateMemberTotal,
}: MemberDetailViewProps) {
	const memberTotal = calculateMemberTotal(member.id);
	const memberSplits = splits.filter((s) => s.member_id === member.id);
	const isPercentageSplit = splits.length > 0 && splits.every((s) => !s.product_id);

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
				<Avatar member={member} size="lg" className="mb-2" />
				<h3 className="text-xl font-bold text-text mb-1">{getMemberInlineDisplayName(member)}</h3>
			</div>

			<div className="flex-1 overflow-y-auto space-y-3">
				{isPercentageSplit ? (
					<div className="flex items-center justify-between p-3 bg-secondary/5 rounded-xl border border-border">
						<div className="flex items-center gap-3">
							<PieChart className="w-5 h-5 text-primary" />
							<span className="font-medium text-text">Cały paragon</span>
						</div>
						<div className="flex flex-col items-end">
							<span className="font-bold text-text">{formatPercent(memberSplits[0]?.coverage_percentage || 0)}</span>
						</div>
					</div>
				) : (
					memberSplits.map((split) => {
						const product = receipt.products.find((p) => p.id === split.product_id);
						if (!product) return null;
						const amount = calculateSplitCost(split, product);

						return (
							<div key={split.id} className="flex items-center justify-between p-3 bg-secondary/5 rounded-xl border border-border">
								<div className="flex items-center gap-3 overflow-hidden">
									<div className="bg-secondary/10 p-2 rounded-lg shrink-0">
										<Package className="w-4 h-4 text-primary" />
									</div>
									<span className="font-medium text-text truncate">{product.name}</span>
								</div>
								<div className="flex flex-col items-end shrink-0 ml-2">
									<span className="font-bold text-text">
										{split.split_method === "percentage" ? formatPercent(split.coverage_percentage) : `${split.allocated_quantity} szt.`}
									</span>
									<span className="text-xs text-textSecondary">Do zapłaty {formatNumber(amount)}</span>
								</div>
							</div>
						);
					})
				)}
			</div>

			<div className="mt-4 pt-4 border-t border-border">
				<div className="flex items-center justify-between">
					<span className="font-bold text-text">Razem do zapłaty</span>
					<span className="text-xl font-bold text-primary">{formatNumber(memberTotal)}</span>
				</div>
			</div>
		</div>
	);
}
