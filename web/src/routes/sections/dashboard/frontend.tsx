import type { RouteObject } from "react-router";
import { Navigate } from "react-router";
import { Component } from "./utils";

export function getFrontendDashboardRoutes(): RouteObject[] {
  const frontendDashboardRoutes: RouteObject[] = [
    { path: "dashboard", element: Component("/pages/dashboard") },
    { path: "activities", element: Component("/pages/activities") },
    {
      path: "activities/:activityId/who-are-you",
      element: Component("/pages/activities/[activityId]/who-are-you"),
    },
    {
      path: "activities/:activityId/receipts",
      element: Component("/pages/activities/[activityId]/receipts"),
    },
    {
      path: "activities/:activityId",
      element: Component("/pages/activities/[activityId]/index"),
    },
    {
      path: "activities/:activityId/receipts/:receiptId",
      element: Component(
        "/pages/activities/[activityId]/receipts/[receiptId]/index"
      ),
    },
    {
      path: "components",
      children: [
        { index: true, element: <Navigate to="animate" replace /> },
        { path: "animate", element: Component("/pages/components/animate") },
        { path: "scroll", element: Component("/pages/components/scroll") },
        {
          path: "multi-language",
          element: Component("/pages/components/multi-language"),
        },
        { path: "icon", element: Component("/pages/components/icon") },
        { path: "upload", element: Component("/pages/components/upload") },
        { path: "chart", element: Component("/pages/components/chart") },
        { path: "toast", element: Component("/pages/components/toast") },
      ],
    },
    {
      path: "functions",
      children: [
        { index: true, element: <Navigate to="clipboard" replace /> },
        { path: "clipboard", element: Component("/pages/functions/clipboard") },
        {
          path: "token_expired",
          element: Component("/pages/functions/token-expired"),
        },
      ],
    },
    {
      path: "management",
      children: [
        { index: true, element: <Navigate to="user" replace /> },
        {
          path: "user",
          children: [
            { index: true, element: <Navigate to="profile" replace /> },
            {
              path: "profile",
              element: Component("/pages/management/user/profile"),
            },
            {
              path: "account",
              element: Component("/pages/management/user/account"),
            },
          ],
        },
        {
          path: "system",
          children: [
            { index: true, element: <Navigate to="permission" replace /> },
            {
              path: "permission",
              element: Component("/pages/management/system/permission"),
            },
            {
              path: "role",
              element: Component("/pages/management/system/role"),
            },
            {
              path: "user",
              element: Component("/pages/management/system/user"),
            },
            {
              path: "user/:id",
              element: Component("/pages/management/system/user/detail"),
            },
          ],
        },
      ],
    },
    {
      path: "menu_level",
      children: [
        { index: true, element: <Navigate to="1a" replace /> },
        { path: "1a", element: Component("/pages/menu-level/menu-level-1a") },
        {
          path: "1b",
          children: [
            { index: true, element: <Navigate to="2a" replace /> },
            {
              path: "2a",
              element: Component(
                "/pages/menu-level/menu-level-1b/menu-level-2a"
              ),
            },
            {
              path: "2b",
              children: [
                { index: true, element: <Navigate to="3a" replace /> },
                {
                  path: "3a",
                  element: Component(
                    "/pages/menu-level/menu-level-1b/menu-level-2b/menu-level-3a"
                  ),
                },
                {
                  path: "3b",
                  element: Component(
                    "/pages/menu-level/menu-level-1b/menu-level-2b/menu-level-3b"
                  ),
                },
              ],
            },
          ],
        },
      ],
    },
    { path: "calendar", element: Component("/pages/sys/others/calendar") },
    { path: "kanban", element: Component("/pages/sys/others/kanban") },
    { path: "about-us", element: Component("/pages/sys/others/about-us") },
  ];
  return frontendDashboardRoutes;
}
