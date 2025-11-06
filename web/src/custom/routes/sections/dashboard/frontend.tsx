import type { RouteObject } from "react-router";
import { Component } from "@/routes/sections/dashboard/utils";

export function getFrontendDashboardRoutes(): RouteObject[] {
  const frontendDashboardRoutes: RouteObject[] = [
    { path: "dashboard", element: Component("/custom/pages/dashboard") },
    { path: "profile", element: Component("/custom/pages/profile") },
    {
      path: "activities",
      children: [
        { index: true, element: Component("/custom/pages/activities") },
        {
          path: ":activityId",
          children: [
            {
              index: true,
              element: Component("/custom/pages/activities/[activityId]/index"),
            },
            {
              path: "who-are-you",
              element: Component(
                "/custom/pages/activities/[activityId]/who-are-you"
              ),
            },
            {
              path: "receipts",
              children: [
                {
                  index: true,
                  element: Component(
                    "/custom/pages/activities/[activityId]/receipts"
                  ),
                },
                {
                  path: "upload",
                  element: Component(
                    "/custom/pages/activities/[activityId]/receipts/upload"
                  ),
                },
                {
                  path: "create",
                  element: Component(
                    "/custom/pages/activities/[activityId]/receipts/create"
                  ),
                },
                {
                  path: ":receiptId",
                  element: Component(
                    "/custom/pages/activities/[activityId]/receipts/[receiptId]/index"
                  ),
                },
                {
                  path: ":receiptId/edit",
                  element: Component(
                    "/custom/pages/activities/[activityId]/receipts/[receiptId]/edit"
                  ),
                },
              ],
            },
          ],
        },
      ],
    },
    { path: "about-us", element: Component("/pages/sys/others/about-us") },
  ];
  return frontendDashboardRoutes;
}
