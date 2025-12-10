import { useEffect, useState } from "react";
import type { Activity, Receipt } from "@/_mock/types";
import { useNavigate } from "react-router-dom";
import { MOCK_ACTIVITY } from "@/_mock/data";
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
	const navigate = useNavigate();

	const [activity] = useState<Activity>(MOCK_ACTIVITY);
	const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);

	useEffect(() => {
		if (activityId !== MOCK_ACTIVITY.id) {
			navigate("/");
		}
	}, [activityId, navigate]);

	return (
		<div className="min-h-screen w-full bg-background flex flex-col lg:h-screen lg:overflow-hidden">
			<Header onExit={onExit} />

			<main className="flex-1 p-4 lg:p-6 flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:overflow-hidden">
				<ActivityPanel activity={activity} />
				<ReceiptsPanel activity={activity} setSelectedReceipt={setSelectedReceipt} />
				<PaymentsPanel activity={activity} />
			</main>

			<Modals activity={activity} selectedReceipt={selectedReceipt} setSelectedReceipt={setSelectedReceipt} />
		</div>
	);
}
