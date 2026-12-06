import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type {
  AdminUser,
  CustomerRecord,
  DriverRecord,
  FleetDocument,
  MaintenanceRecord,
} from "@/lib/admin";
import type {
  CompanyDetails,
  ContactMessage,
  Lorry,
  ServiceCategory,
  ServiceOffering,
  Trip,
  TripEnquiry,
  WebsiteContent,
} from "@/lib/transport";

export interface ServerFleetDbPayload {
  trips: Trip[];
  lorries: Lorry[];
  company: CompanyDetails;
  enquiries: TripEnquiry[];
  drivers: DriverRecord[];
  maintenanceRecords: MaintenanceRecord[];
  documents: FleetDocument[];
  readNotificationIds: string[];
  customers: CustomerRecord[];
  categories: ServiceCategory[];
  services: ServiceOffering[];
  contactMessages: ContactMessage[];
  websiteContent: WebsiteContent;
}

const SaveFleetDbSchema = z.object({
  payload: z.record(z.string(), z.unknown()),
});

const SyncAdminUsersSchema = z.object({
  actorEmail: z.string().trim().email(),
  adminUsers: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      email: z.string(),
      passwordHash: z.string(),
      passwordModified: z.boolean().optional(),
      role: z.enum(["Super Admin", "Fleet Manager", "Dispatcher", "Viewer"]),
      active: z.boolean(),
      createdAt: z.string(),
      lastLogin: z.string(),
    }),
  ),
});

async function resolveDataFile(fileName: string): Promise<string | null> {
  try {
    const path = await import("node:path");
    return path.join(process.cwd(), "data", fileName);
  } catch {
    return null;
  }
}

export const loadFleetDbFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ found: boolean; payload?: ServerFleetDbPayload }> => {
    try {
      const fs = await import("node:fs/promises");
      const dbPath = await resolveDataFile("fleet-db.json");
      if (!dbPath) return { found: false };
      const raw = await fs.readFile(dbPath, "utf8");
      const parsed = JSON.parse(raw) as { payload?: ServerFleetDbPayload };
      if (!parsed.payload || typeof parsed.payload !== "object") {
        return { found: false };
      }
      return { found: true, payload: parsed.payload };
    } catch {
      return { found: false };
    }
  },
);

export const saveFleetDbFn = createServerFn({ method: "POST" })
  .validator((input: unknown) => SaveFleetDbSchema.parse(input))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    try {
      const fs = await import("node:fs/promises");
      const path = await import("node:path");
      const dbPath = await resolveDataFile("fleet-db.json");
      if (!dbPath) return { ok: false };
      await fs.mkdir(path.dirname(dbPath), { recursive: true });
      await fs.writeFile(
        dbPath,
        JSON.stringify(
          {
            updatedAt: new Date().toISOString(),
            payload: data.payload,
          },
          null,
          2,
        ),
        "utf8",
      );
      return { ok: true };
    } catch {
      return { ok: false };
    }
  });

export const syncAdminUsersServerFn = createServerFn({ method: "POST" })
  .validator((input: unknown) => SyncAdminUsersSchema.parse(input))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    try {
      const fs = await import("node:fs/promises");
      const path = await import("node:path");
      const dbPath = await resolveDataFile("admin-db.json");
      if (!dbPath) return { ok: false };

      let existingUsers: AdminUser[] = [];
      try {
        const raw = await fs.readFile(dbPath, "utf8");
        const parsed = JSON.parse(raw) as { adminUsers?: AdminUser[] };
        if (Array.isArray(parsed.adminUsers)) existingUsers = parsed.adminUsers;
      } catch {
        existingUsers = [];
      }

      const actorKey = data.actorEmail.trim().toLowerCase();
      const actorValid =
        existingUsers.length === 0 ||
        existingUsers.some(
          (u) => u.email.trim().toLowerCase() === actorKey && u.active && u.role !== "Viewer",
        );
      if (!actorValid) {
        return { ok: false };
      }

      await fs.mkdir(path.dirname(dbPath), { recursive: true });
      await fs.writeFile(
        dbPath,
        JSON.stringify(
          {
            updatedAt: new Date().toISOString(),
            adminUsers: data.adminUsers,
          },
          null,
          2,
        ),
        "utf8",
      );
      return { ok: true };
    } catch {
      return { ok: false };
    }
  });
