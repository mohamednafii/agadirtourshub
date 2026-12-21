"use client";

import { AlertCircle, CalendarDays, Clock3, MapPin, MessageCircle, Navigation, Search, Users, X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { Price } from "@/components/ui/Price";
import { useCatalog } from "@/components/catalog/CatalogProvider";
import { getDestination } from "@/data/destinations";
import { getLocation } from "@/data/locations";
import { findIndicativeTransfer, getExperience, type Catalog } from "@/lib/catalog";
import { track } from "@/lib/analytics";
import { formatLongDate } from "@/lib/date";
import { whatsappUrl } from "@/lib/whatsapp";
import type { BookingSearchRequest, BookingSearchResult, PartyComposition } from "@/types/booking";
import { BookingRequestForm, type BookingRequestDraft } from "./BookingRequestForm";
import { summariseParty } from "./fields/PassengerSelector";

function queryLabel(catalog: Catalog, query: string): string {
  const [type, id] = query.split(":");
  if (type === "exp") return getExperience(catalog, id)?.title ?? id;
  if (type === "dst") return getDestination(id)?.name ?? id;
  return query;
}

function partyOf(req: BookingSearchRequest): PartyComposition {
  return req.service === "transfer" ? req.passengers : req.service === "excursion" ? req.travelers : req.participants;
}

function summaryRows(catalog: Catalog, req: BookingSearchRequest): { icon: typeof MapPin; label: string; value: string }[] {
  const party = partyOf(req);
  if (req.service === "transfer") {
    const rows = [
      { icon: Navigation, label: "From", value: getLocation(req.pickupLocationId)?.name ?? req.pickupLocationId },
      { icon: MapPin, label: "To", value: getLocation(req.dropoffLocationId)?.name ?? req.dropoffLocationId },
      { icon: CalendarDays, label: "Pickup", value: `${formatLongDate(req.pickupDate)} at ${req.pickupTime}` },
    ];
    if (req.tripType === "round_trip" && req.returnDate)
      rows.push({ icon: Clock3, label: "Return", value: `${formatLongDate(req.returnDate)} at ${req.returnTime}` });
    rows.push({ icon: Users, label: "Passengers", value: summariseParty(party, { one: "passenger", other: "passengers" }) });
    return rows;
  }
  return [
    { icon: MapPin, label: req.service === "excursion" ? "Excursion" : "Activity", value: queryLabel(catalog, req.query) },
    { icon: CalendarDays, label: "Date", value: formatLongDate(req.date) },
    { icon: Users, label: req.service === "excursion" ? "Travellers" : "Participants", value: summariseParty(party, { one: "person", other: "people" }) },
  ];
}

/** The booking request the dialog's form sends, from the search the visitor made. */
function draftOf(catalog: Catalog, req: BookingSearchRequest): BookingRequestDraft {
  const party = partyOf(req);
  if (req.service === "transfer") {
    return {
      service_type: "transfer",
      service_date: req.pickupDate,
      service_time: req.pickupTime,
      adults: party.adults,
      children: party.children,
      from_location_code: req.pickupLocationId,
      to_location_code: req.dropoffLocationId,
      pickup_location: getLocation(req.pickupLocationId)?.name ?? req.pickupLocationId,
      dropoff_location: getLocation(req.dropoffLocationId)?.name ?? req.dropoffLocationId,
      trip_type: req.tripType,
      ...(req.tripType === "round_trip" && req.returnDate ? { return_date: req.returnDate, return_time: req.returnTime } : {}),
    };
  }
  const [type, id] = req.query.split(":");
  const label = queryLabel(catalog, req.query);
  return {
    service_type: req.service,
    ...(type === "exp" ? { experience_code: id } : {}),
    service_label: type === "dst" ? `${req.service === "excursion" ? "Excursion" : "Activity"} — ${label}` : label,
    service_date: req.date,
    adults: party.adults,
    children: party.children,
  };
}

function supportMessage(catalog: Catalog, req: BookingSearchRequest): string {
  const lines = summaryRows(catalog, req).map((r) => `${r.label}: ${r.value}`);
  const service = req.service === "transfer" ? (req.tripType === "round_trip" ? "a round-trip transfer" : "a transfer") : req.service === "excursion" ? "an excursion" : "an activity";
  return [`Hello AgadirToursHub, I'd like availability and a price for ${service}.`, "", ...lines].join("\n");
}

export function SearchResultDialog({ result, onClose }: { result: BookingSearchResult | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const catalog = useCatalog();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (result && !d.open) d.showModal();
    if (!result && d.open) d.close();
  }, [result]);

  const req = result?.request;
  const indicative =
    req?.service === "transfer" ? findIndicativeTransfer(catalog, req.pickupLocationId, req.dropoffLocationId) : undefined;
  const experience = req && req.service !== "transfer" && req.query.startsWith("exp:") ? getExperience(catalog, req.query.slice(4)) : undefined;
  const wa = req ? whatsappUrl(supportMessage(catalog, req)) : null;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close();
      }}
      aria-labelledby="search-result-title"
      className="m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-xl bg-white p-0 text-ink shadow-pop backdrop:bg-ocean-950/55 open:animate-sheet-in sm:m-auto sm:max-w-lg sm:rounded-xl sm:open:animate-pop-in"
    >
      {result && req && (
        <div className="p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-full bg-ocean-50 text-ocean-700">
                {result.status === "error" ? <AlertCircle className="size-5" aria-hidden /> : <Search className="size-5" aria-hidden />}
              </span>
              <h2 id="search-result-title" className="text-xl font-bold leading-tight">
                {result.status === "ok"
                  ? `${result.offers.length} ${result.offers.length === 1 ? "option" : "options"} found`
                  : result.status === "error"
                    ? "Something went wrong"
                    : "Your trip details"}
              </h2>
            </div>
            <form method="dialog">
              <button className="-mr-2 -mt-1 inline-flex size-11 items-center justify-center rounded-full hover:bg-sand-100" aria-label="Close">
                <X className="size-5" aria-hidden />
              </button>
            </form>
          </div>

          <dl className="mt-5 divide-y divide-line rounded-lg border border-line bg-sand-50">
            {summaryRows(catalog, req).map((row) => (
              <div key={row.label} className="flex items-start gap-3 px-4 py-3">
                <row.icon className="mt-0.5 size-4 shrink-0 text-ocean-700" aria-hidden />
                <dt className="w-24 shrink-0 text-sm text-ink-muted">{row.label}</dt>
                <dd className="min-w-0 text-sm font-semibold text-ink">{row.value}</dd>
              </div>
            ))}
          </dl>

          {result.status === "ok" && (
            <ul className="mt-5 space-y-2">
              {result.offers.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-4 rounded-lg border border-line p-4">
                  <div className="min-w-0">
                    <p className="font-semibold">{o.title}</p>
                    {o.subtitle && <p className="text-sm text-ink-muted">{o.subtitle}</p>}
                  </div>
                  <Price pricing={o.pricing} size="sm" stacked />
                </li>
              ))}
            </ul>
          )}

          {result.status === "error" && <p className="mt-5 text-[15px] leading-6 text-danger">{result.message}</p>}

          {result.status === "unavailable" && (
            <>
              {(indicative || experience?.pricing) && (
                <div className="mt-4 flex items-center justify-between gap-4 rounded-lg border border-sun-100 bg-sun-50 px-4 py-3">
                  <p className="text-sm text-ink">{indicative ? "Popular route, indicative price" : "Starting price"}</p>
                  <Price pricing={(indicative?.pricing ?? experience?.pricing)!} size="sm" />
                </div>
              )}
              <p className="mt-5 text-[15px] leading-6 text-ink-muted">
                Send your request below: our team confirms availability and the final price for exactly this trip before
                anything is booked.
              </p>
              {/* key: a new search starts a fresh form */}
              <BookingRequestForm key={JSON.stringify(req)} draft={draftOf(catalog, req)} />
            </>
          )}

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <form method="dialog" className="contents">
              <button className="h-12 rounded-md border border-line-strong px-5 text-[15px] font-semibold text-ocean-900 hover:bg-sand-100">
                Edit search
              </button>
            </form>
            {result.status !== "ok" && wa && (
              <DialogLink
                href={wa}
                onClick={() => track({ name: "contact_support", params: { channel: "whatsapp", context: `search_${req.service}` } })}
              >
                <MessageCircle className="size-5" aria-hidden />
                Ask on WhatsApp instead
              </DialogLink>
            )}
          </div>

          {process.env.NODE_ENV === "development" && (
            <details className="mt-6 rounded-md bg-ocean-950 p-3 text-xs text-ocean-100">
              <summary className="cursor-pointer font-mono">Dev · search request payload</summary>
              <pre className="mt-2 overflow-x-auto font-mono">{JSON.stringify(req, null, 2)}</pre>
            </details>
          )}
        </div>
      )}
    </dialog>
  );
}

function DialogLink({ href, onClick, children }: { href: string; onClick: () => void; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-line-strong px-5 text-[15px] font-semibold text-ocean-900 hover:bg-sand-100"
    >
      {children}
    </a>
  );
}
