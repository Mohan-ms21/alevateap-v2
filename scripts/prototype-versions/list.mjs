#!/usr/bin/env node
/**
 * npm run prototype:version:list
 *
 * Lists all registered prototype versions.
 */

import { readFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "../..");
const REGISTRY = resolve(ROOT, "prototype-versions/versions.json");

function readRegistry() {
  if (!existsSync(REGISTRY)) return { currentDevReference: null, versions: [] };
  return JSON.parse(readFileSync(REGISTRY, "utf-8"));
}

const registry = readRegistry();

if (registry.versions.length === 0) {
  console.log("\n  No prototype versions registered yet.");
  console.log("  Create one: npm run prototype:version:create -- --version v1.0.0 --name \"My prototype\"\n");
  process.exit(0);
}

console.log("\n  Prototype versions:\n");
console.log(
  `  ${"Version".padEnd(10)} ${"Status".padEnd(16)} ${"Dev ref?".padEnd(10)} ${"Git ref".padEnd(12)} ${"URL".padEnd(24)} Name`
);
console.log("  " + "-".repeat(100));

const sorted = [...registry.versions].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

for (const v of sorted) {
  const ref = (v.gitRef || "").slice(0, 8);
  const devRef = v.currentDevReference ? "★ YES" : "";
  const status = v.status;
  console.log(
    `  ${v.versionId.padEnd(10)} ${status.padEnd(16)} ${devRef.padEnd(10)} ${ref.padEnd(12)} ${v.url.padEnd(24)} ${v.versionName}`
  );
}

const current = registry.currentDevReference;
console.log(`\n  Current dev reference: ${current ? `★ ${current}` : "(none set)"}\n`);
