"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { createGuestCredentials } from "@/app/actions/guest-auth";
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
  const router = useRouter();
  const err = params.get("error");
  const [guestError, setGuestError] = useState<string | null>(null);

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

  async function signInAsGuest() {
    const supabase = createClient();
    const { email, password, error } = await createGuestCredentials();
    if (error || !email || !password) {
      setGuestError(error ?? "Impossible de continuer sans compte. Réessayez.");
      return;
    }
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (signInError) {
      setGuestError("Impossible de continuer sans compte. Réessayez.");
    } else {
      router.push("/app/journal");
    }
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
          {guestError ? (
            <p className="text-error text-sm" role="alert">
              {guestError}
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
          <div className="relative my-1">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">
                ou
              </span>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            className="active:scale-[0.98]"
            onClick={() => signInAsGuest()}
          >
            Continuer sans compte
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
