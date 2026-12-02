import type { ReactNode } from "react";
import { SearchBox } from "../molecules/SearchBox";

type Props = {
  title: string;
  search: string;
  onSearch: (value: string) => void;
  placeholder: string;
  children: ReactNode;
};

export const AdminPage = ({ title, search, onSearch, placeholder, children }: Props) => (
  <div className="mx-auto flex max-w-6xl flex-col gap-6">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      <SearchBox value={search} onChange={onSearch} placeholder={placeholder} />
    </div>
    {children}
  </div>
);
