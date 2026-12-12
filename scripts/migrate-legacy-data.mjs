#!/usr/bin/env node
/**
 * Safe legacy-data migrator. Default mode is read-only.
 * Apply requires: node --env-file=.env.local scripts/migrate-legacy-data.mjs --apply --confirm-non-production
 * plus JCS_MIGRATION_ENV=non-production and a server-only SUPABASE_SERVICE_ROLE_KEY.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const apply = process.argv.includes("--apply");
const confirmed = process.argv.includes("--confirm-non-production");
const report = { mode: apply ? "apply" : "dry-run", createdAt: new Date().toISOString(), inserted: 0, skipped: 0, invalid: [], warnings: [] };
const readJson = async (file) => JSON.parse(await readFile(path.join(process.cwd(), ".data", file), "utf8"));

const source = await readJson("central-council.json");
if (!Array.isArray(source)) throw new Error("central-council.json must be an array.");
const seen = new Set();
const rows = source.flatMap((item, index) => {
  if (!item || !Number.isSafeInteger(item.id) || item.id < 1 || seen.has(item.id)) {
    report.invalid.push({ source: "central-council", row: index, reason: "invalid or duplicate legacy id" });
    return [];
  }
  seen.add(item.id);
  const strings = ["position", "name", "committeeName", "phone", "responsibility"];
  if (strings.some((key) => typeof item[key] !== "string")) {
    report.invalid.push({ source: "central-council", row: index, reason: "invalid text field" });
    return [];
  }
  if (typeof item.photo === "string" && item.photo.startsWith("data:")) report.warnings.push({ legacyId: item.id, reason: "base64 photo skipped; migrate to Storage separately" });
  return [{ legacy_id: item.id, position: item.position.trim(), full_name: item.name.trim(), committee_name: item.committeeName.trim(), phone: item.phone.trim(), responsibility: item.responsibility.trim(), photo_path: null, is_published: true }];
});

if (report.invalid.length) {
  console.log(JSON.stringify({ ...report, candidateCouncilRecords: rows.length }, null, 2));
  process.exit(1);
}
if (!apply) {
  console.log(JSON.stringify({ ...report, candidateCouncilRecords: rows.length, next: "Re-run only after test-project setup with --apply --confirm-non-production." }, null, 2));
  process.exit(0);
}
if (!confirmed || process.env.JCS_MIGRATION_ENV !== "non-production") throw new Error("Apply blocked: use --confirm-non-production and JCS_MIGRATION_ENV=non-production.");
if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("Apply blocked: missing Supabase URL or server-only service-role key.");

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { autoRefreshToken: false, persistSession: false } });
const { data: existing, error: selectError } = await supabase.from("central_council_members").select("legacy_id").in("legacy_id", rows.map((row) => row.legacy_id));
if (selectError) throw new Error(`Preflight query failed: ${selectError.message}`);
const existingIds = new Set((existing ?? []).map((row) => row.legacy_id));
const pending = rows.filter((row) => !existingIds.has(row.legacy_id));
report.skipped = rows.length - pending.length;
if (pending.length) {
  const { error: insertError } = await supabase.from("central_council_members").insert(pending);
  if (insertError) throw new Error(`Insert failed; no overwrite was attempted: ${insertError.message}`);
  report.inserted = pending.length;
}
console.log(JSON.stringify({ ...report, candidateCouncilRecords: rows.length, verification: "Re-run dry-run and compare database count before switching reads." }, null, 2));
