import { Navigate, type RouteObject } from "react-router";
import { dashboardRoutes } from "./dashboard";
import { GLOBAL_CONFIG } from "@/global-config";

export const routesSection: RouteObject[] = [
	...dashboardRoutes,
	{ path: "*", element: <Navigate to={GLOBAL_CONFIG.defaultRoute} replace /> },
];
