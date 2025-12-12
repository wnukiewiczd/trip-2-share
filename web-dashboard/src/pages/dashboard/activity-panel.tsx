import type { Activity } from "@shared/api/types/activities";
import type { Member } from "@shared/api/types/members";
import { SquareChartGantt, CaseSensitive, HandCoins, Calendar1 } from "lucide-react";
import Avatar from "@/components/ui/avatar";
import { formatToLocalDate } from "@shared/locale/datetime";

export default function ActivityPanel({ activity }: { activity: Activity }) {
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
					<div className="h-full overflow-y-auto space-y-3">
						<div>
							<div className="flex items-center gap-2">
								<CaseSensitive className="w-4 h-4 text-textSecondary mb-1" />
								<span className="text-textSecondary mb-0.5">Nazwa aktywności</span>
							</div>
							<h2 className="ml-6 text-base font-semibold text-text">{activity.title}</h2>
						</div>

						<div>
							<div className="flex items-center gap-2">
								<Calendar1 className="w-4 h-4 text-textSecondary mb-1" />
								<span className="text-textSecondary mb-0.5">Data</span>
							</div>
							<p className="ml-6 text-text ">{formatToLocalDate(activity.date)}</p>
						</div>

						<div>
							<div className="flex items-center gap-2">
								<HandCoins className="w-4 h-4 text-textSecondary mb-1" />
								<span className="text-textSecondary mb-0.5">Status rozliczenia</span>
							</div>
							<span className={"ml-6 " + (activity.status === "unsettled" ? "text-danger" : "text-success")}>
								{activity.status === "unsettled" ? "Nierozliczona" : "Rozliczona"}
							</span>
						</div>
					</div>
				</div>

				<div className="lg:min-h-1/2">
					<div className="lg:h-full border border-border rounded-xl overflow-hidden">
						<div className="p-3 border-b border-border text-onPrimary dark:text-primary bg-primary dark:bg-primary/20 text-xs font-semibold uppercase flex items-center gap-2">
							<h3 className="tracking-wider">Uczestnicy</h3>
							<span>({activity.members.length})</span>
						</div>
						<div className="p-1 overflow-y-auto max-h-full">
							{activity.members.map((member: Member) => (
								<div key={member.id} className="flex items-center gap-3 p-2 rounded-lg">
									<Avatar member={member} />
									<div className="flex flex-col">
										<span className="font-semibold text-text">{member.nickname}</span>
										{member.first_name && member.last_name && (
											<span className="text-xs text-textSecondary">
												{member.first_name} {member.last_name}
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
