import { mkdir, mkdtemp, readFile, rm, writeFile } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";
import { Yarn } from "./yarn";

it("installs an extension below a project managed by pnpm", async () => {
  const project = await mkdtemp(join(tmpdir(), "autorest-yarn-"));
  const environment = jest.replaceProperty(process, "env", {
    ...process.env,
    COREPACK_ROOT: "",
    SKIP_YARN_COREPACK_CHECK: "",
  });

  try {
    const installDir = join(project, "extension-cache");
    const extension = join(project, "extension");
    const manifest = { name: "test-extension", version: "1.0.0" };
    await mkdir(installDir);
    await mkdir(extension);
    await writeFile(join(project, "package.json"), JSON.stringify({ packageManager: "pnpm@10.34.1" }));
    await writeFile(join(extension, "package.json"), JSON.stringify(manifest));

    expect(await new Yarn().install(installDir, ["file:../extension"])).toEqual({ success: true });
    expect(JSON.parse(await readFile(join(installDir, "node_modules", manifest.name, "package.json"), "utf8"))).toEqual(
      manifest,
    );
  } finally {
    environment.restore();
    await rm(project, { recursive: true, force: true });
  }
});
