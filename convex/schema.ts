import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { ROLES } from "../constants/roles";
import { LOAN_STATUSES } from "../constants/loans";
import { AUTOMATION_KINDS, AUTOMATION_STATUSES } from "../constants/automation";
import { literals } from "./lib/validators";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    role: literals(ROLES),
    isTrustedLender: v.boolean(),
  })
    .index("by_clerkId", ["clerkId"])
    .index("by_email", ["email"]),

  tools: defineTable({
    ownerId: v.id("users"),
    name: v.string(),
    category: v.string(),
    condition: v.string(),
    description: v.string(),
    deletedAt: v.optional(v.number()),
  })
    .index("by_owner", ["ownerId"])
    .index("by_category", ["category"]),

  loans: defineTable({
    toolId: v.id("tools"),
    borrowerId: v.id("users"),
    lenderId: v.id("users"),
    startDate: v.string(),
    endDate: v.string(),
    status: literals(LOAN_STATUSES),
  })
    .index("by_tool", ["toolId"])
    .index("by_borrower", ["borrowerId"])
    .index("by_lender", ["lenderId"])
    .index("by_status", ["status"]),

  notifications: defineTable({
    userId: v.id("users"),
    loanId: v.optional(v.id("loans")),
    title: v.string(),
    body: v.string(),
    read: v.boolean(),
    eventKey: v.string(),
  })
    .index("by_user", ["userId"])
    .index("by_eventKey", ["eventKey"]),

  automationEvents: defineTable({
    loanId: v.optional(v.id("loans")),
    kind: literals(AUTOMATION_KINDS),
    status: literals(AUTOMATION_STATUSES),
    detail: v.string(),
    eventKey: v.string(),
  })
    .index("by_loan", ["loanId"])
    .index("by_eventKey", ["eventKey"])
    .index("by_status", ["status"]),

  loanReviews: defineTable({
    loanId: v.id("loans"),
    borrowerId: v.id("users"),
    lenderId: v.id("users"),
    toolId: v.id("tools"),
    lenderStars: v.number(),
    lenderNote: v.string(),
    toolStars: v.number(),
    toolNote: v.string(),
    platformStars: v.number(),
    platformNote: v.string(),
  })
    .index("by_loan", ["loanId"])
    .index("by_tool", ["toolId"])
    .index("by_lender", ["lenderId"]),

  borrowerReviews: defineTable({
    loanId: v.id("loans"),
    lenderId: v.id("users"),
    borrowerId: v.id("users"),
    stars: v.number(),
    note: v.string(),
  })
    .index("by_loan", ["loanId"])
    .index("by_borrower", ["borrowerId"]),
});
