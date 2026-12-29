---
changeKind: internal
packages:
  - "@autorest/common"
  - "@autorest/configuration"
  - "autorest"
---

Expand home directory paths with Node's built-in `os.homedir()` instead of `untildify`, without changing which paths AutoRest expands.
