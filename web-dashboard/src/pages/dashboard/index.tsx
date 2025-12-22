import { useState } from "react";
import type { Receipt } from "@shared/api/types/receipts";
import { useActivity, useActivityReceipts, useActivityPayments } from "@/hooks/use-activity";
import Header from "./header";
import ActivityPanel from "./activity-panel";
import ReceiptsPanel from "./receipts-panel";
import PaymentsPanel from "./payments-panel";
import Modals from "./modals";

interface DashboardProps {
	activityId: string;
	onExit: () => void;
}

export default function Dashboard({ activityId, onExit }: DashboardProps) {
	const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);

	const { data: activity, isLoading: isLoadingActivity, error: activityError } = useActivity(activityId);
	const { data: receipts = [], isLoading: isLoadingReceipts } = useActivityReceipts(activityId);
	const { data: payments = [], isLoading: isLoadingPayments } = useActivityPayments(activityId);

	const isLoading = isLoadingActivity || isLoadingReceipts || isLoadingPayments;

	if (isLoading) {
		return (
			<div className="min-h-screen w-full bg-background flex items-center justify-center">
				<div className="text-center">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
					<p className="text-textSecondary">Ładowanie aktywności...</p>
				</div>
			</div>
		);
	}

	if (activityError || !activity) {
		return (
			<div className="min-h-screen w-full bg-background flex items-center justify-center">
				<div className="text-center">
					<p className="font-bold text-error">Nie udało się załadować aktywności.</p>
					<p className="font-semibold text-error mb-4">Podany identyfikator aktywności jest nieprawidłowy lub aktywność nie istnieje.</p>
					<button onClick={onExit} className="px-4 py-2 bg-primary text-onPrimary rounded-lg hover:opacity-90 transition-opacity">
						Wróć do strony głównej
					</button>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen w-full bg-background flex flex-col lg:h-screen lg:overflow-hidden">
			<Header onExit={onExit} />

			<main className="flex-1 p-4 lg:p-6 flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:overflow-hidden">
				<ActivityPanel activity={activity} />
				<ReceiptsPanel receipts={receipts} setSelectedReceipt={setSelectedReceipt} />
				<PaymentsPanel payments={payments} members={activity.members} isLoading={isLoadingPayments} />
			</main>

			<Modals members={activity.members} selectedReceipt={selectedReceipt} setSelectedReceipt={setSelectedReceipt} />
		</div>
	);
}
