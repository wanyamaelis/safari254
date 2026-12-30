"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Loader2,
  Plane,
  Radio,
  ShieldCheck,
  Ticket,
} from "lucide-react";

const CABIN_LABELS = {
  economy: "Economy",
  premium_economy: "Premium economy",
  business: "Business",
  first: "First",
};

const inputClass =
  "h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-[#1a1a1a] outline-none transition focus:border-[#006ce4] focus:ring-2 focus:ring-[#006ce4]/20";

function formatMoney(amount, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
}

function formatTime(iso) {
  if (!iso) return "--:--";
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

function formatDay(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
}

function formatDuration(minutes) {
  const value = Number(minutes) || 0;
  return `${Math.floor(value / 60)}h ${String(value % 60).padStart(2, "0")}m`;
}

function formatDateTime(value) {
  if (!value) return "";
  return new Date(value).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getOfferSignature(offer) {
  return (offer?.itinerary?.segments || [])
    .map(
      (segment) =>
        `${segment.carrier}${segment.flight_number}:${segment.origin}-${segment.destination}@${String(segment.departure_time).slice(0, 10)}`,
    )
    .join("|");
}

function buildPassengerRows(search) {
  const rows = [];
  for (let index = 0; index < search.adults; index += 1) {
    rows.push({ type: "ADT", label: `Adult ${index + 1}` });
  }
  for (let index = 0; index < search.children; index += 1) {
    rows.push({ type: "CHD", label: `Child ${index + 1}` });
  }
  for (let index = 0; index < search.infants; index += 1) {
    rows.push({ type: "INF", label: `Infant ${index + 1}` });
  }
  return rows.map((row) => ({ ...row, firstName: "", lastName: "" }));
}

function StatusBadge({ status }) {
  const styles = {
    reserved: "bg-[#fff7e0] text-[#8a5a00] border-[#febb02]",
    issuing: "bg-[#eaf3ff] text-[#004a9f] border-[#006ce4]",
    ticketed: "bg-[#e8f6ec] text-[#006400] border-[#008009]",
    expired: "bg-[#fdecec] text-[#a10000] border-[#c10000]",
    cancelled: "bg-[#f2f2f2] text-[#595959] border-gray-300",
  };
  const labels = {
    reserved: "Reserved",
    issuing: "Issuing ticket",
    ticketed: "Ticketed",
    expired: "Hold expired",
    cancelled: "Cancelled",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${styles[status] || styles.reserved}`}
    >
      {labels[status] || status}
    </span>
  );
}

function OrderSummary({ order, onIssueTicket, issuing, ticketError }) {
  const segments = order.itinerary?.segments || [];
  return (
    <section
      aria-live="polite"
      className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-[#595959]">
            OTAIP reservation
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-[#1a1a1a]">
            {order.pnrLocator}
          </h2>
          <p className="mt-1 text-xs text-[#595959]">
            {order.status === "ticketed"
              ? `E-ticket issued ${formatDateTime(order.issuedAt)}`
              : `Record locator held until ${formatDateTime(order.holdExpiresAt)}`}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="mt-4 space-y-2">
        {segments.map((segment, index) => (
          <div
            key={`${segment.flight_number}-${index}`}
            className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-[#f5f7fa] px-3 py-2 text-sm text-[#1a1a1a]"
          >
            <span className="inline-flex items-center gap-1.5 font-bold">
              <Plane className="h-4 w-4 text-[#006ce4]" />
              {segment.carrier} {segment.flight_number}
            </span>
            <span className="font-semibold">
              {segment.origin} {formatTime(segment.departure_time)} →{" "}
              {segment.destination} {formatTime(segment.arrival_time)}
            </span>
            <span className="text-xs text-[#595959]">
              {formatDay(segment.departure_time)} ·{" "}
              {CABIN_LABELS[segment.cabin_class] || segment.cabin_class} ·{" "}
              {formatDuration(segment.duration_minutes)}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wide text-[#595959]">
            Travellers
          </h3>
          <ul className="mt-2 space-y-1 text-sm text-[#1a1a1a]">
            {order.passengers.map((passenger, index) => (
              <li key={`${passenger.lastName}-${index}`}>
                {passenger.firstName} {passenger.lastName}{" "}
                <span className="text-xs text-[#595959]">
                  ({passenger.type})
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wide text-[#595959]">
            Ticket pricing
          </h3>
          <dl className="mt-2 space-y-1 text-sm">
            {(order.price.perPassenger || []).map((entry) => (
              <div
                key={entry.type}
                className="flex justify-between gap-4 text-[#1a1a1a]"
              >
                <dt>
                  {entry.type} base {formatMoney(entry.baseFare, order.price.currency)}{" "}
                  <span className="text-xs text-[#595959]">
                    + {formatMoney(entry.taxes, order.price.currency)} taxes
                  </span>
                </dt>
                <dd className="font-semibold">
                  {formatMoney(entry.total, order.price.currency)}
                </dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 border-t border-gray-200 pt-1 text-base font-black text-[#1a1a1a]">
              <dt>Total</dt>
              <dd>{formatMoney(order.price.total, order.price.currency)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {order.status === "reserved" && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onIssueTicket}
            disabled={issuing}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#008009] px-5 text-sm font-bold text-white transition hover:bg-[#006907] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {issuing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Ticket className="h-4 w-4" />
            )}
            {issuing ? "Issuing e-ticket…" : "Issue e-ticket"}
          </button>
          <p className="text-xs text-[#595959]">
            Tickets are issued by the OTAIP TicketIssuance agent using the
            held fare above.
          </p>
        </div>
      )}

      {ticketError && (
        <p
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg bg-[#fdecec] px-3 py-2 text-sm font-medium text-[#a10000]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {ticketError}
        </p>
      )}

      {order.status === "ticketed" && order.tickets?.length > 0 && (
        <div className="mt-4 rounded-lg border border-[#008009]/30 bg-[#e8f6ec] p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-[#006400]">
            <CheckCircle2 className="h-4 w-4" />
            E-ticket issued
          </p>
          <ul className="mt-2 space-y-1 text-sm text-[#1a1a1a]">
            {order.tickets.map((ticket) => (
              <li key={ticket.ticket_number} className="font-mono">
                {ticket.ticket_number} · {ticket.passenger_name} ·{" "}
                {ticket.coupons?.length || 0} coupon
                {(ticket.coupons?.length || 0) === 1 ? "" : "s"} ·{" "}
                {formatMoney(ticket.total_amount, ticket.form_of_payment?.currency)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {order.pnrCommands?.length > 0 && (
        <details className="mt-4 rounded-lg border border-gray-200 bg-[#f5f7fa] p-3 text-sm">
          <summary className="cursor-pointer font-semibold text-[#1a1a1a]">
            GDS PNR commands (OTAIP PnrBuilder)
          </summary>
          <pre className="mt-2 overflow-x-auto whitespace-pre-wrap font-mono text-xs text-[#333]">
            {order.pnrCommands
              .map((entry) => `${entry.command}  ${entry.description || ""}`)
              .join("\n")}
          </pre>
        </details>
      )}
    </section>
  );
}

export function LiveFlightOffers({
  offers,
  search,
  isLoggedIn,
  userEmail,
  loginHref,
  sourceStatus = [],
}) {
  const [selectedOfferId, setSelectedOfferId] = useState(null);
  const [passengers, setPassengers] = useState([]);
  const [contact, setContact] = useState({
    email: userEmail || "",
    phone: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [order, setOrder] = useState(null);
  const [issuing, setIssuing] = useState(false);
  const [ticketError, setTicketError] = useState("");

  const selectedOffer =
    offers.find((offer) => offer.offer_id === selectedOfferId) || null;

  function selectOffer(offer) {
    setSelectedOfferId(offer.offer_id);
    setFormError("");
    setTicketError("");
    setPassengers(buildPassengerRows(search));
  }

  function updatePassenger(index, field, value) {
    setPassengers((rows) =>
      rows.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [field]: value } : row,
      ),
    );
  }

  async function submitReservation(event) {
    event.preventDefault();
    if (!selectedOffer) return;

    setSubmitting(true);
    setFormError("");
    try {
      const response = await fetch("/api/flights/live/reserve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          origin: search.origin,
          destination: search.destination,
          departureDate: search.departureDate,
          adults: search.adults,
          children: search.children,
          infants: search.infants,
          cabinClass: search.cabinClass,
          currency: search.currency,
          directOnly: Boolean(search.directOnly),
          offerId: selectedOffer.offer_id,
          source: selectedOffer.source,
          itinerarySignature: getOfferSignature(selectedOffer),
          passengers: passengers.map((passenger) => ({
            firstName: passenger.firstName,
            lastName: passenger.lastName,
            type: passenger.type,
          })),
          contact,
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.success) {
        if (response.status === 401) {
          setFormError("Your session has expired. Please sign in again.");
        } else {
          const fieldMessages = payload.errors
            ? Object.values(payload.errors).join(" ")
            : "";
          setFormError(
            [payload.message || "Unable to reserve this fare", fieldMessages]
              .filter(Boolean)
              .join(" "),
          );
        }
        return;
      }
      setOrder(payload.data);
      setSelectedOfferId(null);
    } catch (error) {
      console.log("[live-flights] reserve failed", error);
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function issueTicket() {
    if (!order) return;
    setIssuing(true);
    setTicketError("");
    try {
      const response = await fetch("/api/flights/live/ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.success) {
        setTicketError(payload.message || "Unable to issue the ticket right now.");
        return;
      }
      setOrder(payload.data);
    } catch (error) {
      console.log("[live-flights] ticket failed", error);
      setTicketError("Network error. Please try again.");
    } finally {
      setIssuing(false);
    }
  }

  return (
    <div className="space-y-5">
      {order && (
        <OrderSummary
          order={order}
          onIssueTicket={issueTicket}
          issuing={issuing}
          ticketError={ticketError}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#595959]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#1a1a1a]">
          <Radio className="h-4 w-4 text-[#006ce4]" />
          {offers.length} live {offers.length === 1 ? "fare" : "fares"} ·{" "}
          {CABIN_LABELS[search.cabinClass] || search.cabinClass}
        </span>
        <span>
          {sourceStatus.length > 0
            ? sourceStatus
                .map(
                  (source) =>
                    `${source.source}: ${source.success ? `${source.offer_count} offers` : `failed (${source.error || "error"})`}`,
                )
                .join(" · ")
            : "OTAIP availability search"}
        </span>
      </div>

      {offers.length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
          <AlertCircle className="h-6 w-6 text-[#8a5a00]" />
          <p className="text-lg font-bold text-[#1a1a1a]">
            No live fares found
          </p>
          <p className="max-w-md text-sm text-[#595959]">
            Try a different date or route. Live inventory currently covers the
            routes in our scheduled network.
          </p>
        </div>
      )}

      <ul className="space-y-4">
        {offers.map((offer) => {
          const segments = offer.itinerary.segments;
          const first = segments[0];
          const last = segments[segments.length - 1];
          const isSelected = offer.offer_id === selectedOfferId;
          const flightNumbers = segments
            .map((segment) => `${segment.carrier} ${segment.flight_number}`)
            .join(" · ");

          return (
            <li
              key={offer.offer_id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#1a1a1a]">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#003580] text-xs font-black text-white">
                      {first.carrier}
                    </span>
                    <span>{flightNumbers}</span>
                    <span className="rounded-full bg-[#f5f7fa] px-2 py-0.5 text-xs font-semibold text-[#595959]">
                      {CABIN_LABELS[first.cabin_class] || first.cabin_class}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#1a1a1a]">
                    <span className="text-lg font-black">
                      {formatTime(first.departure_time)}
                    </span>
                    <span className="font-semibold">{first.origin}</span>
                    <span className="text-[#595959]">
                      → {formatDuration(offer.itinerary.total_duration_minutes)}{" "}
                      {offer.itinerary.connection_count === 0
                        ? "non-stop"
                        : `${offer.itinerary.connection_count} stop${offer.itinerary.connection_count === 1 ? "" : "s"}`}{" "}
                      →
                    </span>
                    <span className="text-lg font-black">
                      {formatTime(last.arrival_time)}
                    </span>
                    <span className="font-semibold">{last.destination}</span>
                  </div>

                  <p className="text-xs text-[#595959]">
                    Departs {formatDay(first.departure_time)}
                    {offer.expires_at
                      ? ` · offer expires ${formatDateTime(offer.expires_at)}`
                      : ""}
                  </p>

                  {segments.length > 1 && (
                    <ul className="space-y-1 text-xs text-[#595959]">
                      {segments.map((segment, index) => (
                        <li key={`${segment.flight_number}-${index}`}>
                          {segment.carrier} {segment.flight_number}:{" "}
                          {segment.origin} {formatTime(segment.departure_time)} →{" "}
                          {segment.destination} {formatTime(segment.arrival_time)}
                          {segment.aircraft ? ` · ${segment.aircraft}` : ""}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-medium text-[#008009]">
                    <span className="flex items-center gap-1">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                      <span>Cabin bag included</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                      <span>Free seat allocation at check-in</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <div className="text-right">
                    <p className="text-2xl font-black tracking-tight text-[#1a1a1a]">
                      {formatMoney(offer.price.total, offer.price.currency)}
                    </p>
                    <p className="text-xs text-[#595959]">
                      Base {formatMoney(offer.price.base_fare, offer.price.currency)}{" "}
                      + taxes {formatMoney(offer.price.taxes, offer.price.currency)}
                    </p>
                  </div>
                  {isLoggedIn ? (
                    <button
                      type="button"
                      onClick={() =>
                        isSelected ? setSelectedOfferId(null) : selectOffer(offer)
                      }
                      className="inline-flex h-10 items-center rounded-lg bg-[#006ce4] px-4 text-sm font-bold text-white transition hover:bg-[#0057b8]"
                    >
                      {isSelected ? "Close" : "Reserve fare"}
                    </button>
                  ) : (
                    <Link
                      href={loginHref}
                      className="inline-flex h-10 items-center rounded-lg bg-[#006ce4] px-4 text-sm font-bold text-white transition hover:bg-[#0057b8]"
                    >
                      Sign in to reserve
                    </Link>
                  )}
                </div>
              </div>

              {isSelected && isLoggedIn && (
                <form
                  onSubmit={submitReservation}
                  className="mt-5 space-y-4 border-t border-gray-200 pt-4"
                >
                  <fieldset className="space-y-3">
                    <legend className="text-sm font-bold text-[#1a1a1a]">
                      Passenger details
                    </legend>
                    {passengers.map((passenger, index) => (
                      <div
                        key={`${passenger.type}-${index}`}
                        className="grid gap-3 sm:grid-cols-[120px_1fr_1fr]"
                      >
                        <span className="flex items-center text-xs font-bold uppercase tracking-wide text-[#595959]">
                          {passenger.label}
                        </span>
                        <div>
                          <label
                            htmlFor={`first-name-${offer.offer_id}-${index}`}
                            className="sr-only"
                          >
                            {passenger.label} first name
                          </label>
                          <input
                            id={`first-name-${offer.offer_id}-${index}`}
                            type="text"
                            required
                            autoComplete="given-name"
                            placeholder="First name"
                            value={passenger.firstName}
                            onChange={(event) =>
                              updatePassenger(index, "firstName", event.target.value)
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`last-name-${offer.offer_id}-${index}`}
                            className="sr-only"
                          >
                            {passenger.label} last name
                          </label>
                          <input
                            id={`last-name-${offer.offer_id}-${index}`}
                            type="text"
                            required
                            autoComplete="family-name"
                            placeholder="Last name"
                            value={passenger.lastName}
                            onChange={(event) =>
                              updatePassenger(index, "lastName", event.target.value)
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>
                    ))}
                  </fieldset>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`contact-email-${offer.offer_id}`}
                        className="mb-1 block text-xs font-bold uppercase tracking-wide text-[#595959]"
                      >
                        Contact email
                      </label>
                      <input
                        id={`contact-email-${offer.offer_id}`}
                        type="email"
                        required
                        value={contact.email}
                        onChange={(event) =>
                          setContact((current) => ({
                            ...current,
                            email: event.target.value,
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`contact-phone-${offer.offer_id}`}
                        className="mb-1 block text-xs font-bold uppercase tracking-wide text-[#595959]"
                      >
                        Contact phone
                      </label>
                      <input
                        id={`contact-phone-${offer.offer_id}`}
                        type="tel"
                        required
                        placeholder="+254 700 000 000"
                        value={contact.phone}
                        onChange={(event) =>
                          setContact((current) => ({
                            ...current,
                            phone: event.target.value,
                          }))
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {formError && (
                    <p
                      role="alert"
                      className="flex items-start gap-2 rounded-lg bg-[#fdecec] px-3 py-2 text-sm font-medium text-[#a10000]"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      {formError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#008009] px-5 text-sm font-bold text-white transition hover:bg-[#006907] disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ShieldCheck className="h-4 w-4" />
                      )}
                      {submitting
                        ? "Reserving fare…"
                        : `Reserve for ${formatMoney(offer.price.total, offer.price.currency)}`}
                    </button>
                    <p className="text-xs text-[#595959]">
                      The fare is re-priced before the PNR is created.
                    </p>
                  </div>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
