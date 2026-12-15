---
changeKind: internal
packages:
  - "autorest"
  - "@autorest/core"
  - "@autorest/modelerfour"
  - "@azure-tools/codegen"
  - "@autorest/codemodel"
  - "@autorest/common"
  - "@autorest/configuration"
  - "@azure-tools/datastore"
  - "@azure-tools/deduplication"
  - "@azure-tools/extension"
  - "@azure-tools/json"
  - "@azure-tools/jsonschema"
  - "@azure-tools/oai2-to-oai3"
  - "@azure-tools/openapi"
  - "@autorest/system-requirements"
  - "@azure-tools/yaml"
  - "@autorest/test-utils"
  - "@autorest/compare"
---

Upgrade Jest to v30 and other dev tooling (`typescript-json-schema`, `node-gyp`) to pick up `glob` and `minimatch` security fixes.
