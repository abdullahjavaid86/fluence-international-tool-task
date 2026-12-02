import { ACTIVITY_COPY } from "@constants/copy";
import { AUTOMATION_STATUS } from "@constants/automation";
import { timeAgo } from "@/lib/time";

type Activity = { kind: string; status: string; at: number };

export const ActivityList = ({ items }: { items: Activity[] }) =>
  items.length ? (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
      {items.map((item) => (
        <li
          key={`${item.kind}-${item.at}`}
          className={item.status === AUTOMATION_STATUS.failed ? "text-stop" : ""}
        >
          {ACTIVITY_COPY[item.kind] ?? item.kind} {timeAgo(item.at)}
        </li>
      ))}
    </ul>
  ) : null;
