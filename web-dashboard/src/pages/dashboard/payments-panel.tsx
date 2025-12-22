import { Wallet, MoveRight, CheckCircle2, Circle } from "lucide-react";
import Avatar from "@/components/ui/avatar";
import { formatNumber } from "@shared/locale/number";
import type { Member } from "@shared/api/types/members";
import type { Payment } from "@shared/api/types/payments";

export default function PaymentsPanel({
	payments,
	members,
	isLoading = false,
}: {
	payments: Payment[];
	members: Member[];
	isLoading?: boolean;
}) {
	return (
		<div className="lg:col-span-4 bg-background border border-border rounded-2xl shadow-sm flex flex-col lg:overflow-hidden order-3">
			<div className="p-4 md:p-5 border-b border-border bg-primary dark:bg-primary/20 rounded-t-2xl">
				<div className="flex items-center gap-2 text-onPrimary dark:text-primary">
					<Wallet className="w-5 h-5" />
					<span className="text-sm font-semibold uppercase tracking-wider">Plan rozliczeń</span>
				</div>
			</div>

			<div className="p-4 space-y-3 lg:flex-1 lg:overflow-y-auto">
				{isLoading ? (
					<div className="min-h-[200px] lg:h-full flex flex-col items-center justify-center text-textSecondary">
						<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-2"></div>
						<p className="opacity-50">Ładowanie płatności...</p>
					</div>
				) : !payments || payments.length === 0 ? (
					<div className="min-h-[200px] lg:h-full flex flex-col items-center justify-center text-textSecondary opacity-50">
						<Wallet className="w-12 h-12 mb-2" />
						<p>Brak wyliczonych przelewów.</p>
						<p>Paragony muszą być podzielone.</p>
					</div>
				) : (
					payments.map((transfer, idx) => {
						const fromUser = members.find((p) => p.id === transfer.payer);
						const toUser = members.find((p) => p.id === transfer.receiver);
						return (
							<div key={idx} className="bg-background border border-border p-4 rounded-xl space-y-3">
								<div className="flex items-center justify-between">
									<div className="flex flex-col gap-1 items-start flex-1">
										<div className="text-xs text-textSecondary uppercase font-medium">Od</div>
										<div className="font-bold text-text flex items-center gap-2">
											<Avatar member={fromUser} size="sm" />
											<span className="truncate text-sm">{fromUser?.name}</span>
										</div>
									</div>

									<div className="flex flex-col items-center gap-2">
										<div className="text-xs font-semibold">{formatNumber(transfer.amount)}</div>
										<MoveRight className="text-primary w-10 h-10" />
									</div>

									<div className="flex flex-col gap-1 items-end flex-1">
										<div className="text-xs text-textSecondary uppercase font-medium">Do</div>
										<div className="font-bold text-text flex items-center gap-2 justify-end">
											<span className="truncate text-sm">{toUser?.name}</span>
											<Avatar member={toUser} size="sm" />
										</div>
									</div>
								</div>

								<div className={`flex items-center justify-center gap-2 ${transfer.completed ? "text-success" : "text-danger"}`}>
									{transfer.completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
									<span className="text-sm font-semibold">{transfer.completed ? "Zapłacone" : "Niezapłacone"}</span>
								</div>
							</div>
						);
					})
				)}
			</div>
		</div>
	);
}
