import Icon from "@/components/icon/icon";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { Progress } from "@/ui/progress";
import { Title } from "@/ui/typography";
import { cn } from "@/utils";
import { useState } from "react";
import { useTranslation } from "react-i18next";


const dashboardData = {
	webAnalytic: {
		day: {
			pageViews: 32124,
			pageViewsChange: 4.2,
			avgTime: "3m 16s",
			avgTimeChange: -0.2,
			chart: {
				series: [
					{ name: "Natural", data: [40000, 60000, 90000, 100000, 80000, 70000, 60000, 50000, 70000, 90000, 80000, 90000] },
					{ name: "Referral", data: [30000, 40000, 50000, 60000, 50000, 40000, 30000, 40000, 50000, 60000, 50000, 40000] },
					{ name: "Direct", data: [50000, 60000, 40000, 30000, 40000, 50000, 60000, 70000, 80000, 70000, 60000, 50000] },
				],
				categories: ["01 Jun", "02 Jun", "03 Jun", "04 Jun", "05 Jun", "06 Jun", "07 Jun", "08 Jun", "09 Jun", "10 Jun", "11 Jun", "12 Jun"],
			},
		},
		week: {
			pageViews: 210324,
			pageViewsChange: 2.1,
			avgTime: "3m 10s",
			avgTimeChange: -0.5,
			chart: {
				series: [
					{ name: "Natural", data: [400000, 600000, 900000, 1000000, 800000, 700000, 600000, 500000, 700000, 900000, 800000, 900000] },
					{ name: "Referral", data: [300000, 400000, 500000, 600000, 500000, 400000, 300000, 400000, 500000, 600000, 500000, 400000] },
					{ name: "Direct", data: [500000, 600000, 400000, 300000, 400000, 500000, 600000, 700000, 800000, 700000, 600000, 500000] },
				],
				categories: ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5", "Week 6", "Week 7", "Week 8", "Week 9", "Week 10", "Week 11", "Week 12"],
			},
		},
		month: {
			pageViews: 420354,
			pageViewsChange: 4.8,
			avgTime: "3m 18s",
			avgTimeChange: -0.3,
			chart: {
				series: [
					{ name: "Natural", data: [50000, 60000, 65000, 67000, 62000, 64000, 66000, 68000, 69000, 70000, 71000, 72000] },
					{ name: "Referral", data: [40000, 42000, 43000, 44000, 45000, 46000, 47000, 48000, 49000, 50000, 51000, 52000] },
					{ name: "Direct", data: [45000, 47000, 48000, 49000, 50000, 51000, 52000, 53000, 54000, 55000, 56000, 57000] },
				],
				categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
			},
		},
	},
	visitor: {
		day: { value: 149328, change: 5.2, tip: "vs last day" },
		week: { value: 749853, change: 8.4, tip: "vs last week" },
		month: { value: 1749853, change: 12.4, tip: "vs last year" },
	},
	conversionRate: {
		day: { value: 6.8, change: -1.8, tip: "vs last day" },
		week: { value: 7.0, change: 0.2, tip: "vs last week" },
		month: { value: 7.2, change: 0.8, tip: "vs last year" },
	},
	adCampaign: {
		day: { value: 17333, change: 2.3, tip: "vs last day" },
		week: { value: 114987, change: 6.1, tip: "vs last week" },
		month: { value: 214987, change: 15.6, tip: "vs last year" },
	},
	topPages: {
		day: [
			{ url: "/dashboard", views: 6485, viewsChange: 1.7, unique: 1078, uniqueChange: 1.2 },
			{ url: "/affiliate", views: 3687, viewsChange: 1.4, unique: 801, uniqueChange: 0.9 },
			{ url: "/contract", views: 2918, viewsChange: 2.6, unique: 655, uniqueChange: 1.4 },
			{ url: "/products", views: 4882, viewsChange: -0.7, unique: 936, uniqueChange: -0.3 },
			{ url: "/sign-in", views: 1527, viewsChange: 1.1, unique: 389, uniqueChange: 0.8 },
			{ url: "/about", views: 2103, viewsChange: -0.3, unique: 450, uniqueChange: -1.5 },
		],
		week: [
			{ url: "/dashboard", views: 36485, viewsChange: 2.7, unique: 11078, uniqueChange: 2.2 },
			{ url: "/affiliate", views: 23687, viewsChange: 1.9, unique: 9801, uniqueChange: 1.5 },
			{ url: "/contract", views: 12918, viewsChange: 3.1, unique: 7655, uniqueChange: 2.1 },
			{ url: "/products", views: 14882, viewsChange: -0.2, unique: 9936, uniqueChange: 0.1 },
			{ url: "/sign-in", views: 11527, viewsChange: 1.5, unique: 4389, uniqueChange: 1.2 },
			{ url: "/about", views: 12103, viewsChange: 0.3, unique: 5450, uniqueChange: -0.5 },
		],
		month: [
			{ url: "/dashboard", views: 76485, viewsChange: 4.7, unique: 21078, uniqueChange: 3.2 },
			{ url: "/affiliate", views: 43687, viewsChange: 2.4, unique: 18001, uniqueChange: 1.9 },
			{ url: "/contract", views: 22918, viewsChange: 4.6, unique: 16555, uniqueChange: 2.4 },
			{ url: "/products", views: 24882, viewsChange: 0.7, unique: 19360, uniqueChange: 0.3 },
			{ url: "/sign-in", views: 21527, viewsChange: 2.1, unique: 8389, uniqueChange: 1.8 },
			{ url: "/about", views: 22103, viewsChange: 0.8, unique: 9450, uniqueChange: -1.2 },
		],
	},
	sessionDevices: {
		day: [
			{ label: "Desktop", value: 42.1, color: "#3b82f6", icon: "mdi:desktop-mac" },
			{ label: "Mobile", value: 33.7, color: "#f59e42", icon: "mdi:cellphone" },
			{ label: "Tablet", value: 19.6, color: "#6366f1", icon: "mdi:tablet" },
		],
		week: [
			{ label: "Desktop", value: 42.1, color: "#3b82f6", icon: "mdi:desktop-mac" },
			{ label: "Mobile", value: 33.7, color: "#f59e42", icon: "mdi:cellphone" },
			{ label: "Tablet", value: 19.6, color: "#6366f1", icon: "mdi:tablet" },
		],
		month: [
			{ label: "Desktop", value: 42.1, color: "#3b82f6", icon: "mdi:desktop-mac" },
			{ label: "Mobile", value: 33.7, color: "#f59e42", icon: "mdi:cellphone" },
			{ label: "Tablet", value: 19.6, color: "#6366f1", icon: "mdi:tablet" },
		],
	},
	topChannels: {
		day: [
			{ name: "Google", percent: 40, total: 31731, icon: "logos:google-icon" },
			{ name: "Instagram", percent: 30, total: 23798, icon: "skill-icons:instagram" },
			{ name: "Facebook", percent: 15, total: 11889, icon: "logos:facebook" },
			{ name: "X", percent: 13, total: 10318, icon: "ri:twitter-x-fill" },
		],
		week: [
			{ name: "Google", percent: 38, total: 61731, icon: "logos:google-icon" },
			{ name: "Instagram", percent: 32, total: 43798, icon: "skill-icons:instagram" },
			{ name: "Facebook", percent: 17, total: 21889, icon: "logos:facebook" },
			{ name: "X", percent: 11, total: 20318, icon: "ri:twitter-x-fill" },
		],
		month: [
			{ name: "Google", percent: 41, total: 131731, icon: "logos:google-icon" },
			{ name: "Instagram", percent: 29, total: 123798, icon: "skill-icons:instagram" },
			{ name: "Facebook", percent: 16, total: 61189, icon: "logos:facebook" },
			{ name: "X", percent: 12, total: 40318, icon: "ri:twitter-x-fill" },
		],
	},
	trafficData: {
		day: [
			{ source: "Direct", visits: 1500, unique: 1200, bounce: 40, duration: "00:03:45", progress: 60 },
			{ source: "Natural", visits: 3000, unique: 2500, bounce: 35, duration: "00:04:20", progress: 75 },
			{ source: "Referral", visits: 1000, unique: 850, bounce: 45, duration: "00:03:10", progress: 80 },
			{ source: "Social Media", visits: 2000, unique: 1800, bounce: 50, duration: "00:02:50", progress: 40 },
			{ source: "Email Campaign", visits: 800, unique: 700, bounce: 30, duration: "00:05:00", progress: 55 },
		],
		week: [
			{ source: "Direct", visits: 11500, unique: 11200, bounce: 38, duration: "00:03:35", progress: 62 },
			{ source: "Natural", visits: 23000, unique: 22500, bounce: 33, duration: "00:04:10", progress: 78 },
			{ source: "Referral", visits: 11000, unique: 9850, bounce: 43, duration: "00:03:00", progress: 82 },
			{ source: "Social Media", visits: 12000, unique: 11800, bounce: 48, duration: "00:02:40", progress: 45 },
			{ source: "Email Campaign", visits: 3800, unique: 3700, bounce: 28, duration: "00:05:10", progress: 59 },
		],
		month: [
			{ source: "Direct", visits: 31500, unique: 31200, bounce: 36, duration: "00:03:25", progress: 65 },
			{ source: "Natural", visits: 53000, unique: 52500, bounce: 31, duration: "00:04:00", progress: 80 },
			{ source: "Referral", visits: 21000, unique: 19850, bounce: 41, duration: "00:02:50", progress: 85 },
			{ source: "Social Media", visits: 22000, unique: 21800, bounce: 46, duration: "00:02:30", progress: 50 },
			{ source: "Email Campaign", visits: 7800, unique: 7700, bounce: 26, duration: "00:05:20", progress: 63 },
		],
	},
};

// ---------------------- 组件区 ----------------------
function Trend({ value }: { value: number }) {
	const trendClass = value > 0 ? "text-success" : value < 0 ? "text-error" : "text-muted-foreground";
	return (
		<span className={cn(trendClass, "flex items-center gap-1 font-bold")}>
			{value > 0 ? (
				<Icon icon="mdi:arrow-up" className="inline-block align-middle" size={16} />
			) : value < 0 ? (
				<Icon icon="mdi:arrow-down" className="inline-block align-middle" size={16} />
			) : null}
			{Math.abs(value)}%
		</span>
	);
}

export default function MyActivities() {
	 const { t } = useTranslation();
	const [timeType, setTimeType] = useState<"day" | "week" | "month">("day");
	const trafficData = dashboardData.trafficData[timeType];
	return (
		<div className="flex flex-col gap-4">
			<div className="grid grid-cols-12 gap-4">
				{/* Traffic data */}
				<Card className="col-span-12">
					<CardHeader className="flex flex-row items-center justify-between pb-2">
						<CardTitle>
							<Title as="h3" className="text-lg">
								 {t("sys.my_activities.my_activities")}
							</Title>
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="overflow-x-auto">
							<table className="w-full text-sm">
								<thead>
									<tr>
										<th className="text-left p-2">Data wyjazdu</th>
										<th className="text-right p-2">Liczba uczestników</th>
										<th className="text-right p-2">Liczba kobiet</th>
										<th className="text-right p-2">Lączny koszt</th>
										<th className="text-right p-2">Czas trwania wyjazdu</th>
										<th className="text-left p-2">Ocena wyjazdu(%)</th>
									</tr>
								</thead>
								<tbody>
									{trafficData.map((row) => (
										<tr key={row.source} className="border-t">
											<td className="p-2 font-mono">{row.source}</td>
											<td className="p-2 text-right">{row.visits.toLocaleString()}</td>
											<td className="p-2 text-right">{row.unique.toLocaleString()}</td>
											<td className="p-2 text-right">
												<div className="flex items-center gap-2 justify-end">
													<Trend value={row.bounce} />
												</div>
											</td>
											<td className="p-2 text-right">{row.duration}</td>
											<td className="p-2">
												<div className="flex items-center gap-2">
													<Progress value={row.progress} />
													<span className="text-xs ml-2 align-middle">{row.progress}%</span>
												</div>
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
