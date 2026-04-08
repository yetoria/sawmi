import { cn } from "@/lib/utils";

type Props = {
  balance: number;
  className?: string;
};

export function QadaaProgress({ balance, className }: Props) {
  const cap = Math.max(balance, 1);
  const pct = Math.min(100, (balance / cap) * 100);

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-medium">Dette Qadaʾ</p>
        <p className="text-muted-foreground text-sm tabular-nums">
          {balance} jour{balance > 1 ? "s" : ""}
        </p>
      </div>
      <div
        className="bg-muted h-2 overflow-hidden rounded-full"
        role="progressbar"
        aria-valuenow={balance}
        aria-valuemin={0}
        aria-valuemax={cap}
      >
        <div
          className="bg-primary h-full transition-[width]"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
