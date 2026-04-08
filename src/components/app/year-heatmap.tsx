import { cn } from "@/lib/utils";

type Props = {
  byHijriMonth: Record<number, number>;
  className?: string;
};

const LABELS = [
  "Muh.",
  "Saf.",
  "Rb.1",
  "Rb.2",
  "Jou.1",
  "Jou.2",
  "Raj.",
  "Cha.",
  "Ram.",
  "Chaw.",
  "DhQ.",
  "DhH.",
];

export function YearHeatmap({ byHijriMonth, className }: Props) {
  const max = Math.max(1, ...Object.values(byHijriMonth), 1);

  return (
    <div className={cn("space-y-2", className)}>
      <p className="text-sm font-medium">Répartition (jeûnes complétés)</p>
      <div className="grid grid-cols-6 gap-2 md:grid-cols-12">
        {LABELS.map((label, i) => {
          const month = i + 1;
          const v = byHijriMonth[month] ?? 0;
          const intensity = v / max;
          return (
            <div key={label} className="space-y-1">
              <div
                className="h-10 rounded-md border border-border"
                style={{
                  backgroundColor: `color-mix(in oklab, var(--primary) ${Math.round(intensity * 100)}%, transparent)`,
                }}
                title={`${v} jour(s)`}
              />
              <p className="text-muted-foreground text-center text-[0.6rem]">
                {label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
