import { Navigate, type RouteObject } from "react-router";
import { authRoutes } from "../../../routes/sections/auth";
import { dashboardRoutes } from "./dashboard";
import { mainRoutes } from "../../../routes/sections/main";

export const routesSection: RouteObject[] = [
	// Auth
	...authRoutes,
	// Dashboard
	...dashboardRoutes,
	// Main
	...mainRoutes,
	// No Match
	{ path: "*", element: <Navigate to="/404" replace /> },
];
