import { v, type VLiteral } from "convex/values";
import { paginationOptsValidator } from "convex/server";
import { CATEGORIES } from "../../constants/categories";
import { CONDITIONS } from "../../constants/conditions";
import { AUTOMATION_KINDS, AUTOMATION_STATUSES } from "../../constants/automation";

type Literals<T extends string> = [VLiteral<T>, VLiteral<T>, ...VLiteral<T>[]];

export const literals = <T extends string>(values: readonly T[]) =>
  v.union(...(values.map((value) => v.literal(value)) as Literals<T>));

export const toolFields = {
  name: v.string(),
  category: literals(CATEGORIES),
  condition: literals(CONDITIONS),
  description: v.string(),
};

export const loanEventPayload = v.object({
  eventKey: v.string(),
  event: v.string(),
  loanId: v.id("loans"),
  recipient: v.object({ email: v.string(), firstName: v.string() }),
  actor: v.object({ firstName: v.string() }),
  toolName: v.string(),
  toolNameHtml: v.string(),
  startDate: v.string(),
  endDate: v.string(),
  status: v.string(),
});

export const automationEventFields = {
  loanId: v.optional(v.id("loans")),
  kind: literals(AUTOMATION_KINDS),
  status: literals(AUTOMATION_STATUSES),
  detail: v.string(),
  eventKey: v.string(),
};

export const pagedArgs = {
  paginationOpts: paginationOptsValidator,
  search: v.optional(v.string()),
};
