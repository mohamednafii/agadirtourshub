"use client";

import { Archive, ArrowLeft, Check, Mail, MessageCircle, Search, Trash2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { adminFetch, type Message, type MessageStatus, type Page } from "./api";
import { Badge, Button, Card, Empty, ErrorNote, Field, formatDateTime, Input, MESSAGE_STATUS, PageHeader, Pagination, Spinner, Textarea, Toast } from "./ui";

const TABS: { value: MessageStatus | ""; label: string }[] = [
  { value: "", label: "Boîte de réception" },
  { value: "new", label: "Nouveaux" },
  { value: "replied", label: "Répondus" },
  { value: "archived", label: "Archivés" },
];

function waLink(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "").replace(/^\+/, "").replace(/^00/, "").replace(/^0/, "212");
  return `https://wa.me/${digits}`;
}

export function MessagesView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [data, setData] = useState<Page<Message> | null>(null);
  const [current, setCurrent] = useState<Message | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [q, setQ] = useState(params.get("q") ?? "");

  const status = params.get("status") ?? "";
  const page = params.get("page") ?? "1";
  const search = params.get("q") ?? "";
  const openId = params.get("id");

  const setParams = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v) next.set(k, v);
        else next.delete(k);
      }
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [params, pathname, router],
  );

  const load = useCallback(() => {
    const qs = new URLSearchParams({ page, page_size: "25" });
    if (status) qs.set("status", status);
    if (search) qs.set("q", search);
    adminFetch<Page<Message>>(`/messages?${qs}`).then(setData, (e: Error) => setError(e.message));
  }, [page, status, search]);

  useEffect(load, [load]);

  useEffect(() => {
    if (!openId) return;
    adminFetch<Message>(`/messages/${openId}`).then(
      (m) => {
        setCurrent(m);
        setNote(m.admin_note ?? "");
        // Opening marks it as read: update the list too.
        setData((d) => (d ? { ...d, items: d.items.map((x) => (x.id === m.id ? m : x)) } : d));
      },
      (e: Error) => setError(e.message),
    );
  }, [openId]);

  const update = async (body: Partial<Pick<Message, "status" | "admin_note">>, label: string, message: string) => {
    if (!current || String(current.id) !== openId) return;
    setBusy(label);
    try {
      const m = await adminFetch<Message>(`/messages/${current.id}`, { method: "PATCH", json: body });
      setCurrent(m);
      setData((d) => (d ? { ...d, items: d.items.map((x) => (x.id === m.id ? m : x)) } : d));
      setToast(message);
      if (m.status === "archived" && status !== "archived") setParams({ id: null });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!current || !window.confirm("Supprimer définitivement ce message ?")) return;
    setBusy("delete");
    try {
      await adminFetch(`/messages/${current.id}`, { method: "DELETE" });
      setToast("Message supprimé");
      setParams({ id: null });
      load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  // Only show the loaded message if it is the one in the URL.
  const m = current && String(current.id) === openId ? current : null;
  const replySubject = m ? `Re: ${m.subject || "Votre message à AgadirToursHub"}` : "";
  const quoted = m ? `\n\n---\n${m.name} a écrit le ${formatDateTime(m.created_at)} :\n${m.body}` : "";

  return (
    <>
      <PageHeader title="Messages" description="Messages envoyés depuis le formulaire de contact du site." />
      {error && <ErrorNote>{error}</ErrorNote>}

      <div className="mt-2 grid gap-4 lg:grid-cols-[minmax(320px,420px)_1fr]">
        <div className={cn(openId && "hidden lg:block")}>
          <div className="mb-3 flex gap-1 overflow-x-auto rounded-xl border border-line bg-white p-1 scrollbar-none">
            {TABS.map((t) => (
              <button
                key={t.value}
                onClick={() => setParams({ status: t.value || null, page: null })}
                className={cn("h-9 shrink-0 rounded-lg px-3 text-sm font-semibold", status === t.value ? "bg-ocean-700 text-white" : "text-ink-muted hover:bg-sand-100")}
              >
                {t.label}
              </button>
            ))}
          </div>
          <form
            className="relative mb-3"
            onSubmit={(e) => {
              e.preventDefault();
              setParams({ q: q.trim() || null, page: null });
            }}
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-subtle" aria-hidden />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher…" className="pl-9" aria-label="Rechercher" />
          </form>
          <Card>
            {!data ? (
              <Spinner />
            ) : data.items.length === 0 ? (
              <Empty>Aucun message.</Empty>
            ) : (
              <>
                <ul className="divide-y divide-line">
                  {data.items.map((x) => (
                    <li key={x.id}>
                      <button
                        onClick={() => setParams({ id: String(x.id) })}
                        className={cn("block w-full px-4 py-3 text-left hover:bg-sand-50", String(x.id) === openId && "bg-ocean-50")}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className={cn("truncate text-sm", x.status === "new" ? "font-bold" : "font-medium")}>{x.name}</p>
                          <span className="shrink-0 text-xs text-ink-muted">{formatDateTime(x.created_at)}</span>
                        </div>
                        <p className={cn("truncate text-sm", x.status === "new" ? "font-semibold text-ink" : "text-ink-muted")}>{x.subject || "(sans objet)"}</p>
                        <p className="truncate text-xs text-ink-muted">{x.body}</p>
                      </button>
                    </li>
                  ))}
                </ul>
                <Pagination page={data.page} pageSize={data.page_size} total={data.total} onPage={(p) => setParams({ page: p > 1 ? String(p) : null })} />
              </>
            )}
          </Card>
        </div>

        <div className={cn(!openId && "hidden lg:block")}>
          {!openId ? (
            <Card>
              <Empty>Sélectionnez un message pour le lire.</Empty>
            </Card>
          ) : !m ? (
            <Spinner />
          ) : (
            <Card>
              <div className="border-b border-line px-5 py-4">
                <button onClick={() => setParams({ id: null })} className="mb-2 inline-flex items-center gap-1 text-sm font-semibold text-ocean-700 lg:hidden">
                  <ArrowLeft className="size-4" aria-hidden /> Retour
                </button>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold">{m.subject || "(sans objet)"}</h2>
                    <p className="text-sm text-ink-muted">
                      {m.name} · <a className="text-ocean-700 hover:underline" href={`mailto:${m.email}`}>{m.email}</a>
                      {m.phone && <> · {m.phone}</>}
                    </p>
                    <p className="text-xs text-ink-subtle">Reçu {formatDateTime(m.created_at)}</p>
                  </div>
                  <Badge className={MESSAGE_STATUS[m.status].cls}>{MESSAGE_STATUS[m.status].label}</Badge>
                </div>
              </div>
              <p className="whitespace-pre-line px-5 py-5 text-[15px] leading-7">{m.body}</p>
              <div className="flex flex-wrap gap-2 border-t border-line px-5 py-4">
                <a
                  href={`mailto:${m.email}?subject=${encodeURIComponent(replySubject)}&body=${encodeURIComponent(`Bonjour ${m.name},\n\n${quoted}`)}`}
                  onClick={() => m.status !== "replied" && update({ status: "replied" }, "reply", "Marqué comme répondu")}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-ocean-700 px-4 text-sm font-semibold text-white hover:bg-ocean-800"
                >
                  <Mail className="size-4" aria-hidden /> Répondre par email
                </a>
                {m.phone && (
                  <a href={waLink(m.phone)} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-whatsapp px-4 text-sm font-semibold text-white">
                    <MessageCircle className="size-4" aria-hidden /> WhatsApp
                  </a>
                )}
                {m.status !== "replied" && (
                  <Button onClick={() => update({ status: "replied" }, "replied", "Marqué comme répondu")} loading={busy === "replied"}>
                    <Check className="size-4" aria-hidden /> Marquer répondu
                  </Button>
                )}
                {m.status !== "archived" ? (
                  <Button onClick={() => update({ status: "archived" }, "archive", "Message archivé")} loading={busy === "archive"}>
                    <Archive className="size-4" aria-hidden /> Archiver
                  </Button>
                ) : (
                  <Button onClick={() => update({ status: "read" }, "unarchive", "Message restauré")} loading={busy === "unarchive"}>
                    Restaurer
                  </Button>
                )}
                <Button variant="ghost" onClick={remove} loading={busy === "delete"} className="ml-auto">
                  <Trash2 className="size-4" aria-hidden /> Supprimer
                </Button>
              </div>
              <div className="border-t border-line px-5 py-4">
                <Field label="Note interne">
                  <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
                </Field>
                <Button size="sm" className="mt-2" disabled={note === (m.admin_note ?? "")} loading={busy === "note"} onClick={() => update({ admin_note: note || null }, "note", "Note enregistrée")}>
                  Enregistrer la note
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  );
}
