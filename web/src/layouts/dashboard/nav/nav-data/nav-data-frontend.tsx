import { Icon } from "@/components/icon";
import type { NavProps } from "@/components/nav";

export const frontendNavData: NavProps["data"] = [
	{
		name: "sys.nav.dashboard",
		items: [
			{
				title: "sys.nav.dashboard",
				path: "/dashboard",
				icon: <Icon icon="material-symbols:dashboard" size="24" />,
			},
			{
				title: "sys.nav.my_activities",
				path: "/my-activities",
				icon: <Icon icon="mdi:party-popper" size="24" />,
			},
			{
				title: "sys.nav.about_us",
				path: "/about-us",
				icon: <Icon icon="mdi:account-group" size="24" />,
			},
		],
	},
];
