"use client";

import { ArrowRight, CalendarClock, CalendarDays, Clock, Compass, Inbox } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { adminFetch, type Dashboard } from "./api";
import { Badge, BOOKING_STATUS, Card, Empty, ErrorNote, formatDate, formatDateTime, formatTime, MESSAGE_STATUS, PageHeader, Spinner } from "./ui";

function Stat({ label, value, icon, href, tone }: { label: string; value: number; icon: ReactNode; href: string; tone?: "sun" }) {
  return (
    <Link href={href} className="group rounded-xl border border-line bg-white p-4 shadow-xs transition-colors hover:border-ocean-200">
      <div className="flex items-center justify-between">
        <span className={tone === "sun" && value > 0 ? "text-sun-700" : "text-ocean-700"}>{icon}</span>
        <ArrowRight className="size-4 text-ink-subtle transition-transform group-hover:translate-x-0.5" aria-hidden />
      </div>
      <p className={`mt-3 text-3xl font-bold ${tone === "sun" && value > 0 ? "text-sun-700" : "text-ink"}`}>{value}</p>
      <p className="text-sm text-ink-muted">{label}</p>
    </Link>
  );
}

export function DashboardView() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminFetch<Dashboard>("/dashboard").then(setData, (e: Error) => setError(e.message));
  }, []);

  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Spinner />;
  const c = data.counts;

  return (
    <>
      <PageHeader title="Tableau de bord" description={`Aujourd’hui : ${formatDate(data.today)}`} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Réservations à traiter" value={c.bookings_pending} icon={<Clock className="size-5" />} href="/admin/bookings?status=pending" tone="sun" />
        <Stat label="Aujourd’hui" value={c.bookings_today} icon={<CalendarDays className="size-5" />} href={`/admin/bookings?date_from=${data.today}&date_to=${data.today}&sort=service_date`} />
        <Stat label="7 prochains jours" value={c.bookings_next_7_days} icon={<CalendarClock className="size-5" />} href={`/admin/bookings?date_from=${data.today}&sort=service_date`} />
        <Stat label="Nouveaux messages" value={c.messages_new} icon={<Inbox className="size-5" />} href="/admin/messages?status=new" tone="sun" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card title="À venir (7 jours)" action={<Link href="/admin/bookings?sort=service_date" className="text-sm font-semibold text-ocean-700 hover:underline">Tout voir</Link>}>
          {data.upcoming.length === 0 ? (
            <Empty>Aucune sortie prévue cette semaine.</Empty>
          ) : (
            <ul className="divide-y divide-line">
              {data.upcoming.map((b) => (
                <li key={b.id}>
                  <Link href={`/admin/bookings?id=${b.id}`} className="flex items-center gap-4 px-5 py-3 hover:bg-sand-50">
                    <div className="w-24 shrink-0 text-sm">
                      <p className="font-semibold">{formatDate(b.service_date).replace(/ \d{4}$/, "")}</p>
                      <p className="text-ink-muted">{formatTime(b.service_time)}</p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{b.service_title}</p>
                      <p className="truncate text-sm text-ink-muted">
                        {b.customer_name} · {b.adults + b.children} pers.
                      </p>
                    </div>
                    <Badge className={BOOKING_STATUS[b.status].cls}>{BOOKING_STATUS[b.status].label}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Dernières demandes" action={<Link href="/admin/bookings" className="text-sm font-semibold text-ocean-700 hover:underline">Tout voir</Link>}>
          {data.latest_bookings.length === 0 ? (
            <Empty>Aucune réservation pour le moment.</Empty>
          ) : (
            <ul className="divide-y divide-line">
              {data.latest_bookings.map((b) => (
                <li key={b.id}>
                  <Link href={`/admin/bookings?id=${b.id}`} className="flex items-center gap-4 px-5 py-3 hover:bg-sand-50">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">
                        <span className="font-mono text-xs text-ink-muted">{b.reference}</span> {b.service_title}
                      </p>
                      <p className="truncate text-sm text-ink-muted">
                        {b.customer_name} · pour le {formatDate(b.service_date)}
                      </p>
                    </div>
                    <Badge className={BOOKING_STATUS[b.status].cls}>{BOOKING_STATUS[b.status].label}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Messages récents" action={<Link href="/admin/messages" className="text-sm font-semibold text-ocean-700 hover:underline">Tout voir</Link>}>
          {data.latest_messages.length === 0 ? (
            <Empty>Aucun message.</Empty>
          ) : (
            <ul className="divide-y divide-line">
              {data.latest_messages.map((m) => (
                <li key={m.id}>
                  <Link href={`/admin/messages?id=${m.id}`} className="flex items-center gap-4 px-5 py-3 hover:bg-sand-50">
                    <div className="min-w-0 flex-1">
                      <p className={`truncate ${m.status === "new" ? "font-bold" : "font-medium"}`}>{m.subject || m.body.slice(0, 60)}</p>
                      <p className="truncate text-sm text-ink-muted">
                        {m.name} · {formatDateTime(m.created_at)}
                      </p>
                    </div>
                    <Badge className={MESSAGE_STATUS[m.status].cls}>{MESSAGE_STATUS[m.status].label}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Catalogue">
          <div className="flex items-center gap-4 px-5 py-5">
            <Compass className="size-8 text-ocean-700" aria-hidden />
            <div className="flex-1 text-sm">
              <p>
                <strong>{c.experiences_published}</strong> excursions et activités en ligne
              </p>
              <p className="text-ink-muted">{c.experiences_draft} en brouillon · {c.bookings_this_month} demandes ce mois-ci</p>
            </div>
            <Link href="/admin/experiences" className="text-sm font-semibold text-ocean-700 hover:underline">
              Gérer
            </Link>
          </div>
        </Card>
      </div>
    </>
  );
}
