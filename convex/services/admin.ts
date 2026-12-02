import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { AUTOMATION_STATUS } from "../../constants/automation";
import { requireAdmin } from "../lib/auth";
import { getUser, pageUsers, patchUser } from "../repositories/users";
import { pageActiveTools } from "../repositories/tools";
import { pageEventsByStatus } from "../repositories/automationEvents";
import { mapPage, searchTerm, type PagedArgs } from "../lib/paging";
import { futureApprovedBookings } from "./shared";

export const memberList = async (ctx: QueryCtx, { search, paginationOpts }: PagedArgs) => {
  await requireAdmin(ctx);
  return mapPage(
    await pageUsers(ctx, searchTerm(search), paginationOpts),
    ({ _id, name, email, role, isTrustedLender }) => ({ _id, name, email, role, isTrustedLender }),
  );
};

export const listingList = async (ctx: QueryCtx, { search, paginationOpts }: PagedArgs) => {
  await requireAdmin(ctx);
  return mapPage(
    await pageActiveTools(ctx, { search: searchTerm(search) }, paginationOpts),
    async (tool) => ({
      _id: tool._id,
      name: tool.name,
      category: tool.category,
      ownerName: (await getUser(ctx, tool.ownerId))?.name ?? "",
      approvedBookings: await futureApprovedBookings(ctx, tool._id),
    }),
  );
};

export const failureList = async (ctx: QueryCtx, { search, paginationOpts }: PagedArgs) => {
  await requireAdmin(ctx);
  return mapPage(
    await pageEventsByStatus(ctx, AUTOMATION_STATUS.failed, searchTerm(search), paginationOpts),
    (event) => ({
      _id: event._id,
      kind: event.kind,
      detail: event.detail,
      at: event._creationTime,
    }),
  );
};

export const setTrusted = async (
  ctx: MutationCtx,
  { userId, value }: { userId: Id<"users">; value: boolean },
) => {
  await requireAdmin(ctx);
  await patchUser(ctx, userId, { isTrustedLender: value });
};
