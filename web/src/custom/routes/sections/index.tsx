import { Navigate, type RouteObject } from "react-router";
import { dashboardRoutes } from "./dashboard";
import { GLOBAL_CONFIG } from "@/global-config";
import { authRoutes } from "./auth";

export const routesSection: RouteObject[] = [
  ...authRoutes,
  ...dashboardRoutes,
  { path: "*", element: <Navigate to={GLOBAL_CONFIG.defaultRoute} replace /> },
];
