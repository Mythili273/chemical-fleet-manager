import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const content = fs.readFileSync(filePath, "utf8");
  const result = {};
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    const value = line.slice(eqIndex + 1).trim();
    result[key] = value;
  }
  return result;
}

function hashPasswordPbkdf2(password) {
  const iterations = 100000;
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto
    .pbkdf2Sync(password, Buffer.from(salt, "hex"), iterations, 32, "sha256")
    .toString("hex");
  return `pbkdf2$${iterations}$${salt}$${derived}`;
}

async function promptCredentials(defaultEmail) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    const enteredEmail = (await rl.question(`Super Admin Email [${defaultEmail}]: `)).trim();
    const adminEmail = (enteredEmail || defaultEmail).toLowerCase();
    const adminPassword = await rl.question("New Super Admin Password (min 8 chars): ");
    return { adminEmail, adminPassword };
  } finally {
    rl.close();
  }
}

const rootDir = process.cwd();
const envLocalPath = path.join(rootDir, ".env.local");
const devVarsPath = path.join(rootDir, ".dev.vars");
const envPath = path.join(rootDir, ".env");
const dbDir = path.join(rootDir, "data");
const dbPath = path.join(dbDir, "admin-db.json");

const mergedEnv = {
  ...parseEnvFile(envPath),
  ...parseEnvFile(devVarsPath),
  ...parseEnvFile(envLocalPath),
};

let adminEmail = (process.env.ADMIN_EMAIL || mergedEnv.ADMIN_EMAIL || "").trim().toLowerCase();
let adminPassword = process.env.ADMIN_PASSWORD || mergedEnv.ADMIN_PASSWORD || "";

if (!adminEmail || !adminPassword) {
  if (!process.stdin.isTTY) {
    console.error(
      "Missing ADMIN_EMAIL or ADMIN_PASSWORD. Pass them via env vars or run `npm run setup:admin` interactively, or create your password in the browser at /admin/login.",
    );
    process.exit(1);
  }
  const prompted = await promptCredentials(adminEmail || "mythilikumar273@gmail.com");
  adminEmail = prompted.adminEmail;
  adminPassword = prompted.adminPassword;
}

if (!adminEmail || adminPassword.length < 8) {
  console.error("Valid ADMIN_EMAIL and ADMIN_PASSWORD (at least 8 characters) are required.");
  process.exit(1);
}

const passwordHash = hashPasswordPbkdf2(adminPassword);
const today = new Date().toISOString().slice(0, 10);

let existingUsers = [];
if (fs.existsSync(dbPath)) {
  try {
    const existingDb = JSON.parse(fs.readFileSync(dbPath, "utf8"));
    if (Array.isArray(existingDb.adminUsers)) {
      existingUsers = existingDb.adminUsers;
    }
  } catch {
    existingUsers = [];
  }
}

const superAdminRecord = {
  id: "user-super-admin",
  name: "Super Admin",
  email: adminEmail,
  passwordHash,
  passwordModified: true,
  role: "Super Admin",
  active: true,
  createdAt: today,
  lastLogin: "Never",
};

const nextUsers = [
  superAdminRecord,
  ...existingUsers.filter((u) => String(u.email || "").toLowerCase() !== adminEmail),
];

fs.mkdirSync(dbDir, { recursive: true });
fs.writeFileSync(
  dbPath,
  JSON.stringify({ updatedAt: new Date().toISOString(), adminUsers: nextUsers }, null, 2),
  "utf8",
);

const envBody = [`ADMIN_EMAIL=${adminEmail}`, `ADMIN_PASSWORD_HASH=${passwordHash}`, ""].join("\n");
fs.writeFileSync(envLocalPath, envBody, "utf8");
fs.writeFileSync(devVarsPath, envBody, "utf8");

console.log(
  `Seeded Super Admin account in data/admin-db.json for ${adminEmail} with PBKDF2-SHA256 hash.`,
);
