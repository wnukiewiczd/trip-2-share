import { ChevronLeft } from "lucide-react";
import type { Participant, ReceiptItem, ItemAssignment } from "@/_mock/types";
import Avatar from "@/components/ui/avatar";

interface ItemDetailViewProps {
	item: ReceiptItem;
	onBack: () => void;
	getParticipant: (id: string) => Participant | undefined;
	calculateCost: (assignment: ItemAssignment, allAssignments: ItemAssignment[], totalItemPrice: number) => number;
	formatAssignmentValue: (assignment: ItemAssignment) => string;
}

export default function ItemDetailView({ item, onBack, getParticipant, calculateCost, formatAssignmentValue }: ItemDetailViewProps) {
	const assignedParticipants = item.assignments
		.map((a) => {
			const p = getParticipant(a.userId);
			if (!p) return null;
			return { participant: p, assignment: a };
		})
		.filter(Boolean) as { participant: Participant; assignment: ItemAssignment }[];

	return (
		<div className="flex flex-col h-full animate-in slide-in-from-right duration-200">
			<div
				className="flex items-center gap-2 mb-4 md:mb-6 cursor-pointer text-textSecondary hover:text-primary transition-colors"
				onClick={onBack}
			>
				<ChevronLeft className="w-4 h-4" />
				<span className="text-sm font-medium">Wróć do listy</span>
			</div>

			<div className="mb-6 md:mb-8 flex flex-col items-center">
				<h3 className="text-xl font-bold text-text mb-2">{item.name}</h3>
				<div className="text-3xl font-bold text-primary">{item.price.toFixed(2)}</div>
			</div>

			<div className="flex-1 overflow-y-auto">
				<h4 className="text-xs font-semibold text-textSecondary uppercase tracking-wider mb-4">Podział ręczny pozycji</h4>
				<div className="space-y-3">
					{assignedParticipants.map(({ participant, assignment }) => {
						const cost = calculateCost(assignment, item.assignments, item.price);
						return (
							<div key={participant.id} className="flex items-center justify-between p-3 bg-secondary/5 rounded-xl border border-border">
								<div className="flex items-center gap-3">
									<Avatar participant={participant} size="md" />
									<div className="flex flex-col">
										<span className="text-sm font-semibold text-text">{participant.nickname}</span>
										<span className="text-xs text-textSecondary">{formatAssignmentValue(assignment)}</span>
									</div>
								</div>
								<div className="font-bold text-text">{cost.toFixed(2)}</div>
							</div>
						);
					})}
				</div>
			</div>
		</div>
	);
}
