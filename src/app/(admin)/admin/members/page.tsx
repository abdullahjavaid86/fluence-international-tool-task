"use client";

import { COPY } from "@constants/copy";
import { ADMIN_NAV } from "@constants/nav";
import { useSearch } from "@/hooks/useSearch";
import { MembersTable } from "@/components/organisms/admin/MembersTable";
import { AdminPage } from "@/components/templates/AdminPage";

export default function AdminMembersTablePage() {
  const { search, setSearch, term } = useSearch();
  return (
    <AdminPage
      title={ADMIN_NAV[2].label}
      search={search}
      onSearch={setSearch}
      placeholder={COPY.searchMembers}
    >
      <MembersTable search={term} />
    </AdminPage>
  );
}
