import type { MutationCtx, QueryCtx } from "../_generated/server";
import { toPlainText } from "../lib/richText";
import type { Doc, Id } from "../_generated/dataModel";
import { PAGES } from "../../constants/nav";
import { ERRORS } from "../../constants/errors";
import { fail } from "../lib/errors";
import { AUTOMATION_KIND, AUTOMATION_STATUS } from "../../constants/automation";
import { LOAN_EVENT } from "../../constants/loans";
import { EVENT_RECIPIENT, NOTIFICATION_COPY, REMINDER_DETAIL } from "../../constants/notifications";
import { requireUser } from "../lib/auth";
import { getLoan } from "../repositories/loans";
import { getTool } from "../repositories/tools";
import { recordEvent } from "../repositories/automationEvents";
import {
  getNotification,
  insertNotificationOnce,
  listNotifications,
  listUnread,
  markRead,
} from "../repositories/notifications";
import { actorIdFor, eventKeyFor, firstName, reminderKeyFor, type LoanEvent } from "./automation";
import { getUser } from "../repositories/users";

const NOT_FOUND = { found: false, created: false } as const;

// n8n sends raw ids; normalizeId turns a malformed one into "not found" instead of a 500.
const notify = async (ctx: MutationCtx, rawLoanId: string, event: LoanEvent, eventKey: string) => {
  const loanId = ctx.db.normalizeId("loans", rawLoanId);
  const loan = loanId && (await getLoan(ctx, loanId));
  if (!loan) return NOT_FOUND;
  const tool = await getTool(ctx, loan.toolId);
  const actor = await getUser(ctx, actorIdFor(loan, event));
  const copy = NOTIFICATION_COPY[event](
    toPlainText(tool?.name ?? ""),
    firstName(actor?.name ?? ""),
  );
  const userId = loan[EVENT_RECIPIENT[event]];
  const created = await insertNotificationOnce(ctx, {
    userId,
    loanId: loan._id,
    ...copy,
    read: false,
    eventKey,
  });
  return { found: true, created };
};

export const notifyLoanEvent = async (
  ctx: MutationCtx,
  { loanId, event }: { loanId: string; event: LoanEvent },
) => {
  const eventKey = eventKeyFor(loanId as Id<"loans">, event);
  const result = await notify(ctx, loanId, event, eventKey);
  if (!result.found) return result;
  await recordEvent(ctx, {
    loanId: loanId as Id<"loans">,
    kind: AUTOMATION_KIND.requestNotified,
    status: AUTOMATION_STATUS.success,
    detail: event,
    eventKey: `${eventKey}:notified`,
  });
  return result;
};

export const recordReminder = async (
  ctx: MutationCtx,
  { loanId, date, emailed }: { loanId: string; date: string; emailed: boolean },
) => {
  const eventKey = reminderKeyFor(loanId as Id<"loans">, date);
  const result = await notify(ctx, loanId, LOAN_EVENT.overdue, eventKey);
  if (!result.found) return result;
  await recordEvent(ctx, {
    loanId: loanId as Id<"loans">,
    kind: AUTOMATION_KIND.reminderSent,
    status: AUTOMATION_STATUS.success,
    detail: emailed ? REMINDER_DETAIL.emailed : REMINDER_DETAIL.inApp,
    eventKey,
  });
  return result;
};

export const recordWorkflowError = (
  ctx: MutationCtx,
  { workflow, executionId, message }: { workflow: string; executionId: string; message: string },
) =>
  recordEvent(ctx, {
    kind: AUTOMATION_KIND.workflowFailed,
    status: AUTOMATION_STATUS.failed,
    detail: `${workflow}: ${message}`,
    eventKey: `workflow:${executionId}`,
  });

// Lenders act from Incoming requests, borrowers from My requests.
const hrefFor = (loan: Doc<"loans"> | null, userId: Id<"users">) =>
  loan?.lenderId === userId ? PAGES.incoming : PAGES.myRequests;

export const myNotifications = async (ctx: QueryCtx) => {
  const user = await requireUser(ctx);
  return await Promise.all(
    (await listNotifications(ctx, user._id)).map(async (note) => ({
      _id: note._id,
      _creationTime: note._creationTime,
      title: note.title,
      body: note.body,
      read: note.read,
      href: hrefFor(note.loanId ? await getLoan(ctx, note.loanId) : null, user._id),
    })),
  );
};

export const markOneRead = async (ctx: MutationCtx, id: Id<"notifications">) => {
  const user = await requireUser(ctx);
  const note = (await getNotification(ctx, id)) ?? fail(ERRORS.notFound);
  if (note.userId !== user._id) fail(ERRORS.forbidden);
  await markRead(ctx, id);
};

export const myUnreadCount = async (ctx: QueryCtx) =>
  (await listUnread(ctx, (await requireUser(ctx))._id)).length;

export const markAllMineRead = async (ctx: MutationCtx) => {
  const unread = await listUnread(ctx, (await requireUser(ctx))._id);
  await Promise.all(unread.map((note) => markRead(ctx, note._id)));
};
