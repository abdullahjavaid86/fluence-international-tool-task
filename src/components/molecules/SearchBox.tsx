import { COPY } from "@constants/copy";

type Props = { value: string; onChange: (value: string) => void; placeholder: string };

export const SearchBox = ({ value, onChange, placeholder }: Props) => (
  <div className="relative w-full sm:max-w-xs">
    <input
      type="text"
      enterKeyHint="search"
      role="searchbox"
      aria-label={placeholder}
      placeholder={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-lg border border-line bg-panel py-2 pr-9 pl-3 text-sm placeholder:text-ink-soft/70"
    />
    {value && (
      <button
        type="button"
        aria-label={COPY.clearSearch}
        onClick={() => onChange("")}
        className="absolute inset-y-0 right-0 px-3 text-ink-soft hover:text-ink"
      >
        {COPY.closeIcon}
      </button>
    )}
  </div>
);
