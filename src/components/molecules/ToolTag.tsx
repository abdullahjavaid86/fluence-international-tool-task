import type { ReactNode } from "react";
import { RichText } from "../atoms/RichText";

const TAG_SHAPE = "polygon(14px 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%, 0 14px)";

type Props = { name: string; category: string; children?: ReactNode };

// A manila hang tag: the one visual motif the whole app is built around.
export const ToolTag = ({ name, category, children }: Props) => (
  <article
    style={{ clipPath: TAG_SHAPE }}
    className="relative flex flex-col gap-3 border-b-4 border-tag-edge bg-tag px-5 pt-9 pb-5"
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
);
