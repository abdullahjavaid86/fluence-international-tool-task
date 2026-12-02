"use client";

import { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { useLoadMoreList } from "@/hooks/useLoadMoreList";
import { useSearch } from "@/hooks/useSearch";
import { SearchBox } from "@/components/molecules/SearchBox";
import { LoanCard } from "@/components/organisms/LoanCard";
import { PagedList } from "@/components/organisms/PagedList";
import { PageShell } from "@/components/templates/PageShell";

export default function MyRequestsPage() {
  const { search, setSearch, term } = useSearch();
  const list = useLoadMoreList(api.loans.myRequests, { search: term });
  return (
    <PageShell
      title={COPY.myRequestsTitle}
      toolbar={<SearchBox value={search} onChange={setSearch} placeholder={COPY.searchLoans} />}
    >
      <PagedList
        list={list}
        layout="rows"
        empty={term ? COPY.noResults(term) : COPY.myRequestsEmpty}
        render={(loan) => <LoanCard key={loan._id} loan={loan} side="borrower" />}
      />
    </PageShell>
  );
}
