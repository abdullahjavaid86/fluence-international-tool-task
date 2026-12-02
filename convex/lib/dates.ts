type Range = { startDate: string; endDate: string };

export const today = () => new Date().toISOString().slice(0, 10);

export const overlaps = (a: Range, b: Range) =>
  a.startDate <= b.endDate && b.startDate <= a.endDate;

export const daysBetween = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 86_400_000;
