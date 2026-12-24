"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useIsPresent,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useReducedMotionSafe } from "@/components/fx";
import {
  ArrowUpRight,
  Building2,
  Check,
  ChevronDown,
  Copy,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { setScrollLocked } from "@/components/SmoothScroll";
import { EASE_EXPO, EASE_IN_OUT, StonButton } from "@/components/fx";
import { VENDORS } from "@/data/site";
import type { MarbleListing } from "@/data/marbles";

interface VendorUnlockModalProps {
  listing: MarbleListing | null;
  isUnlocked: boolean;
  onUnlock: (listingId: string) => void;
  onClose: () => void;
}

const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-gold";

const STATUS_STEPS = [
  "Enquiry received",
  "STON expert connected",
  "Vendor details shared",
  "Visit or inspection arranged",
];

const HUB_CITIES = VENDORS.hubs.map((h) => h.city);

export function VendorUnlockModal({
  listing,
  isUnlocked,
  onUnlock,
  onClose,
}: VendorUnlockModalProps) {
  return (
    <AnimatePresence>
      {listing && (
        <ListingDialog
          key={listing.id}
          listing={listing}
          isUnlocked={isUnlocked}
          onUnlock={onUnlock}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
}

interface ListingDialogProps {
  listing: MarbleListing;
  isUnlocked: boolean;
  onUnlock: (listingId: string) => void;
  onClose: () => void;
}

function ListingDialog({ listing, isUnlocked, onUnlock, onClose }: ListingDialogProps) {
  const reduce = useReducedMotionSafe();
  const isPresent = useIsPresent();
  const panelRef = useRef<HTMLDivElement>(null);
  const [submitted, setSubmitted] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState(
    () => HUB_CITIES.find((c) => listing.vendor.city.includes(c)) ?? ""
  );

  // Mouse parallax for the stone image.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 120, damping: 20, mass: 0.5 });
  const sy = useSpring(my, { stiffness: 120, damping: 20, mass: 0.5 });
  const imgX = useTransform(sx, [-0.5, 0.5], [22, -22]);
  const imgY = useTransform(sy, [-0.5, 0.5], [16, -16]);
  const badgeX = useTransform(sx, [-0.5, 0.5], [-10, 10]);
  const badgeY = useTransform(sy, [-0.5, 0.5], [-8, 8]);

  // Keep the latest onClose without re-running the lock effect (parent passes
  // an inline arrow, so its identity changes every render).
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Lock scroll + Escape while present; release as soon as the exit begins.
  useEffect(() => {
    if (!isPresent) return;
    setScrollLocked(true);
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(
      () => panelRef.current?.focus({ preventScroll: true }),
      60
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
      if (e.key === "Tab") trapTab(e, panelRef.current);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
      setScrollLocked(false);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [isPresent]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const copyText = (value: string, label: string) => {
    navigator.clipboard?.writeText(value).then(
      () => toast.success(`${label} copied`),
      () => toast.error(`Couldn't copy ${label.toLowerCase()}`)
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onUnlock(listing.id);
    setSubmitted(true);
    toast.success("Lot reserved for 48 hours", {
      description: `${listing.name} is held for you${city ? ` — viewing in ${city}` : ""}.`,
    });
  };

  const reserved = submitted || isUnlocked;
  const closeOnBackdrop = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <motion.div
      className="fixed inset-0 z-[70]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lot-modal-title"
      initial={{ opacity: 1 }}
      exit={{ opacity: 1 }}
    >
      {/* Backdrop */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-ink/75"
        initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
        animate={{ opacity: 1, backdropFilter: "blur(14px)" }}
        exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
        transition={{ duration: 0.6, ease: EASE_IN_OUT }}
      />

      {/* Scroll container */}
      <div
        data-lenis-prevent
        onClick={closeOnBackdrop}
        className="absolute inset-0 overflow-y-auto overscroll-contain"
      >
        <div
          onClick={closeOnBackdrop}
          className="flex min-h-full items-center justify-center p-3 sm:p-6 lg:p-10"
          style={{ perspective: 1600 }}
        >
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => {
              mx.set(0);
              my.set(0);
            }}
            className="relative grid w-full max-w-[1120px] overflow-hidden rounded-2xl bg-paper text-ink shadow-[0_80px_160px_-40px_rgba(0,0,0,0.85)] outline-none ring-1 ring-cream/10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]"
            style={{ transformOrigin: "50% 100%" }}
            initial={
              reduce
                ? { opacity: 0 }
                : { opacity: 0, rotateX: 12, scale: 0.96, y: 70 }
            }
            animate={{ opacity: 1, rotateX: 0, scale: 1, y: 0 }}
            exit={
              reduce
                ? { opacity: 0, transition: { duration: 0.2 } }
                : {
                    opacity: 0,
                    rotateX: 8,
                    scale: 0.97,
                    y: 50,
                    transition: { duration: 0.45, ease: EASE_IN_OUT },
                  }
            }
            transition={{ duration: 1, ease: EASE_EXPO }}
          >
            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close lot details"
              className={`absolute right-3 top-3 z-30 grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-cream/25 bg-ink/40 text-cream backdrop-blur-md transition-colors duration-300 hover:bg-ink/70 sm:right-4 sm:top-4 lg:border-ink/15 lg:bg-paper/80 lg:text-ink lg:hover:bg-white ${FOCUS_RING}`}
            >
              <X aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
            </button>

            {/* Image column */}
            <div className="relative min-h-[260px] overflow-hidden bg-onyx sm:min-h-[360px] lg:min-h-[680px]">
              <motion.div
                className="absolute -inset-8"
                style={reduce ? undefined : { x: imgX, y: imgY }}
                initial={reduce ? false : { scale: 1.18 }}
                animate={{ scale: 1.06 }}
                transition={{ duration: 1.6, ease: EASE_EXPO }}
              >
                <Image
                  src={listing.image}
                  alt={listing.name}
                  fill
                  sizes="(min-width: 1024px) 540px, 100vw"
                  className="object-cover"
                />
              </motion.div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-ink/30"
              />

              <motion.div
                className="absolute left-4 top-4 sm:left-6 sm:top-6"
                style={reduce ? undefined : { x: badgeX, y: badgeY }}
              >
                <span className="inline-flex h-9 items-center gap-2 rounded-full border border-cream/20 bg-ink/40 px-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-cream backdrop-blur-md">
                  <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-gold" strokeWidth={1.6} />
                  Quality inspected
                </span>
              </motion.div>

              <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4 text-cream sm:inset-x-6 sm:bottom-6">
                <div>
                  <p className="eyebrow text-cream/60">Yard</p>
                  <p className="mt-1.5 font-display text-xl font-light sm:text-2xl">
                    {listing.vendor.city}
                  </p>
                </div>
                <div className="text-right">
                  <p className="eyebrow text-cream/60">From</p>
                  <p className="mt-1.5 font-display text-xl font-light sm:text-2xl">
                    ₹{listing.pricePerSqFt.toLocaleString("en-IN")}
                    <span className="ml-1 font-sans text-[12px] text-cream/60">/ sq.ft</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Content column */}
            <div className="relative flex flex-col p-6 sm:p-9 lg:p-11">
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.18, ease: EASE_EXPO }}
              >
                <p className="eyebrow flex items-center gap-3 pr-12 text-plum">
                  <span className="truncate">
                    {listing.origin} · {listing.thickness}
                  </span>
                </p>
                <h2
                  id="lot-modal-title"
                  className="mt-4 font-display text-[clamp(2.25rem,4.2vw,3.6rem)] font-light leading-[0.95] tracking-[-0.02em] text-ink"
                >
                  {listing.name}
                </h2>
                <p className="mt-4 text-[15px] font-light leading-relaxed text-ink/65">
                  {listing.description}
                </p>

                <dl className="mt-7 grid grid-cols-3 border-y border-ink/10">
                  {[
                    { k: "Price", v: `₹${listing.pricePerSqFt.toLocaleString("en-IN")}`, unit: "/ sq.ft" },
                    {
                      k: "Stock",
                      v: listing.availableSqFt.toLocaleString("en-IN"),
                      unit: "sq.ft",
                    },
                    { k: "Finish", v: listing.finish, unit: "" },
                  ].map((s, i) => (
                    <div
                      key={s.k}
                      className={`py-4 ${i > 0 ? "border-l border-ink/10 pl-4 sm:pl-5" : "pr-4"}`}
                    >
                      <dt className="eyebrow text-ink/45">{s.k}</dt>
                      <dd className="mt-2 font-display text-[22px] font-light leading-none text-ink sm:text-[26px]">
                        {s.v}
                        {s.unit && (
                          <span className="ml-1 font-sans text-[11px] text-ink/50">
                            {s.unit}
                          </span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-plum/[0.07] px-3 text-[11px] font-medium uppercase tracking-[0.18em] text-plum">
                    <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.6} />
                    Quality inspected
                  </span>
                  {listing.vendor.gstVerified && (
                    <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-ink/10 px-3 text-[11px] font-medium uppercase tracking-[0.18em] text-ink/60">
                      <Check aria-hidden="true" className="h-3.5 w-3.5 text-gold" strokeWidth={2} />
                      Verified vendor
                    </span>
                  )}
                  <span className="inline-flex h-8 items-center rounded-full border border-ink/10 px-3 text-[11px] font-medium uppercase tracking-[0.18em] text-ink/60">
                    Min. {listing.vendor.minOrderSqFt} sq.ft
                  </span>
                </div>
              </motion.div>

              <div className="mt-8 flex-1">
                <AnimatePresence mode="wait" initial={false}>
                  {reserved ? (
                    <motion.div
                      key="reserved"
                      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, rotateX: 10 }}
                      animate={{ opacity: 1, y: 0, rotateX: 0 }}
                      transition={{ duration: 0.8, ease: EASE_EXPO }}
                      style={{ transformOrigin: "50% 0%", transformPerspective: 1000 }}
                    >
                      <ReservationStatus
                        justReserved={submitted}
                        // The form that had focus is gone: hand focus to the result.
                        onShown={(heading) => submitted && heading?.focus({ preventScroll: true })}
                      />
                      {isUnlocked && (
                        <VendorDesk listing={listing} onCopy={copyText} />
                      )}
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      onSubmit={handleSubmit}
                      initial={reduce ? false : { opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -16, transition: { duration: 0.3 } }}
                      transition={{ duration: 1, delay: 0.3, ease: EASE_EXPO }}
                      className="rounded-2xl border border-ink/10 bg-white/70 p-5 sm:p-7"
                    >
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="font-display text-[28px] font-light leading-none text-ink">
                          Reserve this <em className="text-plum">lot</em>
                        </h3>
                        <span className="eyebrow hidden text-ink/45 sm:inline">48 hr hold</span>
                      </div>

                      <div className="mt-6 grid gap-5 sm:grid-cols-2">
                        <Field
                          id="reserve-name"
                          label="Full name"
                          value={fullName}
                          onChange={setFullName}
                          autoComplete="name"
                          placeholder="Your name"
                        />
                        <Field
                          id="reserve-phone"
                          label="Phone number"
                          type="tel"
                          value={phone}
                          onChange={setPhone}
                          autoComplete="tel"
                          placeholder="+91"
                          inputMode="tel"
                          minLength={7}
                        />
                        <div className="sm:col-span-2">
                          <label htmlFor="reserve-city" className="eyebrow block text-ink/55">
                            Preferred viewing city
                          </label>
                          <div className="group relative mt-2">
                            <select
                              id="reserve-city"
                              required
                              value={city}
                              onChange={(e) => setCity(e.target.value)}
                              className="peer h-12 w-full cursor-pointer appearance-none border-b border-ink/20 bg-transparent pr-8 text-[15px] text-ink outline-none transition-colors focus:border-plum"
                            >
                              <option value="" disabled>
                                Choose a hub city
                              </option>
                              {HUB_CITIES.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                            <ChevronDown
                              aria-hidden="true"
                              className="pointer-events-none absolute right-1 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/45"
                              strokeWidth={1.6}
                            />
                            <span
                              aria-hidden="true"
                              className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] peer-focus:scale-x-100"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <StonButton
                          type="submit"
                          variant="plum"
                          magnetic={false}
                          className="w-full sm:w-auto"
                        >
                          Confirm reservation
                        </StonButton>
                        <p className="max-w-[17rem] text-[12px] leading-relaxed text-ink/55">
                          This holds the lot for 48 hours. No advance payment is collected at
                          this step.
                        </p>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

/* ── Underlined luxury input ──────────────────────────────────────────── */
interface FieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  minLength?: number;
}

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
  placeholder,
  inputMode,
  minLength,
}: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="eyebrow block text-ink/55">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          type={type}
          required
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          inputMode={inputMode}
          minLength={minLength}
          className="peer h-12 w-full border-b border-ink/20 bg-transparent text-[15px] text-ink outline-none transition-colors placeholder:text-ink/30 focus:border-plum"
        />
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] peer-focus:scale-x-100"
        />
      </div>
    </div>
  );
}

/* ── Status timeline after reserving ──────────────────────────────────── */
function ReservationStatus({
  justReserved,
  onShown,
}: {
  justReserved: boolean;
  onShown?: (heading: HTMLHeadingElement | null) => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const onShownRef = useRef(onShown);
  useEffect(() => {
    onShownRef.current?.(headingRef.current);
  }, []);
  return (
    <div className="rounded-2xl border border-ink/10 bg-white/70 p-5 sm:p-7">
      <div className="flex items-center gap-4">
        <motion.span
          className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-plum text-paper shadow-[0_12px_30px_-12px_rgba(91,31,58,0.9)]"
          initial={justReserved ? { scale: 0, rotate: -90 } : false}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.15 }}
        >
          <Check aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
        </motion.span>
        <div>
          <h3
            ref={headingRef}
            tabIndex={-1}
            className="font-display text-[28px] font-light leading-none text-ink outline-none"
          >
            Lot <em className="text-plum">reserved</em>
          </h3>
          <p className="mt-1.5 text-[13px] text-ink/55">
            Held for 48 hours. No advance payment collected.
          </p>
        </div>
      </div>

      <ol className="relative mt-6 space-y-0">
        {STATUS_STEPS.map((step, i) => {
          const done = i === 0;
          return (
            <motion.li
              key={step}
              className="relative flex items-center gap-4 py-2.5"
              initial={justReserved ? { opacity: 0, x: -14 } : false}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.25 + i * 0.09, ease: EASE_EXPO }}
            >
              {i < STATUS_STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`absolute left-[13px] top-[34px] h-[calc(100%-22px)] w-px ${
                    done ? "bg-gradient-to-b from-gold to-ink/10" : "bg-ink/10"
                  }`}
                />
              )}
              <span
                className={`relative grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-medium tabular-nums ${
                  done
                    ? "bg-gold text-ink"
                    : "border border-ink/15 bg-paper text-ink/40"
                }`}
              >
                {done ? (
                  <Check aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2.4} />
                ) : (
                  i + 1
                )}
              </span>
              <span
                className={`text-[15px] ${done ? "font-medium text-ink" : "font-light text-ink/50"}`}
              >
                {step}
                <span className="sr-only">{done ? " — complete" : " — pending"}</span>
              </span>
              {done && (
                <span className="eyebrow ml-auto text-gold">Done</span>
              )}
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}

/* ── Vendor desk (unlocked) ───────────────────────────────────────────── */
function VendorDesk({
  listing,
  onCopy,
}: {
  listing: MarbleListing;
  onCopy: (value: string, label: string) => void;
}) {
  const whatsappHref = `https://wa.me/${listing.vendor.whatsapp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    `Hi STON Team, I am interested in ${listing.name} (₹${listing.pricePerSqFt.toLocaleString("en-IN")}/sq.ft). Please share slab photos and availability.`
  )}`;

  return (
    <motion.div
      className="relative mt-4 overflow-hidden rounded-2xl bg-ink p-5 text-cream sm:p-7"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.35, ease: EASE_EXPO }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-plum/40 blur-3xl"
      />
      <div className="relative">
        <div className="flex items-start gap-3">
          <Building2 aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-gold" strokeWidth={1.6} />
          <div>
            <p className="eyebrow text-gold">Vendor desk</p>
            <p className="mt-1.5 font-display text-2xl font-light">
              STON Yard — {listing.vendor.city}
            </p>
            <p className="mt-1 text-[13px] text-cream/55">
              Min order {listing.vendor.minOrderSqFt} sq.ft · {listing.vendor.city}
            </p>
          </div>
        </div>

        <div className="mt-5 divide-y divide-cream/10 border-y border-cream/10 text-[14px]">
          <DeskRow
            icon={<Phone aria-hidden="true" className="h-3.5 w-3.5 text-gold" strokeWidth={1.6} />}
            value={listing.vendor.phone}
            onCopy={() => onCopy(listing.vendor.phone, "Phone")}
          />
          <DeskRow
            icon={<Mail aria-hidden="true" className="h-3.5 w-3.5 text-gold" strokeWidth={1.6} />}
            value="concierge@ston.in"
            onCopy={() => onCopy("concierge@ston.in", "Email")}
          />
          <div className="flex items-start gap-2.5 py-3 text-cream/60">
            <MapPin aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" strokeWidth={1.6} />
            <span>{listing.vendor.yardAddress}</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className={`group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-ink transition-colors duration-500 hover:bg-paper ${FOCUS_RING}`}
          >
            <MessageCircle aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
            WhatsApp desk
          </a>
          <a
            href={`tel:${listing.vendor.phone.replace(/\s+/g, "")}`}
            className={`group inline-flex h-12 items-center justify-center gap-2 rounded-full border border-cream/30 px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-cream transition-colors duration-500 hover:border-cream hover:bg-white hover:text-ink ${FOCUS_RING}`}
          >
            <Phone aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
            Call stone desk
            <ArrowUpRight
              aria-hidden="true"
              className="h-3.5 w-3.5 transition-transform duration-500 group-hover:rotate-45"
              strokeWidth={1.6}
            />
          </a>
        </div>
      </div>
    </motion.div>
  );
}

function DeskRow({
  icon,
  value,
  onCopy,
}: {
  icon: React.ReactNode;
  value: string;
  onCopy: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <span className="inline-flex min-w-0 items-center gap-2.5 font-medium text-cream">
        {icon}
        <span className="truncate">{value}</span>
      </span>
      <button
        type="button"
        onClick={onCopy}
        aria-label={`Copy ${value}`}
        className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-cream/15 px-3 text-[11px] font-medium uppercase tracking-[0.18em] text-cream/70 transition-colors hover:border-gold hover:text-gold-soft ${FOCUS_RING}`}
      >
        <Copy aria-hidden="true" className="h-3 w-3" strokeWidth={1.6} />
        Copy
      </button>
    </div>
  );
}

/** Keep Tab / Shift+Tab inside the dialog panel. */
function trapTab(e: KeyboardEvent, root: HTMLElement | null) {
  if (!root) return;
  const items = Array.from(
    root.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => el.getClientRects().length > 0);
  if (items.length === 0) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;
  const outside = !(active instanceof Node) || !root.contains(active) || active === root;
  if (e.shiftKey && (active === first || outside)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && (active === last || outside)) {
    e.preventDefault();
    first.focus();
  }
}
