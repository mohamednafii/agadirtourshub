"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { adminFetch } from "./api";
import { LangSwitch, useAdminI18n } from "./i18n";
import { Button, ErrorNote, Field, Input } from "./ui";

/** Only same-site admin paths are allowed as the post-login destination. */
function safeNext(next: string | null): string {
  return next && next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { t } = useAdminI18n();
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = `${t.login.page} · Admin AgadirToursHub`;
  }, [t]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setLoading(true);
    setError(null);
    try {
      await adminFetch("/auth/login", { method: "POST", json: { email: f.get("email"), password: f.get("password") } });
      router.replace(safeNext(params.get("next")));
    } catch (err) {
      setError(err);
      setLoading(false);
    }
  };

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <p className="font-display text-lg font-bold text-ocean-900">AgadirToursHub</p>
        <LangSwitch />
      </div>
      <h1 className="mt-1 text-2xl font-bold">{t.login.title}</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <Field label={t.login.email}>
          <Input name="email" type="email" required autoComplete="username" autoFocus />
        </Field>
        <Field label={t.login.password}>
          <Input name="password" type="password" required autoComplete="current-password" />
        </Field>
        {Boolean(error) && <ErrorNote error={error} />}
        <Button type="submit" variant="primary" loading={loading} className="w-full">
          {t.login.submit}
        </Button>
      </form>
    </>
  );
}
