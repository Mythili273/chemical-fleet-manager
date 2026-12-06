import { createFileRoute } from "@tanstack/react-router";

import { AdminShell } from "@/components/admin/admin-shell";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Panel | ChemLine Logistics" },
      {
        name: "description",
        content:
          "Fleet operations admin panel for managing vehicles, drivers, shipments, maintenance, documents, users, reports, and notifications.",
      },
    ],
  }),
  component: AdminShell,
});
