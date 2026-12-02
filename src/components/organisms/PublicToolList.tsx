"use client";

import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { COPY } from "@constants/copy";
import { Muted } from "../atoms/Muted";
import { EmptyState } from "../molecules/EmptyState";
import { RatingSummary } from "../molecules/RatingSummary";
import { ToolTag } from "../molecules/ToolTag";
import { TagGrid } from "../templates/TagGrid";

export const PublicToolList = () => {
  const tools = useQuery(api.tools.listPublic);
  if (!tools) return <Muted>{COPY.loading}</Muted>;
  if (!tools.length) return <EmptyState>{COPY.publicListEmpty}</EmptyState>;
  return (
    <TagGrid>
      {tools.map((tool) => (
        <ToolTag key={tool._id} name={tool.name} category={tool.category}>
          <div className="flex flex-col gap-1">
            <RatingSummary label={COPY.toolRatingLabel} rating={tool.toolRating} />
            <RatingSummary label={COPY.lenderRatingLabel} rating={tool.lenderRating} />
          </div>
        </ToolTag>
      ))}
    </TagGrid>
  );
};
