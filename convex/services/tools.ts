import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";
import { ROLE } from "../../constants/roles";
import { ERRORS } from "../../constants/errors";
import { TEXT_LIMITS } from "../../constants/app";
import { TOOL_STATUS } from "../../constants/loans";
import { requireUser } from "../lib/auth";
import { fail } from "../lib/errors";
import { cleanText } from "../lib/text";
import { getUser } from "../repositories/users";
import { cancelLoansForTool } from "./loans";
import { futureApprovedBookings, isToolOut, requireTool } from "./shared";
import { lenderRating, toolRating } from "./ratings";
import { insertTool, pageActiveTools, patchTool } from "../repositories/tools";
import { mapPage, searchTerm, type PagedArgs } from "../lib/paging";

type ToolInput = Pick<Doc<"tools">, "name" | "category" | "condition" | "description">;

const clean = (input: ToolInput) => ({
  ...input,
  name: cleanText(input.name, "Name", TEXT_LIMITS.toolName),
  description: cleanText(input.description, "Description", TEXT_LIMITS.toolDescription, false),
});

// Explicit fields keep ownerId and deletedAt out of client responses.
const withStatus = async (ctx: QueryCtx, tool: Doc<"tools">) => ({
  _id: tool._id,
  name: tool.name,
  category: tool.category,
  condition: tool.condition,
  description: tool.description,
  status: (await isToolOut(ctx, tool._id)) ? TOOL_STATUS.onLoan : TOOL_STATUS.available,
});

const requireManageable = async (ctx: QueryCtx, id: Id<"tools">, allowAdmin: boolean) => {
  const [user, tool] = [await requireUser(ctx), await requireTool(ctx, id)];
  const allowed = tool.ownerId === user._id || (allowAdmin && user.role === ROLE.admin);
  return allowed ? { user, tool } : fail(ERRORS.forbidden);
};

const ratingsFor = async (ctx: QueryCtx, tool: Doc<"tools">) => ({
  toolRating: await toolRating(ctx, tool._id),
  lenderRating: await lenderRating(ctx, tool.ownerId),
});

export const publicTools = async (ctx: QueryCtx, { search, paginationOpts }: PagedArgs) =>
  mapPage(
    await pageActiveTools(ctx, { search: searchTerm(search) }, paginationOpts),
    async (tool) => ({
      _id: tool._id,
      name: tool.name,
      category: tool.category,
      ...(await ratingsFor(ctx, tool)),
    }),
  );

export const browseTools = async (
  ctx: QueryCtx,
  { category, search, paginationOpts }: PagedArgs & { category?: string },
) => {
  const user = await requireUser(ctx);
  const result = await pageActiveTools(
    ctx,
    { search: searchTerm(search), category },
    paginationOpts,
  );
  return mapPage(result, async (tool) => {
    const owner = await getUser(ctx, tool.ownerId);
    return {
      ...(await withStatus(ctx, tool)),
      ...(await ratingsFor(ctx, tool)),
      ownerName: owner?.name ?? "",
      isTrustedLender: owner?.isTrustedLender ?? false,
      isMine: tool.ownerId === user._id,
    };
  });
};

export const myTools = async (ctx: QueryCtx, { search, paginationOpts }: PagedArgs) => {
  const user = await requireUser(ctx);
  const result = await pageActiveTools(
    ctx,
    { search: searchTerm(search), ownerId: user._id },
    paginationOpts,
  );
  return mapPage(result, async (tool) => ({
    ...(await withStatus(ctx, tool)),
    approvedBookings: await futureApprovedBookings(ctx, tool._id),
  }));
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

export const removeTool = async (ctx: MutationCtx, id: Id<"tools">, cancelApproved: boolean) => {
  await requireManageable(ctx, id, true);
  await cancelLoansForTool(ctx, id, cancelApproved);
  await patchTool(ctx, id, { deletedAt: Date.now() });
};
