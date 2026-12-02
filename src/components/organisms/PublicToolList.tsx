"use client";

import { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { useLoadMoreList } from "@/hooks/useLoadMoreList";
import { useSearch } from "@/hooks/useSearch";
import { RatingSummary } from "../molecules/RatingSummary";
import { SearchBox } from "../molecules/SearchBox";
import { ToolTag } from "../molecules/ToolTag";
import { PagedList } from "./PagedList";

export const PublicToolList = () => {
  const { search, setSearch, term } = useSearch();
  const list = useLoadMoreList(api.tools.listPublic, { search: term }, { requireUser: false });
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          {COPY.publicListTitle}
        </h2>
        <SearchBox value={search} onChange={setSearch} placeholder={COPY.searchTools} />
      </div>
      <PagedList
        list={list}
        layout="tags"
        empty={term ? COPY.noResults(term) : COPY.publicListEmpty}
        render={(tool) => (
          <ToolTag key={tool._id} name={tool.name} category={tool.category}>
            <div className="flex flex-col gap-1">
              <RatingSummary label={COPY.toolRatingLabel} rating={tool.toolRating} />
              <RatingSummary label={COPY.lenderRatingLabel} rating={tool.lenderRating} />
            </div>
          </ToolTag>
        )}
      />
    </section>
  );
};
