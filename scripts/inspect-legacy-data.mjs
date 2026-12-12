#!/usr/bin/env node
/**
 * Read-only legacy-data preflight. It never writes to JSON files or Supabase.
 * Usage: node scripts/inspect-legacy-data.mjs [--json]
 */
import { readFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const jsonOutput = process.argv.includes("--json");
const result = { mode: "dry-run", generatedAt: new Date().toISOString(), sources: [], errors: [], warnings: [], nextSteps: [] };

async function load(name) {
  const file = path.join(root, ".data", name);
  try {
    const raw = await readFile(file, "utf8");
    const value = JSON.parse(raw);
    result.sources.push({ file: `.data/${name}`, bytes: Buffer.byteLength(raw), validJson: true });
    return value;
  } catch (error) {
    result.errors.push({ file: `.data/${name}`, error: error instanceof Error ? error.message : "Unknown read failure" });
    return null;
  }
}

const council = await load("central-council.json");
if (Array.isArray(council)) {
  const ids = new Set();
  const duplicates = [];
  for (const [index, row] of council.entries()) {
    if (!row || typeof row !== "object" || !Number.isSafeInteger(row.id)) result.errors.push({ source: "central-council", row: index, error: "Expected an object with integer id" });
    else if (ids.has(row.id)) duplicates.push(row.id); else ids.add(row.id);
  }
  result.sources.at(-1).records = council.length;
  if (duplicates.length) result.errors.push({ source: "central-council", error: "Duplicate legacy IDs", ids: duplicates });
}

const membership = await load("membership.json");
if (membership && typeof membership === "object") {
  const admins = Array.isArray(membership.admins) ? membership.admins : null;
  const applications = Array.isArray(membership.applications) ? membership.applications : null;
  if (!admins || !applications) result.errors.push({ source: "membership", error: "Expected admins and applications arrays" });
  else {
    const loginIds = new Set();
    const applicationIds = new Set();
    for (const admin of admins) {
      if (!admin?.id || !admin?.loginId || !admin?.unitType || !admin?.unitName) result.errors.push({ source: "membership.admins", error: "Missing id, loginId, unitType or unitName" });
      const key = String(admin?.loginId ?? "").toLowerCase();
      if (loginIds.has(key)) result.errors.push({ source: "membership.admins", error: "Duplicate loginId", loginId: key });
      loginIds.add(key);
    }
    for (const application of applications) {
      if (!application?.id || !application?.unitType || !application?.unitName || !application?.status) result.errors.push({ source: "membership.applications", error: "Missing id, unit assignment or status" });
      if (applicationIds.has(application?.id)) result.errors.push({ source: "membership.applications", error: "Duplicate application id", id: application?.id });
      applicationIds.add(application?.id);
    }
    Object.assign(result.sources.at(-1), { adminRecords: admins.length, applicationRecords: applications.length });
    result.warnings.push({ source: "membership", message: "Legacy scrypt password hashes will not be imported into Supabase Auth. Admins must be invited or reset passwords." });
    result.warnings.push({ source: "membership", message: "Applications require an explicit organizational-unit UUID mapping before import." });
  }
}

const branding = await load("home-branding.json");
if (branding && typeof branding === "object") {
  const imageFields = [branding.logoImage, branding.markImage, ...Object.values(branding.iconImages ?? {})].filter(Boolean);
  Object.assign(result.sources.at(-1), { imageFields: imageFields.length });
  if (imageFields.some((value) => typeof value !== "string")) result.errors.push({ source: "home-branding", error: "All image values must be strings" });
  if (imageFields.some((value) => typeof value === "string" && value.startsWith("data:"))) result.warnings.push({ source: "home-branding", message: "Base64 assets require review/upload to Storage; this preflight never uploads media." });
}

result.nextSteps = [
  "Back up .data unchanged.",
  "Create and review organizational unit UUID mapping.",
  "Apply migrations to a non-production Supabase project.",
  "Run a separately approved import with dry-run counts, conflict report and explicit --apply confirmation.",
  "Reconcile imported counts before switching any application read/write path.",
];

if (jsonOutput) console.log(JSON.stringify(result, null, 2));
else console.log(JSON.stringify(result, null, 2));
process.exitCode = result.errors.length ? 1 : 0;
