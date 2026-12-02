import { internalMutation } from "./_generated/server";
import { listLoansWithoutSearchText, setLoanSearchText } from "./repositories/loans";
import { listUsersWithoutSearchText, patchUser } from "./repositories/users";
import { loanSearchText, userSearchText } from "./services/searchText";

// Idempotent: only rows missing searchText are touched, so the deploy step can run it every time.
export const backfillSearchText = internalMutation({
  args: {},
  handler: async (ctx) => {
    for (const user of await listUsersWithoutSearchText(ctx))
      await patchUser(ctx, user._id, { searchText: userSearchText(user) });
    for (const loan of await listLoansWithoutSearchText(ctx))
      await setLoanSearchText(ctx, loan._id, await loanSearchText(ctx, loan));
  },
});
