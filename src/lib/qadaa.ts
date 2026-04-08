import type { Database } from "@/types/database";

type FastingStatus = Database["public"]["Enums"]["fasting_status"];

export function computeQadaaBalance(opts: {
  initialDebt: number;
  entries: { status: FastingStatus; deleted_at: string | null }[];
}): number {
  let debt = opts.initialDebt;
  for (const e of opts.entries) {
    if (e.deleted_at) continue;
    if (e.status === "missed" || e.status === "broken") debt += 1;
    if (e.status === "qadaa_done") debt -= 1;
  }
  return Math.max(0, debt);
}
