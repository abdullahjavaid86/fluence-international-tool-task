"use client";

import { COPY } from "@constants/copy";
import { ADMIN_NAV } from "@constants/nav";
import { useSearch } from "@/hooks/useSearch";
import { ListingsTable } from "@/components/organisms/admin/ListingsTable";
import { AdminPage } from "@/components/templates/AdminPage";

export default function AdminListingsTablePage() {
  const { search, setSearch, term } = useSearch();
  return (
    <AdminPage
      title={ADMIN_NAV[1].label}
      search={search}
      onSearch={setSearch}
      placeholder={COPY.searchTools}
    >
      <ListingsTable search={term} />
    </AdminPage>
  );
}
