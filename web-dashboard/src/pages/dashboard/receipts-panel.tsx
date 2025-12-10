import type { Activity, Receipt } from "@/_mock/types";
import { ReceiptText, ChevronRight } from "lucide-react";
import { formatToLocalDate } from "@shared/locale/datetime";

interface ReceiptsPanelProps {
	activity: Activity;
	setSelectedReceipt: (receipt: Receipt) => void;
}

export default function ReceiptsPanel({ activity, setSelectedReceipt }: ReceiptsPanelProps) {
	const totalExpenses = activity.receipts.reduce((sum, r) => sum + r.totalAmount, 0);

	return (
		<div className="lg:col-span-5 bg-background border border-border rounded-2xl shadow-sm flex flex-col lg:overflow-hidden order-2">
			<div
				className="p-4 md:p-5 border-b border-border flex justify-between items-center bg-primary dark:bg-primary/20 rounded-t-2xl"
				style={{ opacity: "var(--header-opacity, 1)" }}
			>
				<div className="flex items-center gap-2 text-onPrimary dark:text-primary">
					<ReceiptText className="w-5 h-5" />
					<span className="text-sm font-semibold uppercase tracking-wider">Paragony ({activity.receipts.length})</span>
				</div>
			</div>

			<div className="p-4 space-y-3 lg:flex-1 lg:overflow-y-auto">
				{activity.receipts.length === 0 ? (
					<div className="min-h-[200px] lg:h-full flex flex-col items-center justify-center text-textSecondary opacity-50">
						<ReceiptText className="w-12 h-12 mb-2" />
						<p>Brak paragonów</p>
					</div>
				) : (
					activity.receipts.map((receipt) => {
						return (
							<div
								key={receipt.id}
								onClick={() => setSelectedReceipt(receipt)}
								className="group bg-background border border-border hover:border-primary/50 p-4 rounded-xl cursor-pointer transition-all hover:shadow-md flex justify-between items-center"
							>
								<div className="flex flex-col">
									<h3 className="font-bold text-text group-hover:text-primary transition-colors text-lg">{receipt.name}</h3>
									<div className="text-xs text-textSecondary mt-1 flex items-center gap-2">
										<span>{receipt.storeName}</span>
										<span className="w-1 h-1 rounded-full bg-primary"></span>
										<span>{formatToLocalDate(receipt.date)}</span>
									</div>
								</div>
								<div className="flex items-center gap-6">
									<div className="font-bold text-text text-lg">{receipt.totalAmount.toFixed(2)}</div>
									<ChevronRight className="w-6 h-6 text-textSecondary group-hover:text-primary transition-colors" />
								</div>
							</div>
						);
					})
				)}
			</div>

			<div className="p-4 md:p-5 bg-primary dark:bg-primary/20 border-t border-border mt-auto rounded-b-2xl">
				<div className="flex text-xl justify-between items-center text-onPrimary dark:text-primary">
					<span className="font-bold uppercase tracking-wide">ŁĄCZNIE</span>
					<span className="font-bold">{totalExpenses.toFixed(2)}</span>
				</div>
			</div>
		</div>
	);
}
