/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as automation from "../automation.js";
import type * as http from "../http.js";
import type * as integrations from "../integrations.js";
import type * as lib_auth from "../lib/auth.js";
import type * as lib_clerk from "../lib/clerk.js";
import type * as lib_dates from "../lib/dates.js";
import type * as lib_errors from "../lib/errors.js";
import type * as lib_hmac from "../lib/hmac.js";
import type * as lib_paging from "../lib/paging.js";
import type * as lib_richText from "../lib/richText.js";
import type * as lib_text from "../lib/text.js";
import type * as lib_validators from "../lib/validators.js";
import type * as loans from "../loans.js";
import type * as migrations from "../migrations.js";
import type * as notifications from "../notifications.js";
import type * as repositories_automationEvents from "../repositories/automationEvents.js";
import type * as repositories_loans from "../repositories/loans.js";
import type * as repositories_notifications from "../repositories/notifications.js";
import type * as repositories_reviews from "../repositories/reviews.js";
import type * as repositories_tools from "../repositories/tools.js";
import type * as repositories_users from "../repositories/users.js";
import type * as reviews from "../reviews.js";
import type * as services_admin from "../services/admin.js";
import type * as services_automation from "../services/automation.js";
import type * as services_loans from "../services/loans.js";
import type * as services_notifications from "../services/notifications.js";
import type * as services_ratings from "../services/ratings.js";
import type * as services_reviews from "../services/reviews.js";
import type * as services_searchText from "../services/searchText.js";
import type * as services_shared from "../services/shared.js";
import type * as services_tools from "../services/tools.js";
import type * as services_users from "../services/users.js";
import type * as tools from "../tools.js";
import type * as users from "../users.js";
import type * as webhooks from "../webhooks.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  automation: typeof automation;
  http: typeof http;
  integrations: typeof integrations;
  "lib/auth": typeof lib_auth;
  "lib/clerk": typeof lib_clerk;
  "lib/dates": typeof lib_dates;
  "lib/errors": typeof lib_errors;
  "lib/hmac": typeof lib_hmac;
  "lib/paging": typeof lib_paging;
  "lib/richText": typeof lib_richText;
  "lib/text": typeof lib_text;
  "lib/validators": typeof lib_validators;
  loans: typeof loans;
  migrations: typeof migrations;
  notifications: typeof notifications;
  "repositories/automationEvents": typeof repositories_automationEvents;
  "repositories/loans": typeof repositories_loans;
  "repositories/notifications": typeof repositories_notifications;
  "repositories/reviews": typeof repositories_reviews;
  "repositories/tools": typeof repositories_tools;
  "repositories/users": typeof repositories_users;
  reviews: typeof reviews;
  "services/admin": typeof services_admin;
  "services/automation": typeof services_automation;
  "services/loans": typeof services_loans;
  "services/notifications": typeof services_notifications;
  "services/ratings": typeof services_ratings;
  "services/reviews": typeof services_reviews;
  "services/searchText": typeof services_searchText;
  "services/shared": typeof services_shared;
  "services/tools": typeof services_tools;
  "services/users": typeof services_users;
  tools: typeof tools;
  users: typeof users;
  webhooks: typeof webhooks;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
