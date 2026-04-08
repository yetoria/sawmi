import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Props = {
  nameFr: string;
  nameAr: string;
  type: string;
  fastingRecommended: boolean;
  daysUntil: number;
};

export function OccasionCard({
  nameFr,
  nameAr,
  type,
  fastingRecommended,
  daysUntil,
}: Props) {
  return (
    <Card size="sm">
      <CardHeader className="border-b">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-base">{nameFr}</CardTitle>
            <p className="text-muted-foreground mt-1 text-sm" dir="rtl">
              {nameAr}
            </p>
          </div>
          <Badge variant="secondary" className="shrink-0">
            {type}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <p className="text-muted-foreground text-sm">
          {daysUntil === 0
            ? "Aujourd’hui"
            : daysUntil === 1
              ? "Demain"
              : `Dans ${daysUntil} jours`}
          {fastingRecommended ? " · Jeûne recommandé" : ""}
        </p>
      </CardContent>
    </Card>
  );
}
