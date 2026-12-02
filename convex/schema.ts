import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { ROLES } from "../constants/roles";
import { LOAN_STATUSES } from "../constants/loans";
import { automationEventFields, literals, toolFields } from "./lib/validators";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    role: literals(ROLES),
    isTrustedLender: v.boolean(),
    searchText: v.optional(v.string()),
  })
    .index("by_clerkId", ["clerkId"])
    .index("by_email", ["email"])
    .searchIndex("search_text", { searchField: "searchText" }),

  tools: defineTable({
    ownerId: v.id("users"),
    ...toolFields,
    deletedAt: v.optional(v.number()),
  })
    .index("by_owner", ["ownerId"])
    .index("by_category", ["category"])
    .searchIndex("search_name", { searchField: "name", filterFields: ["category", "ownerId"] }),

  loans: defineTable({
    toolId: v.id("tools"),
    borrowerId: v.id("users"),
    lenderId: v.id("users"),
    startDate: v.string(),
    endDate: v.string(),
    status: literals(LOAN_STATUSES),
    // Optional only so loans created before these fields existed stay valid.
    address: v.optional(v.string()),
    borrowerNote: v.optional(v.string()),
    lenderNote: v.optional(v.string()),
    searchText: v.optional(v.string()),
  })
    .index("by_tool", ["toolId"])
    .index("by_borrower", ["borrowerId"])
    .index("by_lender", ["lenderId"])
    .index("by_status", ["status"])
    .searchIndex("search_text", {
      searchField: "searchText",
      filterFields: ["borrowerId", "lenderId"],
    }),

  notifications: defineTable({
    userId: v.id("users"),
    loanId: v.optional(v.id("loans")),
    title: v.string(),
    body: v.string(),
    read: v.boolean(),
    eventKey: v.string(),
  })
    .index("by_user", ["userId"])
    .index("by_user_read", ["userId", "read"])
    .index("by_eventKey", ["eventKey"]),

  automationEvents: defineTable(automationEventFields)
    .index("by_loan", ["loanId"])
    .index("by_eventKey", ["eventKey"])
    .index("by_status", ["status"])
    .searchIndex("search_detail", { searchField: "detail", filterFields: ["status"] }),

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
    .index("by_lender", ["lenderId"])
    .searchIndex("search_platform_note", { searchField: "platformNote" }),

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
