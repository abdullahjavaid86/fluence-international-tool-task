"use client";

import { useState } from "react";
import { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { useLoadMoreList } from "@/hooks/useLoadMoreList";
import { useSearch } from "@/hooks/useSearch";
import { CategoryFilter } from "@/components/molecules/CategoryFilter";
import { SearchBox } from "@/components/molecules/SearchBox";
import { BrowseToolCard } from "@/components/organisms/BrowseToolCard";
import { PagedList } from "@/components/organisms/PagedList";
import { PageShell } from "@/components/templates/PageShell";

export default function ToolsPage() {
  const [category, setCategory] = useState<string | undefined>();
  const { search, setSearch, term } = useSearch();
  const list = useLoadMoreList(api.tools.listAll, {
    search: term,
    ...(category ? { category } : {}),
  });
  const toolbar = (
    <>
      <SearchBox value={search} onChange={setSearch} placeholder={COPY.searchTools} />
      <CategoryFilter value={category} onChange={setCategory} />
    </>
  );
  return (
    <PageShell title={COPY.toolsTitle} toolbar={toolbar}>
      <PagedList
        list={list}
        layout="tags"
        empty={term ? COPY.noResults(term) : COPY.toolsEmpty}
        render={(tool) => <BrowseToolCard key={tool._id} tool={tool} />}
      />
    </PageShell>
  );
}
