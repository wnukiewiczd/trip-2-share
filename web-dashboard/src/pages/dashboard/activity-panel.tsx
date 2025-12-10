import type { Activity } from "@/_mock/types";
import { SquareChartGantt } from "lucide-react";
import Avatar from "@/components/ui/avatar";
import { formatToLocalDate } from "@shared/locale/datetime";

export default function ActivityPanel({ activity }: { activity: Activity }) {
	const creator = activity.participants.find((p) => p.id === activity.creatorId);

	return (
		<div className="lg:col-span-3 bg-background border border-border rounded-2xl shadow-sm flex flex-col lg:overflow-hidden order-1">
			<div className="p-4 md:p-5 border-b border-border rounded-t-2xl bg-primary dark:bg-primary/20">
				<div className="flex items-center gap-2 text-onPrimary dark:text-primary">
					<SquareChartGantt className="w-5 h-5" />
					<span className="text-sm font-semibold uppercase tracking-wider">Aktywność</span>
				</div>
			</div>

			<div className="p-4 md:p-5 flex flex-col justify-between lg:h-full gap-6 lg:overflow-y-auto">
				<div>
					<h3 className="text-xs font-semibold text-textSecondary uppercase tracking-wider mb-3">Szczegóły</h3>

					<div className="h-full overflow-y-auto space-y-3">
						<div>
							<span className="text-xs text-textSecondary block mb-0.5">Tytuł</span>
							<h2 className="text-base font-semibold text-text">{activity.name}</h2>
						</div>

						<div>
							<span className="text-xs text-textSecondary block mb-0.5">Data aktywności</span>
							<p className="text-sm text-text">{formatToLocalDate(activity.createdAt)}</p>
						</div>

						<div>
							<span className="text-xs text-textSecondary block mb-0.5">Założyciel</span>
							<div className="flex items-center gap-2 mt-1">
								<Avatar participant={creator} size="sm" />
								<span className="text-sm text-text font-medium">{creator?.nickname || "Nieznany"}</span>
							</div>
						</div>
					</div>
				</div>

				<div className="lg:min-h-1/2">
					<div className="lg:h-full border border-border rounded-xl overflow-hidden">
						<div className="p-3 border-b border-border text-onPrimary dark:text-primary bg-primary dark:bg-primary/20 text-xs font-semibold uppercase flex items-center gap-2">
							<h3 className="tracking-wider">Uczestnicy</h3>
							<span>({activity.participants.length})</span>
						</div>
						<div className="p-1 overflow-y-auto max-h-full">
							{activity.participants.map((p) => (
								<div key={p.id} className="flex items-center gap-3 p-2 rounded-lg">
									<Avatar participant={p} />
									<div className="flex flex-col">
										<span className="text-sm font-semibold text-text">{p.nickname}</span>
										{p.firstName && p.lastName && (
											<span className="text-xs text-textSecondary">
												{p.firstName} {p.lastName}
											</span>
										)}
									</div>
								</div>
							))}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
