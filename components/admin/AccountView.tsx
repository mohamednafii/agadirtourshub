"use client";

import { useState, type FormEvent } from "react";
import { useAdmin } from "./AdminShell";
import { fill } from "@/lib/i18n";
import { adminFetch } from "./api";
import { useAdminI18n } from "./i18n";
import { Button, Card, ErrorNote, Field, Input, PageHeader, Toast } from "./ui";

export function AccountView() {
  const admin = useAdmin();
  const { t, formatDateTime } = useAdminI18n();
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const next = String(f.get("new_password"));
    if (next !== String(f.get("confirm"))) {
      setError(t.account.mismatch);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await adminFetch("/auth/password", { method: "POST", json: { current_password: f.get("current_password"), new_password: next } });
      form.reset();
      setToast(t.account.changed);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title={t.nav.account} description={fill(t.account.signedInAs, { email: admin.email, date: formatDateTime(admin.last_login_at) })} />
      <Card title={t.account.changePassword} className="max-w-lg">
        <form onSubmit={submit} className="space-y-4 p-4 sm:p-5">
          <Field label={t.account.current}>
            <Input name="current_password" type="password" required autoComplete="current-password" />
          </Field>
          <Field label={t.account.new} hint={t.account.newHint}>
            <Input name="new_password" type="password" required minLength={10} autoComplete="new-password" />
          </Field>
          <Field label={t.account.confirm}>
            <Input name="confirm" type="password" required minLength={10} autoComplete="new-password" />
          </Field>
          {Boolean(error) && <ErrorNote error={error} />}
          <Button type="submit" variant="primary" loading={busy} className="max-sm:w-full">
            {t.account.changePassword}
          </Button>
        </form>
      </Card>
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  );
}
