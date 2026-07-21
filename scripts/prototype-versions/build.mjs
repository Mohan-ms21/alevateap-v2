#!/usr/bin/env node
/**
 * npm run prototype:version:build -- --version v1.2.0
 *
 * Builds the current working prototype and stores the frozen snapshot under
 * public/versions/{versionId}/.  The version must already exist in the registry.
 *
 * IMPORTANT: This builds whatever is currently in the working prototype.
 * Make sure you are on the correct Git commit before running this.
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync, cpSync, rmSync } from "fs";
import { execSync } from "child_process";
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

if (!target) fail(`Version ${versionId} not found in registry. Create it first: npm run prototype:version:create`);
if (target.snapshotBuilt) {
  fail(
    `Version ${versionId} already has a frozen snapshot. ` +
    `Frozen snapshots are immutable — create a new version instead.`
  );
}

// Final destination inside client/public so it gets served statically
const outDir = resolve(ROOT, `client/public/versions/${versionId}`);
// Temp build dir outside client/public — avoids Vite's recursive publicDir copy bug
const tempDir = resolve(ROOT, `dist/versions/${versionId}`);

if (existsSync(outDir)) {
  fail(`Output directory already exists: client/public/versions/${versionId}/. Refusing to overwrite a frozen snapshot.`);
}

console.log(`\n  Building prototype snapshot for ${versionId}...`);
console.log(`  This will take a moment.\n`);

try {
  // Build into a temp dir that is NOT inside client/public.
  // Passing an absolute path prevents Vite from resolving it relative to
  // the vite root (client/) and placing it inside publicDir, which would
  // cause an infinite recursive copy of the public directory.
  execSync(`npx vite build --outDir ${tempDir} --base /versions/${versionId}/`, {
    cwd: ROOT,
    stdio: "inherit",
  });
} catch (e) {
  // Clean up partial temp dir on failure
  if (existsSync(tempDir)) rmSync(tempDir, { recursive: true, force: true });
  fail(`Build failed. Check output above for errors.`);
}

if (!existsSync(tempDir)) {
  fail(`Build completed but temp output directory not found: ${tempDir}`);
}

// Move result from temp dir to the public/versions location for static serving
mkdirSync(resolve(ROOT, `client/public/versions`), { recursive: true });
cpSync(tempDir, outDir, { recursive: true });
rmSync(tempDir, { recursive: true, force: true });

// Mark snapshot as built in registry
const t = registry.versions.find((v) => v.versionId === versionId);
t.snapshotBuilt = true;
t.snapshotBuiltAt = new Date().toISOString();
writeRegistry(registry);

console.log(`\n  ✓ Snapshot built: client/public/versions/${versionId}/`);
console.log(`    Access at: /versions/${versionId}/`);
if (registry.currentDevReference === versionId) {
  console.log(`    Also at:   /versions/current-dev/`);
}
console.log(`\n  Note: Add client/public/versions/${versionId}/ to .gitignore if you do not want`);
console.log(`        to commit frozen builds to source control.\n`);
