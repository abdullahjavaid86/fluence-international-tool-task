"use client";

import { COPY } from "@constants/copy";
import { ADMIN_NAV } from "@constants/nav";
import { useSearch } from "@/hooks/useSearch";
import { FailuresTable } from "@/components/organisms/admin/FailuresTable";
import { AdminPage } from "@/components/templates/AdminPage";

export default function AdminFailuresTablePage() {
  const { search, setSearch, term } = useSearch();
  return (
    <AdminPage
      title={ADMIN_NAV[3].label}
      search={search}
      onSearch={setSearch}
      placeholder={COPY.searchFailures}
    >
      <FailuresTable search={term} />
    </AdminPage>
  );
}
