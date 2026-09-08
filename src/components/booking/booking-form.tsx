"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  parse,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import type { ShopInfo } from "@/lib/shop/settings";
import { formatMoney } from "@/lib/pricing/estimate";
import { Button, Input } from "@/components/ui";

const VEHICLE_KEY = "cav.selectedVehicleSlug";
const SELECTION_KEY = "cav.selectedProductIds";
const NOTES_KEY = "cav.configurationNotes";
const EMPTY_PRODUCT_IDS: string[] = [];

let cachedProductIdsRaw: string | null | undefined;
let cachedProductIds: string[] = EMPTY_PRODUCT_IDS;

type MonthDay = {
  date: string;
  availableCount: number;
  blocked: boolean;
};

type DaySlot = {
  startTime: string;
  endTime: string;
  available: boolean;
  remaining: number;
  reason?: string;
};

type CatalogProduct = {
  id: string;
  name: string;
  price: number;
  categoryName: string;
};

function subscribeStorage(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}

function readVehicleSlug() {
  return window.sessionStorage.getItem(VEHICLE_KEY);
}

function readProductIds(): string[] {
  try {
    const raw = window.sessionStorage.getItem(SELECTION_KEY);
    if (raw === cachedProductIdsRaw) {
      return cachedProductIds;
    }

    cachedProductIdsRaw = raw;
    if (!raw) {
      cachedProductIds = EMPTY_PRODUCT_IDS;
      return cachedProductIds;
    }

    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      cachedProductIds = EMPTY_PRODUCT_IDS;
      return cachedProductIds;
    }

    const next = parsed.filter((item): item is string => typeof item === "string");
    cachedProductIds =
      next.length === 0
        ? EMPTY_PRODUCT_IDS
        : cachedProductIds.length === next.length &&
            cachedProductIds.every((id, index) => id === next[index])
          ? cachedProductIds
          : next;
    return cachedProductIds;
  } catch {
    cachedProductIdsRaw = undefined;
    cachedProductIds = EMPTY_PRODUCT_IDS;
    return cachedProductIds;
  }
}

function readNotes() {
  return window.sessionStorage.getItem(NOTES_KEY) ?? "";
}

function formatSlotLabel(startTime: string, endTime: string) {
  const start = parse(startTime, "HH:mm", new Date());
  const end = parse(endTime, "HH:mm", new Date());
  return `${format(start, "h:mm a")} â€“ ${format(end, "h:mm a")}`;
}

export function BookingForm({ shop }: { shop: ShopInfo }) {
  const router = useRouter();
  const vehicleSlug = useSyncExternalStore(
    subscribeStorage,
    readVehicleSlug,
    () => null,
  );
  const productIds = useSyncExternalStore(
    subscribeStorage,
    readProductIds,
    () => EMPTY_PRODUCT_IDS,
  );
  const persistedNotes = useSyncExternalStore(
    subscribeStorage,
    readNotes,
    () => "",
  );

  const productIdsKey = productIds.join("|");

  const [monthCursor, setMonthCursor] = useState(() => startOfMonth(new Date()));
  const [monthState, setMonthState] = useState<{
    monthKey: string;
    days: MonthDay[];
    error: string | null;
  } | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [slotState, setSlotState] = useState<{
    date: string;
    version: number;
    slots: DaySlot[];
    error: string | null;
  } | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [slotVersion, setSlotVersion] = useState(0);
  const [catalogState, setCatalogState] = useState<{
    vehicleSlug: string;
    productIdsKey: string;
    vehicleName: string;
    products: CatalogProduct[];
  } | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [draftNotes, setDraftNotes] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const notes = draftNotes !== undefined ? draftNotes : persistedNotes;
  const monthKey = format(monthCursor, "yyyy-MM");

  const monthDays = useMemo(
    () => (monthState?.monthKey === monthKey ? monthState.days : []),
    [monthKey, monthState],
  );
  const loadingMonth = !monthState || monthState.monthKey !== monthKey;

  const slots =
    selectedDate &&
    slotState &&
    slotState.date === selectedDate &&
    slotState.version === slotVersion
      ? slotState.slots
      : [];
  const loadingSlots = Boolean(
    selectedDate &&
      (!slotState ||
        slotState.date !== selectedDate ||
        slotState.version !== slotVersion),
  );

  const products =
    vehicleSlug &&
    catalogState &&
    catalogState.vehicleSlug === vehicleSlug &&
    catalogState.productIdsKey === productIdsKey
      ? catalogState.products
      : [];
  const vehicleName =
    vehicleSlug &&
    catalogState &&
    catalogState.vehicleSlug === vehicleSlug
      ? catalogState.vehicleName
      : null;

  const availabilityError =
    (monthState?.monthKey === monthKey ? monthState.error : null) ??
    (selectedDate &&
    slotState?.date === selectedDate &&
    slotState.version === slotVersion
      ? slotState.error
      : null);

  useEffect(() => {
    if (!vehicleSlug) return;

    const ids = productIdsKey ? productIdsKey.split("|") : [];
    const controller = new AbortController();
    void Promise.all([
      fetch("/api/vehicles", { signal: controller.signal }).then((res) =>
        res.json(),
      ),
      fetch(`/api/products?vehicle=${encodeURIComponent(vehicleSlug)}`, {
        signal: controller.signal,
      }).then((res) => res.json()),
    ])
      .then(([vehiclesPayload, productsPayload]) => {
        if (controller.signal.aborted) return;
        const vehicles = (vehiclesPayload.vehicles ?? []) as Array<{
          slug: string;
          name: string;
        }>;
        const all = (productsPayload.products ?? []) as CatalogProduct[];
        setCatalogState({
          vehicleSlug,
          productIdsKey,
          vehicleName:
            vehicles.find((item) => item.slug === vehicleSlug)?.name ??
            vehicleSlug,
          products: all.filter((product) => ids.includes(product.id)),
        });
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setCatalogState({
          vehicleSlug,
          productIdsKey,
          vehicleName: vehicleSlug,
          products: [],
        });
      });

    return () => controller.abort();
  }, [vehicleSlug, productIdsKey]);

  useEffect(() => {
    const controller = new AbortController();
    void fetch(`/api/appointments/availability?month=${monthKey}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Could not load calendar availability.");
        }
        const data = (await response.json()) as { days: MonthDay[] };
        if (controller.signal.aborted) return;
        setMonthState({
          monthKey,
          days: data.days ?? [],
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setMonthState({
          monthKey,
          days: [],
          error:
            err instanceof Error ? err.message : "Could not load availability.",
        });
      });
    return () => controller.abort();
  }, [monthKey]);

  useEffect(() => {
    if (!selectedDate) return;

    const controller = new AbortController();
    const requestVersion = slotVersion;
    void fetch(
      `/api/appointments/availability?date=${encodeURIComponent(selectedDate)}`,
      { signal: controller.signal },
    )
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load time slots.");
        const data = (await response.json()) as {
          day: { slots: DaySlot[] };
        };
        if (controller.signal.aborted) return;
        setSlotState({
          date: selectedDate,
          version: requestVersion,
          slots: data.day?.slots ?? [],
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setSlotState({
          date: selectedDate,
          version: requestVersion,
          slots: [],
          error: err instanceof Error ? err.message : "Could not load slots.",
        });
      });

    return () => controller.abort();
  }, [selectedDate, slotVersion]);

  const calendarCells = useMemo(() => {
    const start = startOfWeek(startOfMonth(monthCursor), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(monthCursor), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [monthCursor]);

  const availabilityByDate = useMemo(() => {
    return new Map(monthDays.map((day) => [day.date, day]));
  }, [monthDays]);

  const estimatedTotal = products.reduce(
    (sum, product) => sum + product.price,
    0,
  );
  const selectedSlotMeta = slots.find((slot) => slot.startTime === selectedSlot);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitError(null);
    setFieldErrors({});

    if (!vehicleSlug) {
      setSubmitError("Select a vehicle in the customizer before booking.");
      return;
    }
    if (!selectedDate || !selectedSlot) {
      setSubmitError("Choose an available date and time slot.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone,
          email,
          date: selectedDate,
          startTime: selectedSlot,
          vehicleSlug,
          productIds: productIdsKey ? productIdsKey.split("|") : [],
          notes,
        }),
      });
      const payload = (await response.json()) as {
        appointment?: { bookingCode: string };
        error?: string;
        issues?: Array<{ path: string; message: string }>;
      };

      if (!response.ok) {
        if (payload.issues?.length) {
          const next: Record<string, string> = {};
          for (const issue of payload.issues) {
            next[issue.path || "form"] = issue.message;
          }
          setFieldErrors(next);
        }
        if (response.status === 409) {
          setSelectedSlot(null);
          setSlotVersion((value) => value + 1);
        }
        throw new Error(payload.error ?? "Booking failed.");
      }

      const code = payload.appointment?.bookingCode;
      if (!code) {
        throw new Error(
          "Booking succeeded but no confirmation code was returned.",
        );
      }
      router.push(`/booking/success?code=${encodeURIComponent(code)}`);
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : "Booking failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
      <div className="space-y-8">
        <div>
          <p className="text-sm font-medium text-[var(--color-accent)]">
            Step 4 of 4
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Choose a Date & Time
          </h1>
          <p className="mt-3 max-w-2xl text-[var(--color-ink-muted)]">
            Installation appointments are available within our shop window
            (default 9:00 AM â€“ 8:00 PM). Past and full slots stay disabled.
          </p>
        </div>

        {!vehicleSlug ? (
          <div className="rounded-2xl border border-dashed border-[var(--color-border)] bg-white/[0.04] px-4 py-6 text-sm text-[var(--color-ink-muted)]">
            No vehicle selected yet.{" "}
            <Link
              href="/customizer"
              className="text-[var(--color-accent)] hover:underline"
            >
              Start in the customizer
            </Link>{" "}
            first, or continue here after picking a car type.
          </div>
        ) : null}

        <section className="rounded-2xl border border-[var(--color-border)] bg-white/[0.04] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              {format(monthCursor, "MMMM yyyy")}
            </h2>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  setMonthCursor((current) => addMonths(current, -1))
                }
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  setMonthCursor((current) => addMonths(current, 1))
                }
              >
                Next
              </Button>
            </div>
          </div>

          {loadingMonth ? (
            <p className="mt-4 text-sm text-[var(--color-ink-muted)]">
              Loading calendarâ€¦
            </p>
          ) : null}

          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs font-medium text-[var(--color-ink-muted)]">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((label) => (
              <div key={label} className="py-2">
                {label}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((day) => {
              const dateKey = format(day, "yyyy-MM-dd");
              const meta = availabilityByDate.get(dateKey);
              const inMonth = isSameMonth(day, monthCursor);
              const available = (meta?.availableCount ?? 0) > 0;
              const disabled = !inMonth || !available;
              const selected = selectedDate === dateKey;
              return (
                <button
                  key={dateKey}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    setSelectedDate(dateKey);
                    setSelectedSlot(null);
                  }}
                  className={`min-h-12 rounded-md border px-1 py-2 text-sm transition ${
                    selected
                      ? "border-[var(--color-accent)] bg-[var(--color-accent)] text-white"
                      : disabled
                        ? "border-transparent text-[var(--color-ink-muted)]/40"
                        : "border-[var(--color-border)] bg-white/5 hover:border-[var(--color-accent)]"
                  }`}
                >
                  <span className="block font-medium">{format(day, "d")}</span>
                  {inMonth && available ? (
                    <span
                      className={`mt-0.5 block text-[10px] ${
                        selected
                          ? "text-white/80"
                          : "text-[var(--color-ink-muted)]"
                      }`}
                    >
                      {meta?.availableCount} open
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--color-border)] bg-white/[0.04] p-4 sm:p-5">
          <h2 className="text-lg font-semibold">Available times</h2>
          {!selectedDate ? (
            <p className="mt-3 text-sm text-[var(--color-ink-muted)]">
              Select a date to see open slots.
            </p>
          ) : loadingSlots ? (
            <p className="mt-3 text-sm text-[var(--color-ink-muted)]">
              Loading slotsâ€¦
            </p>
          ) : (
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {slots.map((slot) => {
                const selected = selectedSlot === slot.startTime;
                return (
                  <button
                    key={slot.startTime}
                    type="button"
                    disabled={!slot.available}
                    onClick={() => setSelectedSlot(slot.startTime)}
                    className={`rounded-md border px-3 py-3 text-left text-sm transition ${
                      selected
                        ? "border-[var(--color-accent)] bg-[var(--color-accent)]/10 ring-2 ring-[var(--color-accent)]"
                        : slot.available
                          ? "border-[var(--color-border)] hover:border-[var(--color-accent)]"
                          : "cursor-not-allowed border-transparent bg-[var(--color-surface-muted)] text-[var(--color-ink-muted)] opacity-60"
                    }`}
                  >
                    <span className="font-medium">
                      {formatSlotLabel(slot.startTime, slot.endTime)}
                    </span>
                    <span className="mt-1 block text-xs text-[var(--color-ink-muted)]">
                      {slot.available
                        ? `${slot.remaining} spot${slot.remaining === 1 ? "" : "s"} left`
                        : slot.reason === "past"
                          ? "Past"
                          : slot.reason === "full"
                            ? "Full"
                            : "Unavailable"}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        <form
          onSubmit={(event) => void handleSubmit(event)}
          className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-white/[0.04] p-4 sm:p-5"
        >
          <h2 className="text-lg font-semibold">Your contact details</h2>
          <Input
            label="Full name"
            name="customerName"
            value={customerName}
            onChange={(event) => setCustomerName(event.target.value)}
            error={fieldErrors.customerName}
            required
            autoComplete="name"
          />
          <Input
            label="Phone"
            name="phone"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            error={fieldErrors.phone}
            required
            autoComplete="tel"
          />
          <Input
            label="Email"
            name="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={fieldErrors.email}
            required
            autoComplete="email"
          />
          <label className="flex w-full flex-col gap-1.5 text-sm">
            <span className="font-medium text-white">
              Notes (optional)
            </span>
            <textarea
              name="notes"
              value={notes}
              onChange={(event) => setDraftNotes(event.target.value)}
              rows={3}
              className="rounded-md border border-white/15 bg-[#0c1220] px-3 py-2.5 outline-none ring-[var(--color-accent)] transition focus:ring-2"
            />
          </label>

          {availabilityError || submitError ? (
            <p className="text-sm text-red-600">
              {submitError ?? availabilityError}
            </p>
          ) : null}

          <Button
            type="submit"
            disabled={
              submitting || !vehicleSlug || !selectedDate || !selectedSlot
            }
          >
            {submitting ? "Confirmingâ€¦" : "Confirm appointment"}
          </Button>
        </form>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
        <div className="rounded-2xl border border-[var(--color-border)] bg-white/[0.04] p-5">
          <h2 className="text-lg font-semibold">Booking summary</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-[var(--color-ink-muted)]">Vehicle</dt>
              <dd className="mt-1 font-medium">
                {vehicleName ?? "Not selected"}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-ink-muted)]">Accessories</dt>
              <dd className="mt-1">
                {products.length === 0 ? (
                  <span className="font-medium">None selected</span>
                ) : (
                  <ul className="space-y-1">
                    {products.map((product) => (
                      <li key={product.id} className="font-medium">
                        {product.name}
                      </li>
                    ))}
                  </ul>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-ink-muted)]">Date & time</dt>
              <dd className="mt-1 font-medium">
                {selectedDate && selectedSlotMeta
                  ? `${selectedDate} Â· ${formatSlotLabel(selectedSlotMeta.startTime, selectedSlotMeta.endTime)}`
                  : "Not selected"}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-ink-muted)]">Estimated total</dt>
              <dd className="mt-1 text-lg font-semibold">
                {products.length > 0 ? formatMoney(estimatedTotal) : "â€”"}
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-[var(--color-ink-muted)]">
            {shop.shopName} Â· {shop.phone}
            <br />
            After you confirm, we email you and the shop automatically.
          </p>
          <Link
            href="/customizer"
            className="mt-4 inline-flex text-sm text-[var(--color-accent)] hover:underline"
          >
            Edit setup in customizer
          </Link>
        </div>
      </aside>
    </div>
  );
}

