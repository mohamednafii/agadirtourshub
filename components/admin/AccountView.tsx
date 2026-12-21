"use client";

import { useState, type FormEvent } from "react";
import { useAdmin } from "./AdminShell";
import { adminFetch } from "./api";
import { Button, Card, ErrorNote, Field, formatDateTime, Input, PageHeader, Toast } from "./ui";

export function AccountView() {
  const admin = useAdmin();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const next = String(f.get("new_password"));
    if (next !== String(f.get("confirm"))) {
      setError("Les deux nouveaux mots de passe ne sont pas identiques.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await adminFetch("/auth/password", { method: "POST", json: { current_password: f.get("current_password"), new_password: next } });
      form.reset();
      setToast("Mot de passe changé. Les autres appareils sont déconnectés.");
    } catch (err) {
      const msg = (err as Error).message;
      setError(msg === "The current password is wrong" ? "Le mot de passe actuel est incorrect." : msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Mon compte" description={`Connecté en tant que ${admin.email} · dernière connexion ${formatDateTime(admin.last_login_at)}`} />
      <Card title="Changer le mot de passe" className="max-w-lg">
        <form onSubmit={submit} className="space-y-4 p-5">
          <Field label="Mot de passe actuel">
            <Input name="current_password" type="password" required autoComplete="current-password" />
          </Field>
          <Field label="Nouveau mot de passe" hint="10 caractères minimum.">
            <Input name="new_password" type="password" required minLength={10} autoComplete="new-password" />
          </Field>
          <Field label="Confirmer le nouveau mot de passe">
            <Input name="confirm" type="password" required minLength={10} autoComplete="new-password" />
          </Field>
          {error && <ErrorNote>{error}</ErrorNote>}
          <Button type="submit" variant="primary" loading={busy}>
            Changer le mot de passe
          </Button>
        </form>
      </Card>
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  );
}
