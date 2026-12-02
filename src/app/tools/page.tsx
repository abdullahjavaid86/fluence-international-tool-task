"use client";

import { useState } from "react";
import { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { Muted } from "@/components/atoms/Muted";
import { useAuthedQuery } from "@/hooks/useAuthedQuery";
import { CategoryFilter } from "@/components/molecules/CategoryFilter";
import { EmptyState } from "@/components/molecules/EmptyState";
import { BrowseToolCard } from "@/components/organisms/BrowseToolCard";
import { PageShell } from "@/components/templates/PageShell";
import { TagGrid } from "@/components/templates/TagGrid";

export default function ToolsPage() {
  const [category, setCategory] = useState<string | undefined>();
  const tools = useAuthedQuery(api.tools.listAll, category ? { category } : {});
  return (
    <PageShell title={COPY.toolsTitle}>
      <div className="mb-6">
        <CategoryFilter value={category} onChange={setCategory} />
      </div>
      {!tools && <Muted>{COPY.loading}</Muted>}
      {tools?.length === 0 && <EmptyState>{COPY.toolsEmpty}</EmptyState>}
      <TagGrid>
        {tools?.map((tool) => (
          <BrowseToolCard key={tool._id} tool={tool} />
        ))}
      </TagGrid>
    </PageShell>
  );
}
