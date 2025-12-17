import { Wallet, ChevronLeft } from "lucide-react";
import type { Member } from "@shared/api/types/members";
import Avatar from "@/components/ui/avatar";
import { formatNumber } from "@shared/locale/number";
import { getMemberInlineDisplayName } from "@shared/helpers/member-helpers";

interface MembersSummaryProps {
	members: Member[];
	calculateMemberTotal: (memberId: string) => number;
	onMemberClick: (member: Member) => void;
}

export default function MembersSummary({ members, calculateMemberTotal, onMemberClick }: MembersSummaryProps) {
	return (
		<div className="mb-6">
			<div className="flex items-center gap-2 text-sm text-textSecondary mb-3">
				<Wallet className="w-4 h-4" />
				<span className="">Podsumowanie uczestników</span>
			</div>
			<div className="space-y-2">
				{members.map((member) => {
					const total = calculateMemberTotal(member.id);

					return (
						<div
							key={member.id}
							onClick={() => onMemberClick(member)}
							className="flex items-center justify-between p-2 rounded-lg hover:bg-secondary/5 cursor-pointer transition-colors hover:border-border border border-transparent "
						>
							<div className="flex items-center gap-3">
								<Avatar member={member} size="sm" />
								<span className="font-medium text-text">{getMemberInlineDisplayName(member)}</span>
							</div>
							<div className="flex items-center gap-2">
								<span className="font-bold text-text">
									<span className="text-xs text-textSecondary">Do zapłaty</span> {formatNumber(total)}
								</span>
								<ChevronLeft className="w-4 h-4 text-textSecondary rotate-180" />
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
}
