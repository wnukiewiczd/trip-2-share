import type { Activity } from "@/_mock/types";
import { Wallet, MoveRight } from "lucide-react";
import Avatar from "@/components/ui/avatar";

export default function PaymentsPanel({ activity }: { activity: Activity }) {
	return (
		<div className="lg:col-span-4 bg-background border border-border rounded-2xl shadow-sm flex flex-col lg:overflow-hidden order-3">
			<div className="p-4 md:p-5 border-b border-border bg-primary dark:bg-primary/20 rounded-t-2xl">
				<div className="flex items-center gap-2 text-onPrimary dark:text-primary">
					<Wallet className="w-5 h-5" />
					<span className="text-sm font-semibold uppercase tracking-wider">Plan rozliczeń</span>
				</div>
			</div>

			<div className="p-4 space-y-3 lg:flex-1 lg:overflow-y-auto">
				{activity.transfers.length === 0 ? (
					<div className="min-h-[200px] lg:h-full flex flex-col items-center justify-center text-textSecondary opacity-50">
						<Wallet className="w-12 h-12 mb-2" />
						<p>Brak wymaganych przelewów</p>
					</div>
				) : (
					activity.transfers.map((transfer, idx) => {
						const fromUser = activity.participants.find((p) => p.id === transfer.fromUserId);
						const toUser = activity.participants.find((p) => p.id === transfer.toUserId);
						return (
							<div key={idx} className="bg-background border border-border p-4 rounded-xl flex items-center justify-between">
								<div className="flex flex-col gap-1 items-start flex-1">
									<div className="text-xs text-textSecondary uppercase font-medium">Od</div>
									<div className="font-bold text-text flex items-center gap-2">
										<Avatar participant={fromUser} size="sm" />
										<span className="truncate text-sm">{fromUser?.nickname}</span>
									</div>
								</div>

								<div className="flex flex-col items-center gap-2">
									<div className="text-xs font-semibold">{transfer.amount.toFixed(2)}</div>
									<MoveRight className="text-primary w-10 h-10" />
								</div>

								<div className="flex flex-col gap-1 items-end flex-1">
									<div className="text-xs text-textSecondary uppercase font-medium">Do</div>
									<div className="font-bold text-text flex items-center gap-2 justify-end">
										<span className="truncate text-sm">{toUser?.nickname}</span>
										<Avatar participant={toUser} size="sm" />
									</div>
								</div>
							</div>
						);
					})
				)}
			</div>
		</div>
	);
}
