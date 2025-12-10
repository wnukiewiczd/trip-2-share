import type { Receipt, Participant, ItemAssignment } from "@/_mock/types";
import Avatar from "@/components/ui/avatar";

interface GlobalSplitViewProps {
	receipt: Receipt;
	getParticipant: (id: string) => Participant | undefined;
	calculateCost: (assignment: ItemAssignment, allAssignments: ItemAssignment[], totalItemPrice: number) => number;
}

export default function GlobalSplitView({ receipt, getParticipant, calculateCost }: GlobalSplitViewProps) {
	if (!receipt.globalSplit) return null;

	return (
		<div className="mt-6 flex-1 overflow-y-auto">
			<h4 className="text-xs font-semibold text-primary uppercase tracking-wider mb-4">Podział procentowy</h4>
			<div className="space-y-3">
				{receipt.globalSplit.map((assignment) => {
					const p = getParticipant(assignment.userId);
					if (!p) return null;
					const cost = calculateCost(assignment, receipt.globalSplit!, receipt.totalAmount);

					return (
						<div key={assignment.userId} className="flex items-center justify-between p-3 bg-secondary/5 rounded-xl border border-border">
							<div className="flex items-center gap-3">
								<Avatar participant={p} size="md" />
								<div className="flex flex-col">
									<span className="text-sm font-semibold text-text">{p.nickname}</span>
									<span className="text-xs text-textSecondary">{assignment.value}% udziału</span>
								</div>
							</div>
							<div className="font-bold text-text">{cost.toFixed(2)}</div>
						</div>
					);
				})}
			</div>
		</div>
	);
}
