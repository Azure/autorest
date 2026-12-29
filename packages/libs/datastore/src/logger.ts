import { createClientLogger, type AzureLogger } from "@azure/logger";

export const logger: AzureLogger = createClientLogger("datastore");
