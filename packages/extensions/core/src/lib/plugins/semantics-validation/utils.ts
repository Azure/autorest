import { dereference, type OpenAPI3Document } from "@azure-tools/openapi";
import { ResolveReferenceFn } from "./types";

export function createReferenceResolver<T extends {}>(
  spec: OpenAPI3Document,
  resolveReference: ResolveReferenceFn<T> | undefined,
): ResolveReferenceFn<T> {
  return resolveReference ?? ((item) => dereference(spec, item).instance);
}
