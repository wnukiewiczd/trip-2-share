import type { RouteObject } from "react-router";
import { Component } from "@/routes/sections/dashboard/utils";

export function getFrontendDashboardRoutes(): RouteObject[] {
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
    { path: "about-us", element: Component("/pages/sys/others/about-us") },
  ];
  return frontendDashboardRoutes;
}
