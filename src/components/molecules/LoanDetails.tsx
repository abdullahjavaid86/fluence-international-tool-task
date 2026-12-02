import { COPY } from "@constants/copy";

type Props = { address: string; borrowerNote: string; lenderNote: string };

export const LoanDetails = ({ address, borrowerNote, lenderNote }: Props) => {
  const rows = [
    [COPY.detailAddress, address],
    [COPY.detailBorrowerNote, borrowerNote],
    [COPY.detailLenderNote, lenderNote],
  ].filter(([, value]) => value);
  if (!rows.length) return null;
  return (
    <dl className="grid gap-x-4 gap-y-1 rounded-md bg-board/60 p-3 text-sm sm:grid-cols-[auto_1fr]">
      {rows.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="font-medium text-ink-soft">{label}</dt>
          <dd className="break-words whitespace-pre-line">{value}</dd>
        </div>
      ))}
    </dl>
  );
};
