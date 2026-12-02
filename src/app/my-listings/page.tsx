"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { useAuthedQuery } from "@/hooks/useAuthedQuery";
import { Button } from "@/components/atoms/Button";
import { Muted } from "@/components/atoms/Muted";
import { EmptyState } from "@/components/molecules/EmptyState";
import { MyListingCard } from "@/components/organisms/MyListingCard";
import { ToolForm } from "@/components/organisms/ToolForm";
import { PageShell } from "@/components/templates/PageShell";
import { TagGrid } from "@/components/templates/TagGrid";

export default function MyListingsPage() {
  const [adding, setAdding] = useState(false);
  const tools = useAuthedQuery(api.tools.mine, {});
  const create = useMutation(api.tools.create);
  const addButton = !adding && (
    <Button variant="accent" onClick={() => setAdding(true)}>
      {COPY.addTool}
    </Button>
  );

  return (
    <PageShell title={COPY.myListingsTitle} action={addButton}>
      {adding && (
        <div className="mb-6">
          <ToolForm onSave={create} onDone={() => setAdding(false)} />
        </div>
      )}
      {!tools && <Muted>{COPY.loading}</Muted>}
      {tools?.length === 0 && !adding && <EmptyState>{COPY.myListingsEmpty}</EmptyState>}
      <TagGrid>
        {tools?.map((tool) => (
          <MyListingCard key={tool._id} tool={tool} />
        ))}
      </TagGrid>
    </PageShell>
  );
}
