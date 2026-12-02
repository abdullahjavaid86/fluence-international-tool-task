import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";
import { ROLE } from "../../constants/roles";
import { ERRORS } from "../../constants/errors";
import { TEXT_LIMITS } from "../../constants/app";
import { LOAN_STATUS, TOOL_STATUS } from "../../constants/loans";
import { requireUser } from "../lib/auth";
import { fail } from "../lib/errors";
import { cleanText } from "../lib/text";
import { today } from "../lib/dates";
import { getUser } from "../repositories/users";
import { listLoansForTool } from "../repositories/loans";
import {
  getTool,
  insertTool,
  listActiveTools,
  listToolsByOwner,
  patchTool,
} from "../repositories/tools";

type ToolInput = Pick<Doc<"tools">, "name" | "category" | "condition" | "description">;

const clean = (input: ToolInput) => ({
  ...input,
  name: cleanText(input.name, "Name", TEXT_LIMITS.toolName),
  description: cleanText(input.description, "Description", TEXT_LIMITS.toolDescription, false),
});

const isOut = (loan: Doc<"loans">) =>
  loan.status === LOAN_STATUS.approved && loan.startDate <= today();

const withStatus = async (ctx: QueryCtx, tool: Doc<"tools">) => ({
  ...tool,
  status: (await listLoansForTool(ctx, tool._id)).some(isOut)
    ? TOOL_STATUS.onLoan
    : TOOL_STATUS.available,
});

export const requireTool = async (ctx: QueryCtx, id: Id<"tools">) => {
  const tool = await getTool(ctx, id);
  return tool && tool.deletedAt === undefined ? tool : fail(ERRORS.notFound);
};

const requireManageable = async (ctx: QueryCtx, id: Id<"tools">, allowAdmin: boolean) => {
  const [user, tool] = [await requireUser(ctx), await requireTool(ctx, id)];
  const allowed = tool.ownerId === user._id || (allowAdmin && user.role === ROLE.admin);
  return allowed ? { user, tool } : fail(ERRORS.forbidden);
};

export const isToolOut = async (ctx: QueryCtx, toolId: Id<"tools">) =>
  (await listLoansForTool(ctx, toolId)).some(isOut);

export const publicTools = async (ctx: QueryCtx) =>
  (await listActiveTools(ctx)).map(({ _id, name, category }) => ({ _id, name, category }));

export const browseTools = async (ctx: QueryCtx, category?: string) => {
  const user = await requireUser(ctx);
  return await Promise.all(
    (await listActiveTools(ctx, category)).map(async (tool) => {
      const owner = await getUser(ctx, tool.ownerId);
      return {
        ...(await withStatus(ctx, tool)),
        ownerName: owner?.name ?? "",
        isTrustedLender: owner?.isTrustedLender ?? false,
        isMine: tool.ownerId === user._id,
      };
    }),
  );
};

export const myTools = async (ctx: QueryCtx) => {
  const user = await requireUser(ctx);
  return await Promise.all(
    (await listToolsByOwner(ctx, user._id)).map((tool) => withStatus(ctx, tool)),
  );
};

export const createTool = async (ctx: MutationCtx, input: ToolInput) => {
  const user = await requireUser(ctx);
  return await insertTool(ctx, { ...clean(input), ownerId: user._id });
};

export const updateTool = async (
  ctx: MutationCtx,
  { id, ...input }: ToolInput & { id: Id<"tools"> },
) => {
  await requireManageable(ctx, id, false);
  await patchTool(ctx, id, clean(input));
};

export const removeTool = async (ctx: MutationCtx, id: Id<"tools">) => {
  await requireManageable(ctx, id, true);
  await patchTool(ctx, id, { deletedAt: Date.now() });
};
