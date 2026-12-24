"use client";

import { useId, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useReducedMotionSafe } from "@/components/fx";
import { ArrowUpRight, Plus } from "lucide-react";
import {
  EASE_EXPO,
  Parallax,
  Reveal,
  SPRING_SCROLL,
  SplitReveal,
} from "@/components/fx";
import { FAQS } from "@/data/site";

/** Gold-vein sheen tuned for cream — the global `text-vein` fades into the bg. */
const CREAM_ACCENT =
  "pr-[0.06em] pb-[0.24em] -mb-[0.24em] bg-[linear-gradient(100deg,#8c6b43_0%,#c2a271_30%,#a88455_50%,#6e2a49_72%,#8c6b43_100%)] bg-[length:220%_100%] bg-clip-text text-transparent animate-[vein-sheen_9s_cubic-bezier(0.22,1,0.36,1)_infinite] motion-reduce:animate-none";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * FAQ — cream. Sticky editorial column on the left (with a giant outlined
 * "FAQ" drifting behind it and a 3D flip-counter of the open question),
 * a single-open accordion on the right whose answers unfold in 3D from
 * their top edge.
 */
export function FaqSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotionSafe();
  const [open, setOpen] = useState<number | null>(0);
  const [shown, setShown] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const progress = useSpring(scrollYProgress, SPRING_SCROLL);
  const veinDraw = useTransform(progress, [0.3, 0.85], [0, 1]);

  const toggle = (i: number) => {
    setOpen((cur) => (cur === i ? null : i));
    setShown(i);
  };

  const list = {
    hidden: {},
    show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
  };

  return (
    <section
      ref={sectionRef}
      id="faq"
      className="relative isolate overflow-x-clip bg-white py-24 sm:py-32 lg:py-36 text-ink"
    >
      {/* ── Depth layers ─────────────────────────────────────── */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {/* soft gold light pool (near layer, moves against scroll) */}
        <Parallax
          speed={-0.18}
          className="absolute -right-[18rem] top-[18%] h-[52rem] w-[52rem]"
        >
          <div className="h-full w-full rounded-full bg-[radial-gradient(closest-side,rgba(194,162,113,0.20),rgba(215,156,177,0.08)_55%,transparent)]" />
        </Parallax>

        {/* giant outlined FAQ (far layer) */}
        <Parallax
          speed={0.32}
          rotateX={14}
          className="absolute -left-[2vw] top-[1%] opacity-70 lg:top-[3%]"
        >
          <span className="text-outline-ink block select-none font-display text-[clamp(8.5rem,25vw,23rem)] font-light leading-[0.8] tracking-[-0.05em]">
            FAQ
          </span>
        </Parallax>

        {/* a marble vein drawn as you scroll */}
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 1440 1000"
          preserveAspectRatio="none"
          fill="none"
        >
          <motion.path
            d="M-40 905 C 260 850, 470 975, 760 925 S 1180 845, 1480 905"
            stroke="rgba(194,162,113,0.55)"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
            style={reduce ? undefined : { pathLength: veinDraw }}
          />
          <motion.path
            d="M470 948 C 560 975, 610 1010, 700 1040"
            stroke="rgba(194,162,113,0.35)"
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
            style={reduce ? undefined : { pathLength: veinDraw }}
          />
        </svg>
      </div>

      <div className="site-container relative grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-10">
        {/* ── Left: sticky editorial column ──────────────────── */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Reveal className="flex items-center gap-4" y={20}>
              <span className="eyebrow text-ink/60">Questions</span>
            </Reveal>

            <SplitReveal
              as="h2"
              text="Good to know."
              accentWords={[2]}
              accentClassName={CREAM_ACCENT}
              className="mt-7 font-display text-[clamp(2.75rem,5.3vw,5.3rem)] font-light leading-[0.92] tracking-[-0.025em]"
            />

            <Reveal delay={0.15} y={24}>
              <p className="mt-7 max-w-[34ch] text-base font-light leading-relaxed text-ink/65 sm:text-lg">
                Lots, verification, reservations and delivery — straight answers
                to what buyers ask us most.
              </p>
            </Reveal>

            <Reveal delay={0.25} y={24}>
              <a
                href="#contact"
                className="group mt-10 inline-flex items-center gap-5 rounded-full focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-8 focus-visible:outline-gold"
              >
                <span className="flex flex-col">
                  <span className="font-display text-[1.6rem] font-light leading-tight text-ink/80">
                    Still curious?
                  </span>
                  <span className="eyebrow relative mt-1.5 inline-block w-fit text-ink">
                    Talk to an expert
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-1.5 left-0 h-px w-full origin-left bg-ink/25"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -bottom-1.5 left-0 h-px w-full origin-right scale-x-0 bg-plum transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:origin-left group-hover:scale-x-100"
                    />
                  </span>
                </span>
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-plum text-paper shadow-[0_18px_40px_-16px_rgba(91,31,58,0.7)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-45 group-hover:scale-110">
                  <ArrowUpRight className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                </span>
              </a>
            </Reveal>

            {/* 3D flip counter — which question is open */}
            <div
              aria-hidden="true"
              className="mt-20 hidden items-end gap-5 lg:flex"
            >
              <div
                className="relative h-[7.5rem] w-[9.5rem] overflow-hidden"
                style={{ perspective: 600 }}
              >
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span
                    key={shown}
                    initial={
                      reduce
                        ? { opacity: 0 }
                        : { rotateX: -90, y: "45%", opacity: 0 }
                    }
                    animate={{ rotateX: 0, y: "0%", opacity: 1 }}
                    exit={
                      reduce
                        ? { opacity: 0 }
                        : { rotateX: 90, y: "-45%", opacity: 0 }
                    }
                    transition={{ duration: 0.9, ease: EASE_EXPO }}
                    style={{ transformOrigin: "50% 50% -40px" }}
                    className="absolute inset-0 block font-display text-[8rem] font-light leading-[0.9] tracking-[-0.04em] text-ink lining-nums tabular-nums"
                  >
                    {pad(shown + 1)}
                  </motion.span>
                </AnimatePresence>
              </div>
              <div className="pb-3">
                <span className="block font-display text-2xl font-light text-ink/40 lining-nums">
                  / {pad(FAQS.length)}
                </span>
                <span className="eyebrow mt-2 block text-ink/45">
                  {open === null ? "Pick a question" : "Now reading"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Right: accordion ─────────────────────────────── */}
        <div className="lg:col-span-7 lg:pt-3">
          <motion.ul
            role="list"
            variants={list}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            className="border-b border-ink/10"
          >
            {FAQS.map((item, i) => (
              <FaqRow
                key={item.q}
                index={i}
                question={item.q}
                answer={item.a}
                isOpen={open === i}
                onToggle={() => toggle(i)}
                reduce={Boolean(reduce)}
              />
            ))}
          </motion.ul>
        </div>
      </div>
    </section>
  );
}

interface FaqRowProps {
  index: number;
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
  reduce: boolean;
}

function FaqRow({ index, question, answer, isOpen, onToggle, reduce }: FaqRowProps) {
  const uid = useId();
  const btnId = `faq-btn-${uid}`;
  const panelId = `faq-panel-${uid}`;

  const row = {
    hidden: reduce
      ? { opacity: 0 }
      : { opacity: 0, y: 70, rotateX: 32 },
    show: {
      opacity: 1,
      y: 0,
      rotateX: 0,
      transition: { duration: 1.2, ease: EASE_EXPO },
    },
  };

  return (
    <motion.li
      variants={row}
      style={{ transformPerspective: 1200, transformOrigin: "50% 100%" }}
      className="group relative border-t border-ink/10"
    >
      {/* gold rule that sweeps across on hover / when open */}
      <span
        aria-hidden="true"
        className={`absolute -top-px left-0 h-px w-full origin-left bg-gold transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
        }`}
      />

      <h3 className="m-0">
        <button
          id={btnId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full cursor-pointer items-start gap-5 py-7 text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-gold sm:gap-8 sm:py-9"
        >
          <span className="flex flex-1 flex-col gap-3 sm:flex-row sm:gap-8">
            <span
              className={`eyebrow w-8 shrink-0 tabular-nums transition-colors duration-500 sm:mt-[0.95rem] ${
                isOpen ? "text-gold" : "text-ink/40 group-hover:text-gold"
              }`}
            >
              {pad(index + 1)}
            </span>
            <span
              className={`block font-display text-[clamp(1.55rem,2.15vw,1.85rem)] font-light leading-[1.15] tracking-[-0.01em] transition-[transform,color] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isOpen ? "text-ink" : "text-ink/85 group-hover:translate-x-2 group-hover:text-ink"
              }`}
            >
              {question}
            </span>
          </span>

          <span
            aria-hidden="true"
            className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-[background-color,border-color,color,box-shadow] duration-500 sm:mt-1 sm:h-12 sm:w-12 ${
              isOpen
                ? "border-ink bg-ink text-cream shadow-[0_14px_30px_-14px_rgba(14,13,12,0.6)]"
                : "border-ink/15 text-ink group-hover:border-ink/45"
            }`}
          >
            <motion.span
              className="flex"
              animate={{ rotate: isOpen ? 135 : 0 }}
              transition={{ duration: 0.8, ease: EASE_EXPO }}
            >
              <Plus className="h-4 w-4" strokeWidth={1.5} />
            </motion.span>
          </span>
        </button>
      </h3>

      <motion.div
        id={panelId}
        role="region"
        aria-labelledby={btnId}
        aria-hidden={!isOpen}
        inert={!isOpen}
        initial={false}
        animate={{ height: isOpen ? "auto" : 0 }}
        transition={{ duration: 0.85, ease: EASE_EXPO }}
        className="overflow-hidden"
        style={{ perspective: 900 }}
      >
        <motion.div
          initial={false}
          animate={
            reduce
              ? { opacity: isOpen ? 1 : 0 }
              : {
                  rotateX: isOpen ? 0 : -70,
                  opacity: isOpen ? 1 : 0,
                  y: isOpen ? 0 : -12,
                }
          }
          transition={{
            duration: isOpen ? 1 : 0.5,
            delay: isOpen ? 0.08 : 0,
            ease: EASE_EXPO,
          }}
          style={{ transformOrigin: "50% 0%" }}
          className="pb-9 pr-4 sm:pb-10 sm:pl-16 sm:pr-20"
        >
          <div className="flex gap-5">
            <p className="max-w-[58ch] text-[15px] font-light leading-relaxed text-ink/65 sm:text-base">
              {answer}
            </p>
          </div>
        </motion.div>
      </motion.div>
    </motion.li>
  );
}
