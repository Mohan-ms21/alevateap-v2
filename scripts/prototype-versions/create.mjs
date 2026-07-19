#!/usr/bin/env node
/**
 * npm run prototype:version:create -- --version v1.2.0 --name "My version" [--status Draft]
 *
 * Creates a new prototype version entry in prototype-versions/versions.json.
 * Records the current Git commit SHA as the gitRef.
 * Does NOT automatically build or tag — run prototype:version:build separately.
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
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

function parseArgs() {
  const args = process.argv.slice(2);
  const get = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 && args[i + 1] ? args[i + 1] : null;
  };
  return {
    version: get("--version"),
    name: get("--name"),
    description: get("--description") ?? "",
    status: get("--status") ?? "Draft",
  };
}

function readRegistry() {
  if (!existsSync(REGISTRY)) return { currentDevReference: null, versions: [] };
  return JSON.parse(readFileSync(REGISTRY, "utf-8"));
}

function writeRegistry(registry) {
  const dir = resolve(ROOT, "prototype-versions");
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(REGISTRY, JSON.stringify(registry, null, 2) + "\n");
}

function getGitRef() {
  try {
    const sha = execSync("git rev-parse HEAD", { cwd: ROOT, stdio: ["pipe", "pipe", "pipe"] })
      .toString()
      .trim();
    const tag = `prototype-${args.version}`;
    return { sha, tagName: tag };
  } catch {
    return { sha: "unknown", tagName: `prototype-${args.version}` };
  }
}

const args = parseArgs();

if (!args.version) fail('--version is required. Example: --version v1.2.0');
if (!args.name) fail('--name is required. Example: --name "Level-based approval routing"');
if (!/^v\d+\.\d+\.\d+$/.test(args.version)) fail(`Version must match vX.Y.Z format. Got: ${args.version}`);

const validStatuses = ["Draft", "Ready for dev", "Archived"];
if (!validStatuses.includes(args.status)) {
  fail(`--status must be one of: ${validStatuses.join(", ")}`);
}

const registry = readRegistry();

if (registry.versions.find((v) => v.versionId === args.version)) {
  fail(`Version ${args.version} already exists in the registry. Create a new version ID or use a different version number.`);
}

const { sha, tagName } = getGitRef();
const now = new Date().toISOString();

const entry = {
  versionId: args.version,
  versionName: args.name,
  status: args.status,
  gitRef: sha,
  gitTag: tagName,
  url: `/versions/${args.version}/`,
  createdAt: now,
  createdBy: "Product",
  readyForDev: args.status === "Ready for dev",
  currentDevReference: false,
  description: args.description,
  changeSummary: [],
  snapshotBuilt: false,
};

registry.versions.push(entry);
writeRegistry(registry);

console.log(`\n  ✓ Created version ${args.version}`);
console.log(`    Name:     ${args.name}`);
console.log(`    Status:   ${args.status}`);
console.log(`    Git ref:  ${sha.slice(0, 8)}`);
console.log(`    Git tag:  ${tagName}  (create manually: git tag ${tagName})`);
console.log(`\n  Next steps:`);
console.log(`    Build snapshot:  npm run prototype:version:build -- --version ${args.version}`);
if (args.status !== "Ready for dev") {
  console.log(`    Mark ready:      npm run prototype:version:mark-ready -- --version ${args.version}`);
}
console.log(``);
