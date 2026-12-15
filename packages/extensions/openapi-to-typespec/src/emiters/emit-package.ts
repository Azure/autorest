import { getSession } from "../autorest-session";
import { TypespecProgram } from "../interfaces";
import { formatFile } from "../utils/format";
// oxlint-disable-next-line typescript/no-require-imports
const packageInfo = require("../../package.json");

export async function emitPackage(filePath: string, program: TypespecProgram): Promise<void> {
  const session = getSession();
  // Default to false;
  const includePackage = session.configuration["include-package"] === true;

  if (!includePackage) {
    return;
  }

  const name = program.serviceInformation.name.toLowerCase().replace(/ /g, "-");
  const description = program.serviceInformation.doc;
  const content = JSON.stringify(getPackage(name, description as string));
  session.writeFile({ filename: filePath, content: await formatFile(content, filePath) });
}

// Use the TypeSpec versions this converter is built and tested against.
const versions: Record<string, string> = { ...packageInfo.dependencies, ...packageInfo.devDependencies };

const getPackage = (name: string, description: string) => ({
  name: `@typespec-api-spec/${name}`,
  author: "Microsoft Corporation",
  description,
  license: "MIT",
  dependencies: Object.fromEntries(
    [
      "@typespec/compiler",
      "@typespec/rest",
      "@typespec/http",
      "@typespec/versioning",
      "@typespec/prettier-plugin-typespec",
      "@azure-tools/typespec-azure-core",
      "@azure-tools/typespec-autorest",
      "prettier",
    ].map((dep) => [dep, versions[dep]]),
  ),
  private: true,
});
