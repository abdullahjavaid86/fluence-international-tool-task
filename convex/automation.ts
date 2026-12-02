import { internalMutation } from "./_generated/server";
import { automationEventFields } from "./lib/validators";
import { recordEvent } from "./repositories/automationEvents";

export const record = internalMutation({ args: automationEventFields, handler: recordEvent });
