# Developping autorest

Branch `publish/auto-release` should be automatically updated with the latest changelog. Give it 5min after merging a PR or check the status of the [Release action](https://github.com/Azure/autorest/actions/workflows/release.yml)

Then go to https://github.com/Azure/autorest/pull/new/publish/auto-release and create this PR.

The public npm publish pipeline publishes only to `latest`. It drops versions visible in the
authenticated Azure SDK npm feed before sending the rest to ESRP. The feed can lag npmjs.org,
so ESRP can still receive recently published versions. The Azure DevOps pipeline must be authorized
to use the `Azure SDK PME Managed Identity` service connection, and its ESRP publisher must have
permission to publish AutoRest's npm packages.

## Requirements

- Node.js 22.12 or newer (LTS recommended)
  - **On windows**: Make sure to choose to install the native build dependencies in the setup
  - Alternatively follow instruction here https://github.com/nodejs/node-gyp
- `python` 3.x
- `pnpm` (enabled via corepack: `corepack enable`)

Optional recommendation:

- VSCode with the following extensions:

  - Prettier
  - [Oxc](https://marketplace.visualstudio.com/items?itemName=oxc.oxc-vscode)
  - EditorConfig

## First build

1. Enable corepack (if not already)

```bash
corepack enable
```

2. Install dependencies

```bash
pnpm install
```

3. Build

```bash
pnpm build

# or to do a force rebuild.
pnpm rebuild
```

## Run in watch mode

When working on autorest it is recommended to have the compiler run in watch mode. This means that on file changes typescript will automatically recompile and produce the output.

```bash
# Run for all packages.
pnpm watch
# Run for a specific package.
pnpm run watch
```

## Test

Tests run with [Jest](https://jestjs.io/) and use SWC to transform TypeScript.
`pnpm test:ci` also type-checks the test sources with TypeScript; run `pnpm typecheck:tests` to check types independently after building.

To run the test on the built product you have 2 options:

1. Run all the tests using

```bash
pnpm test:ci
```

2. Run individual project tests(Recommended when working on test)

```bash
# Go to the package directory
cd packages/<type>/<package>/

# Run test in interactive mode
npm test

# Alternatively, run this package's tests once with coverage
npm run test:ci
```

## Other commands

- Linting with oxlint (requires Node.js 22.18 or newer)

```bash
# Run for all packages.
pnpm lint
# Apply safe lint fixes.
pnpm lint:fix
```

Formatting is checked separately with `pnpm format:check`.

- Cleaning

```bash
# Run for all packages.
pnpm clean
# Run for a specific package.
npm run clean
```

## Use your local changes

You can tell autorest to use your local changes.

- For `@autorest/core`, use the `--version` option

```bash
autorest --version:<path-to-repo>/packages/extensions/core
```

- For `@autorest/modelerfour`, use the `--use` option

```bash
autorest --use:<path-to-repo>/packages/extensions/modelerfour
```

- For `autorest itself`, change the command

```bash
node <path-to-repo>/packages/apps/autorest/entrypoints/app.js
```

# Before making a pull request

Steps to do before making a pull request:

1. Run `pnpm change` and describe the change and if it should be a `major`, `minor` or `patch` version.

   - `major`: If there is a breaking change.(Except `autorest`, `@autorest/core` and `@autorest/modelefour` packages which should use minor bump for that.)
   - `minor`: If there is a new feature but not breaking(Except `autorest`, `@autorest/core` and `@autorest/modelefour` packages)
   - `patch`: For any bug fix.

2. Run `pnpm format` to ensure the code is formatted correctly.
