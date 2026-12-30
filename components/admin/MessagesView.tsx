"use client";

import { Archive, ArrowLeft, Check, Mail, MessageCircle, Search, Trash2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { fill } from "@/lib/i18n";
import { adminFetch, type Message, type Page } from "./api";
import { useAdminI18n } from "./i18n";
import { Button, buttonClass, Card, Empty, ErrorNote, Field, Input, PageHeader, Pagination, Spinner, StatusBadge, Textarea, Toast } from "./ui";

const TABS = ["all", "new", "replied", "archived"] as const;

function waLink(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "").replace(/^\+/, "").replace(/^00/, "").replace(/^0/, "212");
  return `https://wa.me/${digits}`;
}

export function MessagesView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { t, formatDateTime } = useAdminI18n();
  const [data, setData] = useState<Page<Message> | null>(null);
  const [current, setCurrent] = useState<Message | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState<unknown>(null);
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
    adminFetch<Page<Message>>(`/messages?${qs}`).then(setData, setError);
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
      setError,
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
      setError(e);
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!current || !window.confirm(t.messages.confirmDelete)) return;
    setBusy("delete");
    try {
      await adminFetch(`/messages/${current.id}`, { method: "DELETE" });
      setToast(t.messages.deleted);
      setParams({ id: null });
      load();
    } catch (e) {
      setError(e);
    } finally {
      setBusy(null);
    }
  };

  // Only show the loaded message if it is the one in the URL.
  const m = current && String(current.id) === openId ? current : null;
  const replySubject = m ? fill(t.messages.replySubject, { subject: m.subject || t.messages.defaultSubject }) : "";
  const quoted = m ? `\n\n---\n${fill(t.messages.wrote, { name: m.name, date: formatDateTime(m.created_at) })}\n${m.body}` : "";

  return (
    <>
      <div className={cn(openId && "max-lg:hidden")}>
        <PageHeader title={t.nav.messages} description={t.messages.description} />
      </div>
      {Boolean(error) && <ErrorNote error={error} />}

      <div className="mt-2 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(320px,420px)_1fr]">
        <div className={cn(openId && "hidden lg:block")}>
          <div className="mb-3 flex gap-1 overflow-x-auto rounded-xl border border-line bg-white p-1 scrollbar-none">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setParams({ status: tab === "all" ? null : tab, page: null })}
                className={cn("h-10 shrink-0 sm:h-9 rounded-lg px-3 text-sm font-semibold", status === (tab === "all" ? "" : tab) ? "bg-ocean-700 text-white" : "text-ink-muted hover:bg-sand-100")}
              >
                {t.messages.tabs[tab]}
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
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`${t.common.search}…`} type="search" enterKeyHint="search" className="pl-9" aria-label={t.common.search} />
          </form>
          <Card>
            {!data ? (
              <Spinner />
            ) : data.items.length === 0 ? (
              <Empty>{t.dashboard.noMessages}</Empty>
            ) : (
              <>
                <ul className="divide-y divide-line">
                  {data.items.map((x) => (
                    <li key={x.id}>
                      <button
                        onClick={() => setParams({ id: String(x.id) })}
                        className={cn("block w-full px-4 py-3.5 text-left hover:bg-sand-50", String(x.id) === openId && "bg-ocean-50")}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className={cn("truncate text-sm", x.status === "new" ? "font-bold" : "font-medium")}>{x.name}</p>
                          <span className="shrink-0 text-xs text-ink-muted">{formatDateTime(x.created_at)}</span>
                        </div>
                        <p className={cn("truncate text-sm", x.status === "new" ? "font-semibold text-ink" : "text-ink-muted")}>{x.subject || t.messages.noSubject}</p>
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
              <Empty>{t.messages.pick}</Empty>
            </Card>
          ) : !m ? (
            <Spinner />
          ) : (
            <Card>
              <div className="border-b border-line px-4 py-4 sm:px-5">
                <button onClick={() => setParams({ id: null })} className="-mt-2 inline-flex h-11 items-center gap-1 pr-4 text-sm font-semibold text-ocean-700 lg:hidden">
                  <ArrowLeft className="size-4" aria-hidden /> {t.common.back}
                </button>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="break-words text-lg font-bold leading-tight">{m.subject || t.messages.noSubject}</h2>
                    <p className="mt-1 break-words text-sm text-ink-muted">
                      {m.name} · <a className="text-ocean-700 hover:underline" href={`mailto:${m.email}`}>{m.email}</a>
                      {m.phone && <> · {m.phone}</>}
                    </p>
                    <p className="text-xs text-ink-subtle">{fill(t.messages.received, { date: formatDateTime(m.created_at) })}</p>
                  </div>
                  <StatusBadge kind="message" status={m.status} />
                </div>
              </div>
              <p className="whitespace-pre-line break-words px-4 py-5 text-[15px] leading-7 sm:px-5">{m.body}</p>
              <div className="grid grid-cols-2 gap-2 border-t border-line px-4 py-4 sm:flex sm:flex-wrap sm:px-5">
                <a
                  href={`mailto:${m.email}?subject=${encodeURIComponent(replySubject)}&body=${encodeURIComponent(`${fill(t.messages.replyHello, { name: m.name })}\n\n${quoted}`)}`}
                  onClick={() => m.status !== "replied" && update({ status: "replied" }, "reply", t.messages.markedReplied)}
                  className={cn(buttonClass("primary"), "max-sm:col-span-2")}
                >
                  <Mail className="size-4" aria-hidden /> {t.messages.reply}
                </a>
                {m.phone && (
                  <a href={waLink(m.phone)} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg bg-whatsapp sm:h-10 px-4 text-sm font-semibold text-white">
                    <MessageCircle className="size-4" aria-hidden /> WhatsApp
                  </a>
                )}
                {m.status !== "replied" && (
                  <Button onClick={() => update({ status: "replied" }, "replied", t.messages.markedReplied)} loading={busy === "replied"}>
                    <Check className="size-4" aria-hidden /> {t.messages.markReplied}
                  </Button>
                )}
                {m.status !== "archived" ? (
                  <Button onClick={() => update({ status: "archived" }, "archive", t.messages.archived)} loading={busy === "archive"}>
                    <Archive className="size-4" aria-hidden /> {t.messages.archive}
                  </Button>
                ) : (
                  <Button onClick={() => update({ status: "read" }, "unarchive", t.messages.restored)} loading={busy === "unarchive"}>
                    {t.messages.restore}
                  </Button>
                )}
                <Button variant="ghost" onClick={remove} loading={busy === "delete"} className="sm:ml-auto">
                  <Trash2 className="size-4" aria-hidden /> {t.common.delete}
                </Button>
              </div>
              <div className="border-t border-line px-4 py-4 sm:px-5">
                <Field label={t.common.internalNote}>
                  <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
                </Field>
                <Button size="sm" className="mt-2" disabled={note === (m.admin_note ?? "")} loading={busy === "note"} onClick={() => update({ admin_note: note || null }, "note", t.messages.noteSaved)}>
                  {t.messages.saveNote}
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
