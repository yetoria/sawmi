"use client";

import { Button } from "@/components/ui/button";

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="space-y-4 p-4">
      <h1 className="text-lg font-semibold">Erreur dans l’application</h1>
      <Button type="button" onClick={reset}>
        Réessayer
      </Button>
    </div>
  );
}
