"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { useLoadMoreList } from "@/hooks/useLoadMoreList";
import { useSearch } from "@/hooks/useSearch";
import { Button } from "@/components/atoms/Button";
import { Modal } from "@/components/molecules/Modal";
import { SearchBox } from "@/components/molecules/SearchBox";
import { MyListingCard } from "@/components/organisms/MyListingCard";
import { PagedList } from "@/components/organisms/PagedList";
import { ToolForm } from "@/components/organisms/ToolForm";
import { PageShell } from "@/components/templates/PageShell";

export default function MyListingsPage() {
  const [adding, setAdding] = useState(false);
  const { search, setSearch, term } = useSearch();
  const list = useLoadMoreList(api.tools.mine, { search: term });
  const create = useMutation(api.tools.create);
  const addButton = (
    <Button variant="accent" onClick={() => setAdding(true)}>
      {COPY.addTool}
    </Button>
  );

  return (
    <PageShell
      title={COPY.myListingsTitle}
      action={addButton}
      toolbar={<SearchBox value={search} onChange={setSearch} placeholder={COPY.searchTools} />}
    >
      <Modal open={adding} title={COPY.addTool} onClose={() => setAdding(false)}>
        {adding && <ToolForm onSave={create} onDone={() => setAdding(false)} />}
      </Modal>
      <PagedList
        list={list}
        layout="tags"
        empty={term ? COPY.noResults(term) : COPY.myListingsEmpty}
        render={(tool) => <MyListingCard key={tool._id} tool={tool} />}
      />
    </PageShell>
  );
}
