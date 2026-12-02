import type { QueryCtx } from "../_generated/server";
import type { Doc } from "../_generated/dataModel";
import { toPlainText } from "../lib/richText";
import { getTool } from "../repositories/tools";
import { getUser } from "../repositories/users";

type LoanParties = Pick<Doc<"loans">, "toolId" | "borrowerId" | "lenderId">;

export const userSearchText = ({ name, email }: { name: string; email: string }) =>
  `${name} ${email}`;

// Loans are found by tool and people names, so those are denormalized into one indexed field.
export const loanSearchText = async (ctx: QueryCtx, loan: LoanParties) => {
  const [tool, borrower, lender] = await Promise.all([
    getTool(ctx, loan.toolId),
    getUser(ctx, loan.borrowerId),
    getUser(ctx, loan.lenderId),
  ]);
  return [toPlainText(tool?.name ?? ""), borrower?.name, lender?.name].filter(Boolean).join(" ");
};
