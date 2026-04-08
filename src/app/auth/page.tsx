"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";

function AuthInner() {
  const params = useSearchParams();
  const err = params.get("error");

  async function signIn(provider: "google" | "apple") {
    const supabase = createClient();
    const origin = window.location.origin;
    await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${origin}/auth/callback`,
      },
    });
  }

  return (
    <div className="flex min-h-[100dvh] items-center justify-center p-6">
      <Card className="w-full max-w-md border-border">
        <CardHeader>
          <CardTitle className="text-2xl tracking-tight">Connexion</CardTitle>
          <CardDescription>
            Sawmi — suivi de jeûnes. Connectez-vous pour continuer.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {err ? (
            <p className="text-error text-sm" role="alert">
              Échec de la connexion. Réessayez.
            </p>
          ) : null}
          <Button
            type="button"
            className="active:scale-[0.98]"
            onClick={() => signIn("google")}
          >
            Continuer avec Google
          </Button>
          <Button
            type="button"
            variant="outline"
            className="active:scale-[0.98]"
            onClick={() => signIn("apple")}
          >
            Continuer avec Apple
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[100dvh] items-center justify-center p-6">
          Chargement…
        </div>
      }
    >
      <AuthInner />
    </Suspense>
  );
}
