import { CATEGORIES } from "@constants/categories";
import { COPY } from "@constants/copy";

type Props = { value: string | undefined; onChange: (value: string | undefined) => void };

const chip = (active: boolean) =>
  `shrink-0 rounded-full border px-3 py-1.5 text-sm transition-colors ${active ? "border-ink bg-ink text-white" : "border-line bg-panel hover:border-ink"}`;

export const CategoryFilter = ({ value, onChange }: Props) => (
  <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
    <button type="button" className={chip(!value)} onClick={() => onChange(undefined)}>
      {COPY.allCategories}
    </button>
    {CATEGORIES.map((category) => (
      <button
        key={category}
        type="button"
        className={chip(value === category)}
        onClick={() => onChange(category)}
      >
        {category}
      </button>
    ))}
  </div>
);
