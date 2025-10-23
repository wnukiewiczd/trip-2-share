
import { Chart, useChart } from "@/components/chart";
import Icon from "@/components/icon/icon";
import { GLOBAL_CONFIG } from "@/global-config";
import { Button } from "@/ui/button";
import { Card, CardContent } from "@/ui/card";
import { Text, Title } from "@/ui/typography";
import { useState } from "react";
import BannerCard from "./banner-card";
import { useTranslation } from "react-i18next";
import SettlementsPayable from "./settlements-payable";



const monthlyRevenue = {
	series: [
		{
			name: "Revenue",
			data: [30, 40, 35, 50, 49, 70, 91, 60, 50, 55, 60, 65],
		},
	],
	categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
	percent: 5.44,
};

const transactions = [
	{ icon: "mdi:spotify", name: "Spotify Music", id: "#T11032", amount: 10000, time: "06:30 pm", status: "up" },
	{ icon: "mdi:medium", name: "Medium", id: "#T11032", amount: -26, time: "08:30 pm", status: "down" },
	{ icon: "mdi:uber", name: "Uber", id: "#T11032", amount: 210000, time: "08:40 pm", status: "up" },
	{ icon: "mdi:taxi", name: "Ola Cabs", id: "#T11032", amount: 210000, time: "07:40 pm", status: "up" },
];


export default function Dashboard() {
	const { t } = useTranslation();
	const [activeTab, setActiveTab] = useState("All Transaction");

	const numberOfActivities = {
	series: [44, 55, 41, 17],
	labels: [
            t("sys.dashboard.pub"),
            t("sys.dashboard.mountains"),
            t("sys.dashboard.shops"),
            t("sys.dashboard.meetings")
        ],
	 details: [
            { label: t("sys.dashboard.pub"), value: 23876 },
            { label: t("sys.dashboard.mountains"), value: 23876 },
            { label: t("sys.dashboard.shops"), value: 23876 },
            { label: t("sys.dashboard.meetings"), value: 23876 },
        ],
};

	const chartOptions = useChart({
		xaxis: { categories: monthlyRevenue.categories },
		chart: { toolbar: { show: false } },
		grid: { show: false },
		stroke: { curve: "smooth" },
		dataLabels: { enabled: false },
		yaxis: { show: false },
		legend: { show: false },
	});
	const donutOptions = useChart({
		labels: numberOfActivities.labels,
		legend: { show: false },
		dataLabels: { enabled: false },
		plotOptions: { pie: { donut: { size: "70%" } } },
	});


	return (
		<div className="flex flex-col gap-4 w-full">
			<SettlementsPayable />
			

			{/* 交易+收入区块 */}
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
				<Card className="lg:col-span-2 flex flex-col p-6">
					<div className="flex items-center gap-4 mb-4">
						<Text variant="body2" className="font-semibold">
							{t("sys.dashboard.expenses")}
						</Text>
						{/* <div className="flex gap-2">
							{["All Transaction", "Success", "Pending"].map((tab) => (
								<Button
									key={tab}
									size="sm"
									variant={activeTab === tab ? "default" : "ghost"}
									onClick={() => setActiveTab(tab)}
								>
									{tab}
								</Button>
							))}
						</div> */}
					</div>
					<div className="flex-1 overflow-x-auto">
						<table className="w-full text-sm">
							<tbody>
								{transactions.map((tx) => (
									<tr key={tx.name} className="border-b last:border-0">
										<td className="py-2 w-12">
											<span className="inline-flex items-center justify-center w-10 h-10 rounded-full">
												<Icon icon={tx.icon} size={20} />
											</span>
										</td>
										<td className="py-2">
											<div className="font-semibold">{tx.name}</div>
											<div className="text-xs">{tx.id}</div>
										</td>
										<td className="py-2 text-right font-bold">
											{tx.amount > 0 ? "+" : "-"}${Math.abs(tx.amount).toLocaleString()}
										</td>
										<td className="py-2 text-right">
											<span className={`text-xs font-bold ${tx.status === "up" ? "text-green-500" : "text-red-500"}`}>
												{tx.status === "up" ? (
													<Icon icon="mdi:arrow-up" size={14} />
												) : (
													<Icon icon="mdi:arrow-down" size={14} />
												)}{" "}
												{tx.status === "up" ? "+" : "-"}10.6%
											</span>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
					<div className="flex items-center justify-between mt-4 gap-2">
						<Button variant="outline" className="flex-1">
							{t("sys.dashboard.viewAll")}
						</Button>
						<Button className="flex-1">{t("sys.dashboard.createNew")}</Button>
					</div>
				</Card>
				<Card className="flex flex-col p-6">
					<Text variant="body2" className="font-semibold  mb-2">
						{t("sys.dashboard.numberOfActivities")}
					</Text>
					<div className="flex-1 flex flex-col items-center justify-center">
						<Chart type="donut" height={180} options={donutOptions} series={numberOfActivities.series} />
						<div className="w-full mt-4">
							{numberOfActivities.details.map((item, i) => (
								<div key={item.label} className="flex items-center justify-between mb-2">
									<div className="flex items-center gap-2">
										<span
											className={"inline-block w-3 h-3 rounded-full"}
											style={{ background: ["#3b82f6", "#f59e42", "#10b981", "#6366f1"][i] }}
										/>
										<Text variant="body2">{item.label}</Text>
									</div>
									<span className="font-bold">${item.value.toLocaleString()}</span>
								</div>
							))}
						</div>
					</div>
				</Card>
			</div>
		</div>
	);
}
