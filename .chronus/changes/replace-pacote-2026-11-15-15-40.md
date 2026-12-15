---
changeKind: fix
packages:
  - "@azure-tools/extension"
---

Resolve extension package metadata with Node's built-in `fetch` instead of `pacote`, removing the vulnerable `tar` 7 dependency. Resolved packages must have a valid npm package name and semver version (and, for registry references, the requested name) before they're installed, and `fetchPackageMetadata` now returns only the validated `name`, `version`, `_id` and `_resolved`. Registry references, local folders, and local or remote `.tgz` files resolve as before; git references (e.g. `owner/repo`) are no longer supported.
