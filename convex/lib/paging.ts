import type { PaginationOptions, PaginationResult } from "convex/server";

export type PagedArgs = { search?: string; paginationOpts: PaginationOptions };

export const mapPage = async <T, U>(
  result: PaginationResult<T>,
  map: (item: T) => Promise<U> | U,
) => ({
  ...result,
  page: await Promise.all(result.page.map(map)),
});

// Blank or whitespace-only search means "no search", so lists fall back to newest-first.
export const searchTerm = (search: string | undefined) => search?.trim() || undefined;
