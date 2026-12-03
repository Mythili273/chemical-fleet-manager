import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

const expectedRoutes = [
  "/",
  "/about",
  "/services",
  "/fleet",
  "/how-it-works",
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
];

describe("App routing", () => {
  it.each(expectedRoutes)("matches a page for %s instead of falling back to not found", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes(path);

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});
