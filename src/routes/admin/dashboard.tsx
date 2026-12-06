import { createFileRoute } from "@tanstack/react-router";

import { AdminDashboardPage } from "@/components/admin/admin-dashboard-view";

export const Route = createFileRoute("/admin/dashboard")({
  component: AdminDashboardPage,
});
