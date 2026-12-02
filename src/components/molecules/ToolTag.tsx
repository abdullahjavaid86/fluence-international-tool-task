import type { ReactNode } from "react";
import { RichText } from "../atoms/RichText";

const TAG_SHAPE = "polygon(14px 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%, 0 14px)";

type Props = { name: string; category: string; children?: ReactNode };

// A manila hang tag: the one visual motif the whole app is built around.
export const ToolTag = ({ name, category, children }: Props) => (
  // The wrapper carries the shadow because clip-path would cut it off the tag itself.
  <div className="h-full drop-shadow-[0_6px_10px_rgba(23,33,27,0.08)]">
    <article
      style={{ clipPath: TAG_SHAPE }}
      className="relative flex h-full flex-col gap-3 bg-tag px-5 pt-10 pb-5 shadow-[inset_0_-3px_0_var(--color-tag-edge)]"
    >
      <span
        aria-hidden
        className="absolute top-3 left-1/2 size-3.5 -translate-x-1/2 rounded-full bg-board ring-2 ring-tag-edge"
      />
      <div>
        <p className="text-xs font-medium text-ink-soft">{category}</p>
        <h3 className="font-display text-lg leading-snug font-bold">
          <RichText text={name} />
        </h3>
      </div>
      {children}
    </article>
  </div>
);
