import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
  deduplicateAdminUsers,
  ensureInitialAdminUser,
  hashPassword,
  INITIAL_ADMIN_EMAIL,
  isAdminRole,
  verifyPassword,
  type AdminRole,
  type AdminSession,
  type AdminUser,
} from "@/lib/admin";

const AdminUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  passwordHash: z.string(),
  passwordModified: z.boolean().optional(),
  role: z.enum(["Super Admin", "Fleet Manager", "Dispatcher", "Viewer"]),
  active: z.boolean(),
  createdAt: z.string(),
  lastLogin: z.string(),
});

const LoginInputSchema = z.object({
  email: z.string().trim().min(1, "Email is required."),
  password: z.string().min(1, "Password is required."),
  clientUsers: z.array(AdminUserSchema).optional(),
});

const SetupInputSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(80),
  password: z.string().min(8, "Password must be at least 8 characters."),
  clientUsers: z.array(AdminUserSchema).optional(),
});

const UpdatePasswordInputSchema = z.object({
  email: z.string().trim().email(),
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, "New password must be at least 8 characters."),
  clientUsers: z.array(AdminUserSchema).optional(),
});

export interface ServerAdminAuthResult {
  ok: boolean;
  error?: string;
  session?: AdminSession;
  adminUser?: AdminUser;
}

export interface ServerAdminStatusResult {
  registeredEmail: string;
  requiresSetup: boolean;
  seededUsers: AdminUser[];
}

export interface ServerAdminSetupResult {
  ok: boolean;
  error?: string;
  adminUser?: AdminUser;
}

async function getDbFilePath(): Promise<string | null> {
  try {
    const path = await import("node:path");
    return path.join(process.cwd(), "data", "admin-db.json");
  } catch {
    return null;
  }
}

async function readServerAdminDb(): Promise<AdminUser[]> {
  try {
    const fs = await import("node:fs/promises");
    const dbPath = await getDbFilePath();
    if (!dbPath) return [];
    const raw = await fs.readFile(dbPath, "utf8");
    const parsed = JSON.parse(raw) as { adminUsers?: unknown };
    if (!Array.isArray(parsed.adminUsers)) return [];
    const validated: AdminUser[] = [];
    for (const item of parsed.adminUsers) {
      const check = AdminUserSchema.safeParse(item);
      if (check.success) {
        validated.push(check.data);
      }
    }
    return deduplicateAdminUsers(validated);
  } catch {
    return [];
  }
}

async function writeServerAdminDb(users: AdminUser[]): Promise<boolean> {
  try {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const dbPath = await getDbFilePath();
    if (!dbPath) return false;
    await fs.mkdir(path.dirname(dbPath), { recursive: true });
    await fs.writeFile(
      dbPath,
      JSON.stringify(
        {
          updatedAt: new Date().toISOString(),
          adminUsers: deduplicateAdminUsers(users),
        },
        null,
        2,
      ),
      "utf8",
    );
    return true;
  } catch {
    return false;
  }
}

function mergeAdminUsers(serverUsers: AdminUser[], clientUsers: AdminUser[]): AdminUser[] {
  // Server DB records take precedence for the same email; legacy un-modified admin@gmail.com is ignored if real users exist.
  const combined = [...serverUsers, ...clientUsers];
  return deduplicateAdminUsers(combined);
}

async function resolveConfiguredAdminFromEnv() {
  const envEmail = typeof process !== "undefined" ? process.env["ADMIN_EMAIL"] : undefined;
  const envPassword = typeof process !== "undefined" ? process.env["ADMIN_PASSWORD"] : undefined;
  const envPasswordHash =
    typeof process !== "undefined" ? process.env["ADMIN_PASSWORD_HASH"] : undefined;

  const configuredEmail = (envEmail?.trim() || INITIAL_ADMIN_EMAIL).toLowerCase();
  const configuredHash =
    envPassword && envPassword.length > 0
      ? await hashPassword(envPassword)
      : envPasswordHash?.trim() || "";

  return { configuredEmail, configuredHash };
}

export async function authenticateAdminCredentials(
  email: string,
  password: string,
  users: AdminUser[],
  envConfig?: { adminEmail?: string; adminPassword?: string; adminPasswordHash?: string },
): Promise<ServerAdminAuthResult> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password) {
    return { ok: false, error: "Email and password are required." };
  }

  const configuredEmail = (envConfig?.adminEmail?.trim() || INITIAL_ADMIN_EMAIL).toLowerCase();
  const envPlain = envConfig?.adminPassword;
  const configuredHash =
    envPlain && envPlain.length > 0
      ? await hashPassword(envPlain)
      : envConfig?.adminPasswordHash?.trim() || "";

  // Seed initial Super Admin only when an explicit env password/hash is provided.
  const hydratedUsers = configuredHash
    ? ensureInitialAdminUser(users, configuredEmail, configuredHash)
    : users;

  const matched = hydratedUsers.find(
    (candidate) => candidate.email.trim().toLowerCase() === normalizedEmail,
  );

  if (!matched || !matched.passwordHash) {
    return { ok: false, error: "Invalid credentials." };
  }
  if (!matched.active) {
    return {
      ok: false,
      error: "This account is deactivated. Contact your Super Admin.",
    };
  }

  // If using initial env account and admin has not changed password in-app, allow matching either DB hash or env hash.
  const targetHash =
    normalizedEmail === configuredEmail && configuredHash && !matched.passwordModified
      ? configuredHash
      : matched.passwordHash;

  const valid = await verifyPassword(password, targetHash);
  if (!valid) {
    return { ok: false, error: "Invalid credentials." };
  }

  const resolvedRole: AdminRole =
    normalizedEmail === configuredEmail && !isAdminRole(matched.role)
      ? "Super Admin"
      : matched.role;

  if (!isAdminRole(resolvedRole)) {
    return {
      ok: false,
      error: "Access denied: Non-admin accounts cannot access the Admin Panel.",
    };
  }

  return {
    ok: true,
    adminUser: {
      ...matched,
      role: resolvedRole,
    },
    session: {
      userId: matched.id,
      name: matched.name,
      email: matched.email,
      role: resolvedRole,
      signedInAt: new Date().toISOString(),
    },
  };
}

export const getAdminAuthStatusFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<ServerAdminStatusResult> => {
    const { configuredEmail, configuredHash } = await resolveConfiguredAdminFromEnv();
    let serverUsers = await readServerAdminDb();

    if (configuredHash) {
      const updated = ensureInitialAdminUser(serverUsers, configuredEmail, configuredHash);
      if (updated.length !== serverUsers.length || updated[0] !== serverUsers[0]) {
        await writeServerAdminDb(updated);
      }
      serverUsers = updated;
    }

    const hasSuperAdmin = serverUsers.some(
      (u) => u.active && u.role === "Super Admin" && Boolean(u.passwordHash),
    );

    return {
      registeredEmail: configuredEmail,
      requiresSetup: !hasSuperAdmin,
      seededUsers: serverUsers,
    };
  },
);

export const setupSuperAdminFn = createServerFn({ method: "POST" })
  .validator((input: unknown) => SetupInputSchema.parse(input))
  .handler(async ({ data }): Promise<ServerAdminSetupResult> => {
    const serverUsers = await readServerAdminDb();
    const { configuredEmail, configuredHash } = await resolveConfiguredAdminFromEnv();
    const mergedExisting = mergeAdminUsers(serverUsers, data.clientUsers ?? []);

    const alreadyHasSuperAdmin =
      Boolean(configuredHash) ||
      mergedExisting.some(
        (u) =>
          u.active &&
          u.role === "Super Admin" &&
          Boolean(u.passwordHash) &&
          u.passwordModified === true,
      );

    if (alreadyHasSuperAdmin || serverUsers.some((u) => u.active && u.role === "Super Admin")) {
      return {
        ok: false,
        error: "Super Admin credentials are already configured. Please sign in.",
      };
    }

    const targetEmail = data.email.trim().toLowerCase() || configuredEmail;
    const passwordHash = await hashPassword(data.password);
    const today = new Date().toISOString().slice(0, 10);

    const createdSuperAdmin: AdminUser = {
      id: "user-super-admin",
      name: data.name.trim() || "Super Admin",
      email: targetEmail,
      passwordHash,
      passwordModified: true,
      role: "Super Admin",
      active: true,
      createdAt: today,
      lastLogin: "Never",
    };

    const nextUsers = deduplicateAdminUsers([
      createdSuperAdmin,
      ...mergedExisting.filter((u) => u.email.trim().toLowerCase() !== targetEmail),
    ]);

    await writeServerAdminDb(nextUsers);

    return {
      ok: true,
      adminUser: createdSuperAdmin,
    };
  });

export const verifyAdminLoginFn = createServerFn({ method: "POST" })
  .validator((input: unknown) => LoginInputSchema.parse(input))
  .handler(async ({ data }): Promise<ServerAdminAuthResult> => {
    const envEmail = typeof process !== "undefined" ? process.env["ADMIN_EMAIL"] : undefined;
    const envPassword = typeof process !== "undefined" ? process.env["ADMIN_PASSWORD"] : undefined;
    const envPasswordHash =
      typeof process !== "undefined" ? process.env["ADMIN_PASSWORD_HASH"] : undefined;

    const serverUsers = await readServerAdminDb();
    const mergedUsers = mergeAdminUsers(serverUsers, data.clientUsers ?? []);

    const result = await authenticateAdminCredentials(data.email, data.password, mergedUsers, {
      ...(envEmail ? { adminEmail: envEmail } : {}),
      ...(envPassword ? { adminPassword: envPassword } : {}),
      ...(envPasswordHash ? { adminPasswordHash: envPasswordHash } : {}),
    });

    if (result.ok && result.session && result.adminUser && serverUsers.length > 0) {
      const today = new Date().toISOString().slice(0, 10);
      const updated = serverUsers.map((u) =>
        u.id === result.adminUser?.id ||
        u.email.toLowerCase() === result.session?.email.toLowerCase()
          ? { ...u, lastLogin: today }
          : u,
      );
      await writeServerAdminDb(updated);
    }

    return result;
  });

export const updateAdminPasswordServerFn = createServerFn({ method: "POST" })
  .validator((input: unknown) => UpdatePasswordInputSchema.parse(input))
  .handler(async ({ data }): Promise<{ ok: boolean; error?: string; passwordHash?: string }> => {
    const serverUsers = await readServerAdminDb();
    const mergedUsers = mergeAdminUsers(serverUsers, data.clientUsers ?? []);
    const targetEmail = data.email.trim().toLowerCase();
    const target = mergedUsers.find((u) => u.email.trim().toLowerCase() === targetEmail);

    if (!target || !target.passwordHash) {
      return { ok: false, error: "Admin account record not found." };
    }

    const currentMatches = await verifyPassword(data.currentPassword, target.passwordHash);
    if (!currentMatches) {
      return { ok: false, error: "Current password is incorrect." };
    }

    const nextHash = await hashPassword(data.newPassword);
    const updatedUsers = mergedUsers.map((u) =>
      u.email.trim().toLowerCase() === targetEmail
        ? { ...u, passwordHash: nextHash, passwordModified: true }
        : u,
    );
    await writeServerAdminDb(updatedUsers);

    return { ok: true, passwordHash: nextHash };
  });
