import { useState } from "react";
import type { Receipt, Participant, ReceiptItem, ItemAssignment } from "@/_mock/types";
import { X, ChevronRight } from "lucide-react";
import Avatar from "@/components/ui/avatar";
import { formatToLocalDate } from "@shared/locale/datetime";
import ItemDetailView from "./item-detail";
import GlobalSplitView from "./global-split";

interface ReceiptModalProps {
	receipt: Receipt;
	participants: Participant[];
	onClose: () => void;
}

export default function ReceiptModal({ receipt, participants, onClose }: ReceiptModalProps) {
	const [selectedItem, setSelectedItem] = useState<ReceiptItem | null>(null);

	const getParticipant = (id: string) => participants.find((p) => p.id === id);

	const payers = receipt.payerIds.map((id) => getParticipant(id)).filter((p): p is Participant => !!p);

	const calculateCost = (assignment: ItemAssignment, allAssignments: ItemAssignment[], totalItemPrice: number) => {
		const { value, type } = assignment;

		if (type === "PERCENTAGE") {
			return (value / 100) * totalItemPrice;
		}

		const totalShares = allAssignments.reduce((sum, a) => sum + a.value, 0);
		if (totalShares === 0) return 0;
		return (value / totalShares) * totalItemPrice;
	};

	const formatAssignmentValue = (assignment: ItemAssignment) => {
		switch (assignment.type) {
			case "PERCENTAGE":
				return `${assignment.value}%`;
			case "QUANTITY":
				return `${assignment.value} szt.`;
			default:
				return "";
		}
	};

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
			<div className="bg-background w-full max-w-lg max-h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-border relative">
				<div className="p-4 md:p-6 border-b border-border flex justify-between items-center bg-background shrink-0 relative">
					<div className="flex-1 pr-10">
						<h2 className="text-lg font-bold text-primary truncate text-left">Szczegóły paragonu</h2>
					</div>
					<button
						onClick={onClose}
						className="absolute right-4 md:right-6 top-1/2 -translate-y-1/2 p-2 rounded-full text-textSecondary hover:text-primary transition-colors z-10 cursor-pointer"
					>
						<X className="w-6 h-6" />
					</button>
				</div>

				<div className="flex-1 overflow-y-auto p-4 md:p-6 relative flex flex-col">
					{selectedItem ? (
						<ItemDetailView
							item={selectedItem}
							onBack={() => setSelectedItem(null)}
							getParticipant={getParticipant}
							calculateCost={calculateCost}
							formatAssignmentValue={formatAssignmentValue}
						/>
					) : (
						<div className="flex flex-col h-full animate-in slide-in-from-left duration-200">
							<div className="flex flex-col mb-6 space-y-4 shrink-0">
								<div>
									<span className="text-xs text-textSecondary block mb-1">Nazwa paragonu</span>
									<span className="text-sm font-semibold text-text truncate">{receipt.name}</span>
								</div>
								<div>
									<span className="text-xs text-textSecondary block mb-2">Nazwa sklepu</span>
									<span className="text-sm font-semibold text-text truncate">{receipt.storeName}</span>
								</div>
								<div>
									<span className="text-xs text-textSecondary block mb-1">Data zakupu</span>
									<span className="text-sm font-semibold text-text">{formatToLocalDate(receipt.date)}</span>
								</div>
								<div>
									<span className="text-xs text-textSecondary block mb-1">Status podziału</span>
									<span className="text-sm font-semibold text-text">
										{receipt.splitMethod === "PERCENTAGE" ? "Podzielony procentowo" : "Podzielony ręcznie"}
									</span>
								</div>
								<div>
									<span className="text-xs text-textSecondary block mb-2">Wpłacił</span>
									<div className="flex flex-wrap gap-2">
										{payers.map((p) => (
											<div key={p.id} className="flex items-center gap-2 bg-secondary/10 pl-1 pr-3 py-1 rounded-full border border-border">
												<Avatar participant={p} size="sm" />
												<span className="text-xs font-medium text-text">{p.nickname}</span>
											</div>
										))}
									</div>
								</div>
							</div>

							{receipt.splitMethod === "PERCENTAGE" ? (
								<>
									<div className="mb-4 shrink-0 max-h-32 overflow-y-auto border-t border-b border-border py-2">
										<h5 className="text-xs font-semibold text-primary uppercase tracking-wider mb-2 sticky top-0 bg-background">
											Produkty
										</h5>
										<ul className="space-y-1">
											{receipt.items.map((item) => (
												<li key={item.id} className="text-sm text-text flex justify-between">
													<span className="truncate pr-4">{item.name}</span>
													<span className="text-textSecondary font-medium">{item.price.toFixed(2)}</span>
												</li>
											))}
										</ul>
									</div>
									<GlobalSplitView receipt={receipt} getParticipant={getParticipant} calculateCost={calculateCost} />
								</>
							) : (
								<div className="flex-1 flex flex-col min-h-0">
									<div className="flex items-center gap-2 text-primary mb-3">
										<span className="text-xs font-semibold uppercase tracking-wider">Produkty</span>
									</div>

									<div className="flex-1 overflow-y-auto -mx-2 px-2 space-y-2">
										{receipt.items.map((item) => (
											<div
												key={item.id}
												onClick={() => {
													if (item.assignments.length === 0) return;
													setSelectedItem(item);
												}}
												className={
													"flex justify-between items-center p-3 rounded-xl transition-colors border border-border overflow-y-auto" +
													(item.assignments.length > 0 ? " group hover:bg-secondary/10 cursor-pointer" : "")
												}
											>
												<div className="flex-1 mr-4">
													<div className="text-sm font-medium text-text">{item.name}</div>
												</div>
												<div className="flex items-center gap-3">
													<span className="font-semibold text-text">{item.price.toFixed(2)}</span>
													{item.assignments.length > 0 && (
														<ChevronRight className="w-4 h-4 text-textSecondary group-hover:text-primary transition-colors" />
													)}
												</div>
											</div>
										))}
									</div>
								</div>
							)}

							<div className="pt-4 mt-4 border-t border-border shrink-0">
								<div className="flex justify-between items-center">
									<span className="text-sm font-bold text-primary uppercase tracking-wide">ŁĄCZNIE</span>
									<span className="text-2xl font-bold text-primary">{receipt.totalAmount.toFixed(2)}</span>
								</div>
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
