import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { AUTOMATION_STATUS } from "../../constants/automation";
import { requireAdmin } from "../lib/auth";
import { getUser, listUsers, patchUser } from "../repositories/users";
import { listActiveTools } from "../repositories/tools";
import { listEventsByStatus } from "../repositories/automationEvents";
import { futureApprovedBookings } from "./shared";

export const memberList = async (ctx: QueryCtx) => {
  await requireAdmin(ctx);
  return (await listUsers(ctx)).map(({ _id, name, email, role, isTrustedLender }) => ({
    _id,
    name,
    email,
    role,
    isTrustedLender,
  }));
};

export const listingList = async (ctx: QueryCtx) => {
  await requireAdmin(ctx);
  return await Promise.all(
    (await listActiveTools(ctx)).map(async (tool) => ({
      _id: tool._id,
      name: tool.name,
      category: tool.category,
      ownerName: (await getUser(ctx, tool.ownerId))?.name ?? "",
      approvedBookings: await futureApprovedBookings(ctx, tool._id),
    })),
  );
};

export const failureList = async (ctx: QueryCtx) => {
  await requireAdmin(ctx);
  return (await listEventsByStatus(ctx, AUTOMATION_STATUS.failed)).map((event) => ({
    _id: event._id,
    kind: event.kind,
    detail: event.detail,
    at: event._creationTime,
  }));
};

export const setTrusted = async (
  ctx: MutationCtx,
  { userId, value }: { userId: Id<"users">; value: boolean },
) => {
  await requireAdmin(ctx);
  await patchUser(ctx, userId, { isTrustedLender: value });
};
