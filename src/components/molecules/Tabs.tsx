type Props<K extends string> = { tabs: Record<K, string>; active: K; onChange: (tab: K) => void };

export const Tabs = <K extends string>({ tabs, active, onChange }: Props<K>) => (
  <div role="tablist" className="mb-6 flex flex-wrap gap-1 border-b border-line">
    {(Object.entries(tabs) as [K, string][]).map(([key, label]) => (
      <button
        key={key}
        type="button"
        role="tab"
        aria-selected={key === active}
        onClick={() => onChange(key)}
        className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${key === active ? "border-hazard text-ink" : "border-transparent text-ink-soft hover:text-ink"}`}
      >
        {label}
      </button>
    ))}
  </div>
);
