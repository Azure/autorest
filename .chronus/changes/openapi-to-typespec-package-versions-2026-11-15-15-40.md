---
changeKind: fix
packages:
  - "@autorest/openapi-to-typespec"
---

`include-package` now emits a `package.json` that depends on the TypeSpec versions the converter targets instead of outdated `0.44.x` versions.
