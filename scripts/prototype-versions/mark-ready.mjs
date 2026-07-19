#!/usr/bin/env node
/**
 * npm run prototype:version:mark-ready -- --version v1.2.0
 *
 * Marks a version as "Ready for dev" and sets it as the current dev reference.
 * Clears currentDevReference from all other versions.
 */

import { readFileSync, writeFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "../..");
const REGISTRY = resolve(ROOT, "prototype-versions/versions.json");

function fail(msg) {
  console.error(`\n  ERROR: ${msg}\n`);
  process.exit(1);
}

function readRegistry() {
  if (!existsSync(REGISTRY)) return { currentDevReference: null, versions: [] };
  return JSON.parse(readFileSync(REGISTRY, "utf-8"));
}

function writeRegistry(registry) {
  writeFileSync(REGISTRY, JSON.stringify(registry, null, 2) + "\n");
}

const args = process.argv.slice(2);
const versionFlag = args.indexOf("--version");
const versionId = versionFlag !== -1 ? args[versionFlag + 1] : null;

if (!versionId) fail("--version is required. Example: --version v1.2.0");

const registry = readRegistry();
const target = registry.versions.find((v) => v.versionId === versionId);

if (!target) fail(`Version ${versionId} not found in registry.`);
if (target.status === "Archived") fail(`Cannot mark an Archived version as current dev reference.`);

const previous = registry.versions.find((v) => v.currentDevReference);

// Clear all current dev references
registry.versions = registry.versions.map((v) => ({
  ...v,
  currentDevReference: false,
}));

// Update target
const t = registry.versions.find((v) => v.versionId === versionId);
t.status = "Ready for dev";
t.readyForDev = true;
t.currentDevReference = true;
registry.currentDevReference = versionId;

writeRegistry(registry);

console.log(`\n  ✓ ${versionId} is now the current dev reference`);
if (previous && previous.versionId !== versionId) {
  console.log(`    Previous dev reference: ${previous.versionId} (unchanged, still Ready for dev)`);
}
console.log(`    Status: Ready for dev`);
console.log(`    URL: /versions/current-dev/  →  /versions/${versionId}/`);
console.log();
