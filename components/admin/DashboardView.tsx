"use client";

import { ArrowRight, CalendarClock, CalendarDays, Clock, Compass, Inbox } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { fill } from "@/lib/i18n";
import { adminFetch, type Dashboard } from "./api";
import { useAdminI18n } from "./i18n";
import { Card, Empty, ErrorNote, formatTime, PageHeader, Spinner, StatusBadge } from "./ui";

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
  const { t, formatDate, formatDateTime } = useAdminI18n();
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    adminFetch<Dashboard>("/dashboard").then(setData, setError);
  }, []);

  if (error) return <ErrorNote error={error} />;
  if (!data) return <Spinner />;
  const c = data.counts;

  return (
    <>
      <PageHeader title={t.nav.dashboard} description={fill(t.dashboard.today, { date: formatDate(data.today) })} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label={t.dashboard.toHandle} value={c.bookings_pending} icon={<Clock className="size-5" />} href="/admin/bookings?status=pending" tone="sun" />
        <Stat label={t.dashboard.tripsToday} value={c.bookings_today} icon={<CalendarDays className="size-5" />} href={`/admin/bookings?date_from=${data.today}&date_to=${data.today}&sort=service_date`} />
        <Stat label={t.dashboard.next7} value={c.bookings_next_7_days} icon={<CalendarClock className="size-5" />} href={`/admin/bookings?date_from=${data.today}&sort=service_date`} />
        <Stat label={t.dashboard.newMessages} value={c.messages_new} icon={<Inbox className="size-5" />} href="/admin/messages?status=new" tone="sun" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:mt-6 sm:gap-6 xl:grid-cols-2">
        <Card title={t.dashboard.upcoming} action={<Link href="/admin/bookings?sort=service_date" className="-my-2 shrink-0 py-2 text-sm font-semibold text-ocean-700 hover:underline">{t.common.seeAll}</Link>}>
          {data.upcoming.length === 0 ? (
            <Empty>{t.dashboard.noUpcoming}</Empty>
          ) : (
            <ul className="divide-y divide-line">
              {data.upcoming.map((b) => (
                <li key={b.id}>
                  <Link href={`/admin/bookings?id=${b.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-sand-50 sm:gap-4 sm:px-5">
                    <div className="w-20 shrink-0 text-sm sm:w-24">
                      <p className="font-semibold">{formatDate(b.service_date).replace(/ \d{4}$/, "")}</p>
                      <p className="text-ink-muted">{formatTime(b.service_time)}</p>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 font-medium sm:line-clamp-1">{b.service_title}</p>
                      <p className="truncate text-sm text-ink-muted">
                        {b.customer_name} · {fill(t.common.people, { n: b.adults + b.children })}
                      </p>
                    </div>
                    <StatusBadge kind="booking" status={b.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title={t.dashboard.latest} action={<Link href="/admin/bookings" className="-my-2 shrink-0 py-2 text-sm font-semibold text-ocean-700 hover:underline">{t.common.seeAll}</Link>}>
          {data.latest_bookings.length === 0 ? (
            <Empty>{t.dashboard.noBookings}</Empty>
          ) : (
            <ul className="divide-y divide-line">
              {data.latest_bookings.map((b) => (
                <li key={b.id}>
                  <Link href={`/admin/bookings?id=${b.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-sand-50 sm:gap-4 sm:px-5">
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 font-medium sm:line-clamp-1">
                        <span className="font-mono text-xs text-ink-muted max-sm:hidden">{b.reference}</span> {b.service_title}
                      </p>
                      <p className="truncate text-sm text-ink-muted">
                        {b.customer_name} · {fill(t.dashboard.forDate, { date: formatDate(b.service_date) })}
                      </p>
                    </div>
                    <StatusBadge kind="booking" status={b.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title={t.dashboard.recentMessages} action={<Link href="/admin/messages" className="-my-2 shrink-0 py-2 text-sm font-semibold text-ocean-700 hover:underline">{t.common.seeAll}</Link>}>
          {data.latest_messages.length === 0 ? (
            <Empty>{t.dashboard.noMessages}</Empty>
          ) : (
            <ul className="divide-y divide-line">
              {data.latest_messages.map((m) => (
                <li key={m.id}>
                  <Link href={`/admin/messages?id=${m.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-sand-50 sm:gap-4 sm:px-5">
                    <div className="min-w-0 flex-1">
                      <p className={`truncate ${m.status === "new" ? "font-bold" : "font-medium"}`}>{m.subject || m.body.slice(0, 60)}</p>
                      <p className="truncate text-sm text-ink-muted">
                        {m.name} · {formatDateTime(m.created_at)}
                      </p>
                    </div>
                    <StatusBadge kind="message" status={m.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title={t.dashboard.catalogue}>
          <div className="flex items-center gap-4 px-4 py-5 sm:px-5">
            <Compass className="size-8 text-ocean-700" aria-hidden />
            <div className="flex-1 text-sm">
              <p>
                <strong>{c.experiences_published}</strong> {t.dashboard.online}
              </p>
              <p className="text-ink-muted">{fill(t.dashboard.drafts, { drafts: c.experiences_draft, month: c.bookings_this_month })}</p>
            </div>
            <Link href="/admin/experiences" className="-my-3 -mr-2 inline-flex min-h-11 items-center px-2 text-sm font-semibold text-ocean-700 hover:underline">
              {t.dashboard.manage}
            </Link>
          </div>
        </Card>
      </div>
    </>
  );
}
