// Removes packed tarballs whose version is already published so only new versions are released.
// Uses npm's configured registry (the authenticated Azure SDK feed in CI) because the pipeline
// network isolation blocks registry.npmjs.org. Any lookup failure other than "package not found"
// fails the script instead of guessing.
import { execFile } from "node:child_process";
import { readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const dir = process.argv[2];
if (!dir) {
  console.error("Usage: node eng/scripts/filter-unpublished-packages.ts <tarball-dir>");
  process.exit(1);
}

async function readManifest(tarball: string): Promise<{ name: string; version: string }> {
  const { stdout } = await execFileAsync("tar", ["-xzOf", tarball, "package/package.json"]);
  const { name, version } = JSON.parse(stdout);
  return { name, version };
}

async function getPublishedVersions(name: string): Promise<string[]> {
  try {
    const { stdout } = await execFileAsync("npm", ["view", name, "versions", "--json"]);
    const versions = JSON.parse(stdout);
    return Array.isArray(versions) ? versions : [versions];
  } catch (e: any) {
    const code = parseNpmErrorCode(e.stdout);
    if (code === "E404") {
      return [];
    }
    throw new Error(`Failed to look up published versions of ${name} (${code ?? e.message})`);
  }
}

function parseNpmErrorCode(stdout: string | undefined): string | undefined {
  try {
    return JSON.parse(stdout ?? "").error?.code;
  } catch {
    return undefined;
  }
}

const tarballs = (await readdir(dir)).filter((file) => file.endsWith(".tgz"));
let remaining = 0;
for (const file of tarballs) {
  const tarball = join(dir, file);
  const { name, version } = await readManifest(tarball);
  if ((await getPublishedVersions(name)).includes(version)) {
    console.log(`Skipping ${name}@${version}: already published`);
    await rm(tarball);
  } else {
    console.log(`Releasing ${name}@${version}`);
    remaining++;
  }
}

console.log(`${remaining} of ${tarballs.length} packages to release`);
if (remaining > 0) {
  console.log("##vso[task.setvariable variable=hasPackages;isOutput=true]true");
}
