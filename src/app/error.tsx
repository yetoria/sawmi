"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="bg-background text-foreground flex min-h-[100dvh] flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-xl font-semibold">Une erreur est survenue</h1>
      <Button type="button" onClick={reset}>
        Réessayer
      </Button>
    </div>
  );
}
