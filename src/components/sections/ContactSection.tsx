"use client";

import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useReducedMotionSafe } from "@/components/fx";
import { ArrowUpRight, ChevronDown, Paperclip, X } from "lucide-react";
import { toast } from "sonner";
import {
  EASE_EXPO,
  Magnetic,
  Parallax,
  Reveal,
  SPRING_SCROLL,
  SplitReveal,
  StonButton,
} from "@/components/fx";
import { BRAND, SUPPORT } from "@/data/site";

type FieldKey = "name" | "phone" | "type" | "size";
type Values = Record<FieldKey, string>;
type Errors = Partial<Record<FieldKey, string>>;

const EMPTY: Values = { name: "", phone: "", type: "", size: "" };

/** Splits "48hr" → ["48", "hr"] so units can be set smaller. */
function splitStat(v: string): [string, string] {
  const m = v.match(/^([\d–\-.]+)(.*)$/);
  return m ? [m[1], m[2]] : [v, ""];
}

/**
 * Contact — a big rounded inset closing panel (plum-deep → ink) with a
 * slow mouse-following rose/gold glow, drifting brand rings, and a
 * "Talk to a specialist" form presented as a polished dark stone slab that
 * rises in 3D and straightens when you start typing.
 */
export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();

  /* ── panel lifts flat as it scrolls in ─────────────────────────────── */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "start 0.25"],
  });
  const enter = useSpring(scrollYProgress, SPRING_SCROLL);
  const panelRotateX = useTransform(enter, [0, 1], [16, 0]);
  const panelScale = useTransform(enter, [0, 1], [0.92, 1]);
  const panelY = useTransform(enter, [0, 1], [80, 0]);

  /* ── mouse-following glow (slow springs) ───────────────────────────── */
  const gx = useMotionValue(0);
  const gy = useMotionValue(0);
  const glowX = useSpring(gx, { stiffness: 22, damping: 18, mass: 1.2 });
  const glowY = useSpring(gy, { stiffness: 22, damping: 18, mass: 1.2 });
  const trailX = useSpring(gx, { stiffness: 10, damping: 16, mass: 1.6 });
  const trailY = useSpring(gy, { stiffness: 10, damping: 16, mass: 1.6 });

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const rect = panelRef.current?.getBoundingClientRect();
    if (!rect) return;
    // Offsets from the glow's resting anchor (68% / 38% of the panel).
    gx.set(e.clientX - rect.left - rect.width * 0.68);
    gy.set(e.clientY - rect.top - rect.height * 0.38);
  };
  const onPointerLeave = () => {
    gx.set(0);
    gy.set(0);
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      className="relative overflow-hidden bg-ink py-6 text-cream sm:py-10 lg:py-14"
    >
      <div className="site-container">
        <div style={{ perspective: 1800 }}>
          <motion.div
            ref={panelRef}
            onPointerMove={onPointerMove}
            onPointerLeave={onPointerLeave}
            style={
              reduce
                ? undefined
                : {
                    rotateX: panelRotateX,
                    scale: panelScale,
                    y: panelY,
                    transformOrigin: "50% 0%",
                  }
            }
            className="relative isolate overflow-hidden rounded-[36px] ring-1 ring-cream/[0.06] sm:rounded-[48px]"
          >
            {/* ── Panel surface & depth layers ──────────────────── */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10"
              style={{
                background:
                  "linear-gradient(160deg, #3a1326 0%, #2a0f1d 38%, #171012 70%, #0e0d0c 100%)",
              }}
            >
              {/* trailing gold glow */}
              <motion.div
                className="absolute left-[68%] top-[38%] h-[64rem] w-[64rem] -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  x: trailX,
                  y: trailY,
                  background:
                    "radial-gradient(closest-side, rgba(194,162,113,0.20), rgba(194,162,113,0.06) 45%, transparent 70%)",
                }}
              />
              {/* rose glow following the cursor */}
              <motion.div
                className="absolute left-[68%] top-[38%] h-[46rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  x: glowX,
                  y: glowY,
                  background:
                    "radial-gradient(closest-side, rgba(215,156,177,0.30), rgba(215,156,177,0.10) 45%, transparent 72%)",
                }}
              />

              {/* brand rings — the open "O" of the logo, drifting in 3D */}
              <Parallax
                speed={0.22}
                rotate={18}
                rotateX={18}
                className="absolute -right-[16rem] -top-[10rem] w-[44rem] sm:-right-[12rem] lg:-right-[8rem] lg:w-[58rem]"
              >
                <OpenRing className="w-full text-rose/25" />
              </Parallax>
              <Parallax
                speed={-0.14}
                rotate={-24}
                className="absolute -bottom-[12rem] -left-[10rem] w-[30rem] lg:w-[36rem]"
              >
                <OpenRing className="w-full rotate-180 text-gold/20" />
              </Parallax>

              {/* fine top sheen */}
              <div className="hairline-gold absolute inset-x-[8%] top-0 opacity-60" />
              {/* bottom fade into ink */}
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/70 to-transparent" />
            </div>

            {/* ── Content ─────────────────────────────────────── */}
            <div className="grid grid-cols-1 gap-16 px-6 py-20 sm:px-12 sm:py-24 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-16 lg:py-28 xl:px-20">
              {/* Left — headline, live status, stats, CTAs */}
              <div className="lg:col-span-6">
                <Reveal className="flex items-center gap-4" y={20}>
                  <span className="eyebrow text-gold-soft">{SUPPORT.eyebrow}</span>
                </Reveal>

                <SplitReveal
                  as="h2"
                  text={SUPPORT.title}
                  accentWords={[4]}
                  className="mt-8 font-display text-[clamp(2.75rem,5vw,5.15rem)] font-light leading-[0.94] tracking-[-0.025em] text-cream"
                />

                <Reveal delay={0.2} y={20}>
                  <p className="mt-8 inline-flex items-center gap-3 rounded-full border border-cream/10 bg-white/[0.04] py-2 pl-3 pr-5">
                    <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                      <span className="animate-pulse-ring absolute inset-0 rounded-full bg-[#8fd3ae]" />
                      <span className="relative h-2.5 w-2.5 rounded-full bg-[#8fd3ae] shadow-[0_0_12px_rgba(143,211,174,0.9)]" />
                    </span>
                    <span className="text-[13px] font-light tracking-wide text-cream/75">
                      {SUPPORT.live}
                    </span>
                  </p>
                </Reveal>

                <dl className="mt-14 grid grid-cols-3 border-t border-cream/10">
                  {SUPPORT.stats.map((s, i) => {
                    const [num, unit] = splitStat(s.value);
                    return (
                      <Reveal
                        key={s.label}
                        tilt
                        delay={0.1 + i * 0.1}
                        y={36}
                        className={`pt-7 ${i > 0 ? "border-l border-cream/10 pl-4 sm:pl-7" : "pr-4"}`}
                      >
                        <dt className="sr-only">{s.label}</dt>
                        <dd className="m-0">
                          <span className="block font-display text-[clamp(2.05rem,3.15vw,3.05rem)] font-light leading-none tracking-[-0.02em] text-cream lining-nums tabular-nums">
                            {num}
                            {unit && (
                              <span className="ml-1 text-[0.5em] text-gold-soft">
                                {unit}
                              </span>
                            )}
                          </span>
                          <span
                            aria-hidden="true"
                            className="eyebrow mt-3 block text-cream/50"
                          >
                            {s.label}
                          </span>
                        </dd>
                      </Reveal>
                    );
                  })}
                </dl>

                <Reveal delay={0.3} y={24}>
                  <div className="mt-12 flex flex-wrap items-center gap-4">
                    <StonButton
                      href="#contact"
                      variant="cream"
                      size="lg"
                      onClick={() =>
                        toast.info(
                          "Our team will call you back — leave your number in the form"
                        )
                      }
                    >
                      {SUPPORT.ctas[0]}
                    </StonButton>
                    <Magnetic strength={0.25}>
                      <a
                        href={BRAND.whatsapp}
                        target="_blank"
                        rel="noreferrer"
                        className="group relative inline-flex h-14 items-center justify-center gap-3 overflow-hidden rounded-full border border-cream/30 px-8 text-[12px] font-medium uppercase tracking-[0.22em] text-cream transition-colors duration-500 hover:border-cream hover:bg-white hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-gold"
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-full"
                        />
                        <span className="relative">{SUPPORT.ctas[1]}</span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="relative h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-45"
                          strokeWidth={1.6}
                        />
                      </a>
                    </Magnetic>
                  </div>
                </Reveal>
              </div>

              {/* Right — the stone-slab form */}
              <div className="lg:col-span-6 xl:col-span-5 xl:col-start-8">
                <SpecialistForm reduce={Boolean(reduce)} />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────────────────────────────── */

function OpenRing({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" className={className}>
      {/* open at the upper-right, like the logo's rose "O" */}
      <path
        d="M89.84 27 A46 46 0 1 1 57.99 4.7"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d="M80.3 32.5 A35 35 0 1 1 56.1 15.5"
        stroke="currentColor"
        strokeOpacity={0.5}
        strokeWidth={1}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/* ───────────────────────────────────────────────────────────────────── */

function SpecialistForm({ reduce }: { reduce: boolean }) {
  const uid = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [file, setFile] = useState<File | null>(null);

  const ids = {
    name: `${uid}-name`,
    phone: `${uid}-phone`,
    type: `${uid}-type`,
    size: `${uid}-size`,
    brief: `${uid}-brief`,
  };

  const set =
    (key: FieldKey) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const v = e.target.value;
      setValues((prev) => ({ ...prev, [key]: v }));
      if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
    };

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    if (f && f.type !== "application/pdf" && !/\.pdf$/i.test(f.name)) {
      toast.error("Please attach your project brief as a PDF");
      e.target.value = "";
      setFile(null);
      return;
    }
    setFile(f);
  };

  const clearFile = () => {
    setFile(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const validate = (v: Values): Errors => {
    const next: Errors = {};
    if (v.name.trim().length < 2) next.name = "Please tell us your name";
    const digits = v.phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13)
      next.phone = "Enter a valid phone number";
    if (!v.type) next.type = "Choose a project type";
    const size = Number(v.size);
    if (!v.size || !Number.isFinite(size) || size <= 0)
      next.size = "Approximate area in sq ft";
    return next;
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next = validate(values);
    setErrors(next);
    const firstInvalid = (Object.keys(next) as FieldKey[])[0];
    if (firstInvalid) {
      toast.error("Please complete the highlighted fields");
      const el = formRef.current?.querySelector<HTMLElement>(
        `#${CSS.escape(ids[firstInvalid])}`
      );
      el?.focus({ preventScroll: true });
      return;
    }
    toast.success("Request received — a STON expert will call you shortly");
    setValues(EMPTY);
    setErrors({});
    clearFile();
  };

  return (
    <motion.div
      initial={
        reduce
          ? { opacity: 0 }
          : { opacity: 0, y: 140, rotateX: 42, rotateY: -8 }
      }
      whileInView={{ opacity: 1, y: 0, rotateX: 0, rotateY: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 1.5, ease: EASE_EXPO, delay: 0.1 }}
      style={{ transformPerspective: 1600, transformOrigin: "50% 100%" }}
      className="lg:[perspective:1600px]"
    >
      <form
        ref={formRef}
        noValidate
        onSubmit={onSubmit}
        aria-labelledby={`${uid}-title`}
        className="glass-dark group/slab relative overflow-hidden rounded-2xl p-7 shadow-[0_50px_100px_-40px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.06)] transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] sm:p-10 lg:[transform:rotateY(-7deg)_rotateX(4deg)] lg:hover:[transform:rotateY(-3deg)_rotateX(2deg)] lg:focus-within:[transform:rotateY(0deg)_rotateX(0deg)]"
      >
        {/* polished black-marble surface */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <Image
            src="/images/editorial-nero.jpg"
            alt=""
            fill
            sizes="(min-width: 1024px) 40vw, 90vw"
            className="scale-[2.4] object-cover object-[50%_48%] opacity-[0.22] mix-blend-screen"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-onyx/30 via-ink/40 to-ink/75" />
          {/* light sweep across the polish */}
          <div className="absolute -inset-y-10 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent transition-transform duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/slab:translate-x-[320%]" />
        </div>
        <div aria-hidden="true" className="hairline-gold absolute inset-x-8 top-0" />

        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="eyebrow text-gold-soft">Request a call</p>
            <h3
              id={`${uid}-title`}
              className="mt-3 font-display text-[clamp(1.8rem,2.35vw,2.15rem)] font-light leading-[1.05] tracking-[-0.01em] text-cream"
            >
              Talk to a <span className="text-gold-soft">specialist</span>
            </h3>
            <p className="mt-3 max-w-[38ch] text-[14px] font-light leading-relaxed text-cream/55">
              Leave your number and a few project details — a STON expert will
              call you back.
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-4 sm:mt-9 sm:grid-cols-2 sm:gap-y-6">
          <FloatField
            id={ids.name}
            label="Your name"
            value={values.name}
            onChange={set("name")}
            error={errors.name}
            autoComplete="name"
            className="sm:col-span-2"
          />
          <FloatField
            id={ids.phone}
            label="Phone number"
            type="tel"
            inputMode="tel"
            value={values.phone}
            onChange={set("phone")}
            error={errors.phone}
            autoComplete="tel"
          />
          <FloatField
            id={ids.size}
            label="Project size (sq ft)"
            type="number"
            inputMode="numeric"
            min={1}
            value={values.size}
            onChange={set("size")}
            error={errors.size}
          />

          {/* Project type select */}
          <div className="relative sm:col-span-2">
            <div className="relative">
              <select
                id={ids.type}
                name="projectType"
                value={values.type}
                onChange={set("type")}
                aria-invalid={Boolean(errors.type)}
                aria-describedby={errors.type ? `${ids.type}-err` : undefined}
                className="peer h-14 w-full cursor-pointer appearance-none rounded-none border-0 border-b border-cream/15 bg-transparent pb-2 pr-8 pt-5 text-[16px] font-light text-cream outline-none transition-colors duration-500 focus:border-cream/25 [&>option]:bg-onyx [&>option]:text-cream"
              >
                <option value="" disabled hidden />
                {SUPPORT.projectTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <FloatLabel htmlFor={ids.type} floated={values.type !== ""}>
                Project type
              </FloatLabel>
              <FocusLine />
              <ChevronDown
                aria-hidden="true"
                strokeWidth={1.4}
                className="pointer-events-none absolute bottom-3 right-0 h-4 w-4 text-cream/50 transition-transform duration-500 peer-focus:rotate-180 peer-focus:text-gold-soft"
              />
            </div>
            <FieldError id={`${ids.type}-err`} message={errors.type} />
          </div>

          {/* Project brief — PDF upload */}
          <div className="relative sm:col-span-2">
            <input
              ref={fileRef}
              id={ids.brief}
              name="brief"
              type="file"
              accept="application/pdf,.pdf"
              onChange={onFile}
              className="peer sr-only"
            />
            <label
              htmlFor={ids.brief}
              className={`flex min-h-[4.5rem] cursor-pointer items-center gap-4 rounded-xl border border-dashed px-4 py-3.5 transition-colors duration-500 peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-gold sm:px-5 ${
                file
                  ? "border-gold/50 bg-gold/[0.06] pr-16"
                  : "border-cream/20 bg-white/[0.025] hover:border-gold/50 hover:bg-white/[0.05]"
              }`}
            >
              <span
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/35 text-gold-soft"
              >
                <Paperclip className="h-4 w-4" strokeWidth={1.5} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] text-cream">
                  {file ? file.name : "Project brief"}
                </span>
                <span className="mt-0.5 block text-[12px] text-cream/45">
                  {file
                    ? `${Math.max(0.1, file.size / 1048576).toFixed(1)} MB · PDF attached`
                    : "Optional · attach a PDF"}
                </span>
              </span>
              {!file && (
                <span className="eyebrow hidden text-cream/55 sm:inline">Browse</span>
              )}
            </label>
            {file && (
              <button
                type="button"
                onClick={clearFile}
                aria-label="Remove attached project brief"
                className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-cream/60 transition-colors hover:bg-white/10 hover:text-cream focus-visible:outline focus-visible:outline-1 focus-visible:outline-gold"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col-reverse items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] leading-relaxed tracking-wide text-cream/45">
            <span className="text-gold/80">*</span> Required fields
          </p>
          <StonButton
            type="submit"
            variant="cream"
            size="lg"
            className="whitespace-nowrap"
          >
            Request a call
          </StonButton>
        </div>
      </form>
    </motion.div>
  );
}

/* ── form atoms ─────────────────────────────────────────────────────── */

interface FloatFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  type?: "text" | "tel" | "number";
  inputMode?: "text" | "tel" | "numeric";
  autoComplete?: string;
  min?: number;
  className?: string;
}

function FloatField({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  inputMode,
  autoComplete,
  min,
  className,
}: FloatFieldProps) {
  return (
    <div className={`relative ${className ?? ""}`}>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={type}
          inputMode={inputMode}
          autoComplete={autoComplete}
          min={min}
          value={value}
          onChange={onChange}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-err` : undefined}
          className={`peer h-14 w-full rounded-none border-0 border-b bg-transparent pb-2 pt-5 text-[16px] font-light text-cream outline-none transition-colors duration-500 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${
            error ? "border-rose/70" : "border-cream/15 focus:border-cream/25"
          }`}
        />
        <FloatLabel htmlFor={id} floated={value !== ""}>
          {label}
        </FloatLabel>
        <FocusLine />
      </div>
      <FieldError id={`${id}-err`} message={error} />
    </div>
  );
}

function FloatLabel({
  htmlFor,
  floated,
  children,
}: {
  htmlFor: string;
  floated: boolean;
  children: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={`pointer-events-none absolute left-0 top-[1.15rem] origin-left text-[15px] font-light transition-[transform,color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] peer-focus:-translate-y-[1.05rem] peer-focus:scale-[0.76] peer-focus:text-gold-soft ${
        floated
          ? "-translate-y-[1.05rem] scale-[0.76] text-cream/55"
          : "text-cream/50"
      }`}
    >
      {children}
      <span aria-hidden="true" className="text-gold/80">
        {" "}
        *
      </span>
    </label>
  );
}

function FocusLine() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-gradient-to-r from-gold via-gold-soft to-gold transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] peer-focus:scale-x-100"
    />
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <p
      id={id}
      role={message ? "alert" : undefined}
      className={`mt-1.5 min-h-[1.125rem] text-[12px] leading-[1.125rem] text-rose transition-opacity duration-300 ${
        message ? "opacity-100" : "opacity-0"
      }`}
    >
      {message ?? ""}
    </p>
  );
}
