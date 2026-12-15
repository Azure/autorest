import { mkdtemp, rm, writeFile } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";
import { resolvePackageManifest } from "./package-metadata";

describe("resolvePackageManifest", () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "package-metadata-"));
  });

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  async function resolveFolder(name: unknown, version: unknown) {
    await writeFile(join(dir, "package.json"), JSON.stringify({ name, version }));
    return resolvePackageManifest(dir);
  }

  it("resolves a folder package", async () => {
    const manifest = await resolveFolder("@scope/pkg", "1.2.3");
    expect(manifest).toEqual({ name: "@scope/pkg", version: "1.2.3", _id: "@scope/pkg@1.2.3", _resolved: dir });
  });

  it.each(["../../evil", "@scope/../evil", "a/b"])("rejects invalid package name '%s'", async (name) => {
    await expect(resolveFolder(name, "1.2.3")).rejects.toMatchObject({ code: "EINVALIDPACKAGE" });
  });

  it("rejects an invalid version", async () => {
    await expect(resolveFolder("pkg", "../1.0.0")).rejects.toMatchObject({ code: "EINVALIDPACKAGE" });
  });
});
