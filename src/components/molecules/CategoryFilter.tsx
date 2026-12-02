import { CATEGORIES } from "@constants/categories";
import { COPY } from "@constants/copy";

type Props = { value: string | undefined; onChange: (value: string | undefined) => void };

const chip = (active: boolean) =>
  `rounded-full border px-3 py-1 text-sm ${active ? "border-ink bg-ink text-white" : "border-line bg-panel hover:border-ink"}`;

export const CategoryFilter = ({ value, onChange }: Props) => (
  <div className="flex flex-wrap gap-2">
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
