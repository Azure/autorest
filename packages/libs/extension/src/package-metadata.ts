import { readFile } from "fs/promises";
import { join } from "path";
import { gunzipSync } from "zlib";
import { parseTar } from "nanotar";
import npa from "npm-package-arg";
import * as semver from "semver";

/**
 * Validated identity of a package resolved from a package spec.
 */
export interface PackageManifest {
  name: string;
  version: string;
  /** `name@version` */
  _id: string;
  /** Location the package can be installed from: tarball URL, tarball file or folder path. */
  _resolved: string;
}

/**
 * Error raised when package metadata can't be retrieved.
 * `code` is `E<status>` for registry HTTP errors (e.g. `E404`) or `ETARGET` when no version matches.
 */
export class PackageMetadataError extends Error {
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message);
    this.name = "PackageMetadataError";
  }
}

function getRegistryUrl(): string {
  const registry = process.env.autorest_registry || "https://registry.npmjs.org";
  return registry.endsWith("/") ? registry : `${registry}/`;
}

async function fetchOk(url: string, accept: string): Promise<Response> {
  const response = await fetch(url, { headers: { accept } });
  if (!response.ok) {
    throw new PackageMetadataError(`${response.status} ${response.statusText} - GET ${url}`, `E${response.status}`);
  }
  return response;
}

/**
 * Fetch the packument (all published versions metadata) of a package from the registry.
 * @param name Package name.
 */
export async function fetchPackument(name: string): Promise<Record<string, any>> {
  const response = await fetchOk(`${getRegistryUrl()}${npa(name).escapedName}`, "application/json");
  return (await response.json()) as Record<string, any>;
}

/**
 * Resolve a package spec to its manifest.
 * @param spec Registry package spec (name, name@version, name@range, name@tag), path to a folder, or path/URL to a tgz package file.
 */
export async function resolvePackageManifest(spec: string): Promise<PackageManifest> {
  const parsed = npa(spec);
  switch (parsed.type) {
    case "version":
    case "range":
    case "tag":
    case "alias": {
      const target = parsed.type === "alias" ? (parsed as any).subSpec : parsed;
      const packument = await fetchPackument(target.name);
      const manifest = pickManifest(packument, target.type, target.fetchSpec);
      return withIdentity(manifest, manifest.dist.tarball, target.name);
    }
    case "directory": {
      const content = await readFile(join(parsed.fetchSpec!, "package.json"), "utf8");
      return withIdentity(JSON.parse(content), parsed.fetchSpec!);
    }
    case "file":
      return withIdentity(readPackageJsonFromTarball(await readFile(parsed.fetchSpec!)), parsed.fetchSpec!);
    case "remote": {
      const response = await fetchOk(parsed.fetchSpec!, "application/octet-stream");
      const tarball = new Uint8Array(await response.arrayBuffer());
      return withIdentity(readPackageJsonFromTarball(tarball), parsed.fetchSpec!);
    }
    default:
      throw new Error(`Unsupported package spec type '${parsed.type}' for '${spec}'`);
  }
}

/**
 * Pick the version matching a tag, version or range. Like npm, the `latest` tag is preferred when it satisfies the range.
 */
function pickManifest(packument: Record<string, any>, type: string, spec: string): Record<string, any> {
  const versions: Record<string, any> = packument.versions ?? {};
  const distTags: Record<string, string> = packument["dist-tags"] ?? {};
  let version: string | null | undefined;
  if (type === "tag") {
    version = distTags[spec];
  } else {
    const latest = distTags.latest;
    version =
      latest && versions[latest] && (spec === "*" || semver.satisfies(latest, spec, { loose: true }))
        ? latest
        : semver.maxSatisfying(Object.keys(versions), spec, { loose: true });
  }
  const manifest = version ? versions[version] : undefined;
  if (!manifest) {
    throw new PackageMetadataError(`No matching version found for ${packument.name}@${spec}.`, "ETARGET");
  }
  return manifest;
}

/**
 * Validate the manifest name and version before they are used to build the extension install path.
 * Only the validated identity is returned so no other manifest content reaches the install path.
 * @param expectedName Name the manifest must have (registry specs).
 */
function withIdentity(manifest: Record<string, any>, resolved: string, expectedName?: string): PackageManifest {
  const identity = parseIdentity(manifest.name, manifest.version);
  if (identity?.type !== "version" || (expectedName !== undefined && identity.name !== expectedName)) {
    throw new PackageMetadataError(
      `Invalid package identity '${manifest.name}@${manifest.version}' resolved from '${resolved}'.`,
      "EINVALIDPACKAGE",
    );
  }
  const name = identity.name!;
  const version = identity.fetchSpec!;
  return { name, version, _id: `${name}@${version}`, _resolved: resolved };
}

function parseIdentity(name: unknown, version: unknown): npa.Result | undefined {
  if (typeof name !== "string" || typeof version !== "string") {
    return undefined;
  }
  try {
    // Throws for names that aren't valid npm package names (e.g. containing `..` or path separators).
    return npa.resolve(name, semver.valid(version) ?? "");
  } catch {
    return undefined;
  }
}

function readPackageJsonFromTarball(tarball: Uint8Array): Record<string, any> {
  // nanotar reads `data.buffer` and ignores `byteOffset`, so pass a copy that owns its ArrayBuffer
  // (`gunzipSync` can return a view into a larger buffer).
  const tar = new Uint8Array(gunzipSync(tarball));
  // npm tarballs contain a single top-level folder (usually `package/`).
  const [entry] = parseTar(tar, {
    filter: (file) => file.type === "file" && /^[^/]+\/package\.json$/.test(file.name),
  });
  if (!entry) {
    throw new Error("Tarball doesn't contain a package.json");
  }
  return JSON.parse(entry.text);
}
