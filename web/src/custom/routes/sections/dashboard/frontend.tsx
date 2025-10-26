import type { RouteObject } from "react-router";
import { Navigate } from "react-router";
import { Component } from "./utils";

export function getFrontendDashboardRoutess(): RouteObject[] {
  const frontendDashboardRoutes: RouteObject[] = [
    { path: "dashboard", element: Component("/custom/pages/dashboard") },
    { path: "activities", element: Component("/custom/pages/activities") },
    {
      path: "activities/:activityId/who-are-you",  
      element: Component("/custom/pages/activities/[activityId]/who-are-you"),
    },
    {
      path: "activities/:activityId/receipts",
      element: Component("/custom/pages/activities/[activityId]/receipts"),
    },
    {
      path: "activities/:activityId",  
      element: Component("/custom/pages/activities/[activityId]/index"),
    },
    {
      path: "components",
      children: [
        { index: true, element: <Navigate to="animate" replace /> },
        { path: "animate", element: Component("/pages/components/animate") },
        { path: "scroll", element: Component("/pages/components/scroll") },
        { path: "multi-language", element: Component("/pages/components/multi-language") },
        { path: "icon", element: Component("/pages/components/icon") },
        { path: "upload", element: Component("/pages/components/upload") },
        { path: "chart", element: Component("/pages/components/chart") },
        { path: "toast", element: Component("/pages/components/toast") },
      ],
    },
    { path: "about-us", element: Component("/pages/sys/others/about-us") },
  ];
  return frontendDashboardRoutes;
}
