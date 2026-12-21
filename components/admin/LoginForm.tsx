"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { adminFetch, ApiError } from "./api";
import { Button, ErrorNote, Field, Input } from "./ui";

/** Only same-site admin paths are allowed as the post-login destination. */
function safeNext(next: string | null): string {
  return next && next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setLoading(true);
    setError(null);
    try {
      await adminFetch("/auth/login", { method: "POST", json: { email: f.get("email"), password: f.get("password") } });
      router.replace(safeNext(params.get("next")));
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Erreur de connexion";
      setError(
        msg === "Wrong email or password"
          ? "Email ou mot de passe incorrect."
          : msg.startsWith("Too many attempts")
            ? "Trop de tentatives. Réessayez dans 15 minutes."
            : msg,
      );
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <Field label="Email">
        <Input name="email" type="email" required autoComplete="username" autoFocus />
      </Field>
      <Field label="Mot de passe">
        <Input name="password" type="password" required autoComplete="current-password" />
      </Field>
      {error && <ErrorNote>{error}</ErrorNote>}
      <Button type="submit" variant="primary" loading={loading} className="w-full">
        Se connecter
      </Button>
    </form>
  );
}
