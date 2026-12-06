import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { adminNavigation } from "@/components/admin/admin-shell";
import { routeTree } from "@/routeTree.gen";

const expectedRoutes = [
  "/",
  "/about",
  "/services",
  "/categories",
  "/fleet",
  "/how-it-works",
  "/shipments",
  "/trip-enquiry",
  "/contact",
  "/trips",
  "/login",
  "/dashboard",
  "/drivers",
  "/company",
  "/expenses",
  "/payments",
  "/reports",
  "/admin",
  "/admin/dashboard",
  "/admin/login",
  "/admin/customers",
  "/admin/services",
  "/admin/categories",
  "/admin/enquiries",
  "/admin/content",
  "/admin/settings",
  "/admin/vehicles",
  "/admin/drivers",
  "/admin/shipments",
  "/admin/maintenance",
  "/admin/documents",
  "/admin/users",
  "/admin/reports",
  "/admin/notifications",
];

describe("App routing", () => {
  it.each(expectedRoutes)("matches a page for %s instead of falling back to not found", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes(path);

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("resolves every Admin Sidebar navigation item to a valid route", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const requiredTitles = [
      "Dashboard",
      "Customers",
      "Services",
      "Categories",
      "Shipments",
      "Enquiries",
      "Vehicles",
      "Drivers",
      "Maintenance",
      "Documents",
      "Website Content",
      "Reports",
      "Settings",
    ];

    for (const title of requiredTitles) {
      expect(adminNavigation.some((item) => item.title === title)).toBe(true);
    }

    for (const item of adminNavigation) {
      const matches = router.matchRoutes(item.url);
      expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
    }
  });
});
