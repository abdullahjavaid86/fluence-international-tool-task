"use client";

import { useState } from "react";
import { useDebouncedValue } from "./useDebouncedValue";

// `search` drives the input; `term` is the debounced value sent to Convex.
export const useSearch = () => {
  const [search, setSearch] = useState("");
  return { search, setSearch, term: useDebouncedValue(search.trim()) };
};
