"use client";

import { COPY } from "@constants/copy";
import { ADMIN_NAV } from "@constants/nav";
import { useSearch } from "@/hooks/useSearch";
import { LoansTable } from "@/components/organisms/admin/LoansTable";
import { AdminPage } from "@/components/templates/AdminPage";

export default function AdminLoansTablePage() {
  const { search, setSearch, term } = useSearch();
  return (
    <AdminPage
      title={ADMIN_NAV[0].label}
      search={search}
      onSearch={setSearch}
      placeholder={COPY.searchLoans}
    >
      <LoansTable search={term} />
    </AdminPage>
  );
}
