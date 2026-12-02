"use client";

import { COPY } from "@constants/copy";
import { ADMIN_NAV } from "@constants/nav";
import { useSearch } from "@/hooks/useSearch";
import { FeedbackTable } from "@/components/organisms/admin/FeedbackTable";
import { AdminPage } from "@/components/templates/AdminPage";

export default function AdminFeedbackTablePage() {
  const { search, setSearch, term } = useSearch();
  return (
    <AdminPage
      title={ADMIN_NAV[4].label}
      search={search}
      onSearch={setSearch}
      placeholder={COPY.searchFeedback}
    >
      <FeedbackTable search={term} />
    </AdminPage>
  );
}
