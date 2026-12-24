"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useReducedMotionSafe } from "@/components/fx";
import {
  EASE_EXPO,
  Parallax,
  Reveal,
  SPRING_SCROLL,
  SplitReveal,
  TiltCard,
} from "@/components/fx";
import { BRAND, TEAM } from "@/data/site";

/** Per-column parallax depth — near/far alternation. */
const SPEEDS = [0.06, -0.1, 0.12, -0.05];

/** "The people behind it" — without the trailing full stop, for the giant line. */
const GIANT = TEAM.title.replace(/\.$/, "");

export function TeamSection() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const p = useSpring(scrollYProgress, SPRING_SCROLL);
  const lineX = useTransform(p, [0, 1], ["4%", "-46%"]);
  const lineX2 = useTransform(p, [0, 1], ["-42%", "2%"]);

  return (
    <section
      id="team"
      ref={ref}
      className="relative overflow-hidden bg-ink py-24 sm:py-32 lg:py-36 text-cream"
    >
      {/* Ambient light */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Parallax speed={0.3} className="absolute -left-56 top-[18%]">
          <div className="h-[46rem] w-[46rem] rounded-full bg-[radial-gradient(circle,rgba(91,31,58,0.38),transparent_62%)]" />
        </Parallax>
        <Parallax speed={-0.2} className="absolute -right-48 bottom-[4%]">
          <div className="h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(circle,rgba(194,162,113,0.13),transparent_62%)]" />
        </Parallax>
      </div>

      {/* Giant outlined line, drifting with scroll behind everything */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[44%] select-none sm:top-[40%]"
      >
        <motion.p
          style={reduce ? undefined : { x: lineX }}
          className="whitespace-nowrap font-display text-[clamp(5rem,12vw,13rem)] font-light leading-none tracking-[-0.02em] text-outline-cream opacity-70"
        >
          {GIANT} — {GIANT}
        </motion.p>
        <motion.p
          style={reduce ? undefined : { x: lineX2 }}
          className="mt-[4vw] whitespace-nowrap font-display text-[clamp(5rem,12vw,13rem)] font-light leading-none tracking-[-0.02em] text-outline-cream opacity-25"
        >
          {GIANT} · {GIANT}
        </motion.p>
      </div>

      <div className="site-container relative z-10">
        {/* Header */}
        <div className="grid grid-cols-12 items-end gap-x-6 gap-y-8 lg:gap-x-12">
          <div className="col-span-12 lg:col-span-8">
            <Reveal className="flex items-center gap-4">
              <span className="eyebrow text-gold">The team</span>
            </Reveal>
            <SplitReveal
              text={TEAM.title}
              accentWords={[1]}
              className="mt-7 font-display text-[clamp(2.35rem,4.3vw,4.3rem)] font-light leading-[0.95] tracking-[-0.02em]"
            />
          </div>
          <Reveal delay={0.2} className="col-span-12 lg:col-span-4 lg:pb-3 lg:text-right">
            <p className="font-display text-2xl font-light text-cream/70 sm:text-3xl">
              {BRAND.tagline}
            </p>
            <p className="eyebrow mt-3 text-cream/40">
              {String(TEAM.members.length).padStart(2, "0")} — {BRAND.name}
            </p>
          </Reveal>
        </div>

        {/* Portrait cards */}
        <ul className="mt-20 grid grid-cols-1 gap-x-6 gap-y-16 sm:mt-24 md:grid-cols-2 md:gap-y-12 lg:mt-28 lg:grid-cols-4 lg:gap-x-8">
          {TEAM.members.map((m, i) => (
            <li key={m.name} className={i % 2 === 1 ? "md:mt-16" : ""}>
              <MemberCard member={m} index={i} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function MemberCard({
  member,
  index,
}: {
  member: (typeof TEAM.members)[number];
  index: number;
}) {
  const reduce = useReducedMotionSafe();
  const fromLeft = index % 2 === 0;

  return (
    <Parallax speed={SPEEDS[index % SPEEDS.length]}>
      <motion.article
        initial={
          reduce
            ? { opacity: 0 }
            : { opacity: 0, z: -500, rotateY: fromLeft ? 25 : -25, y: 60 }
        }
        whileInView={{ opacity: 1, z: 0, rotateY: 0, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.5, delay: (index % 4) * 0.12, ease: EASE_EXPO }}
        style={{ transformPerspective: 1400 }}
      >
        <TiltCard max={9} hoverScale={1.015} className="group">
          <div className="relative preserve-3d">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[4px] bg-onyx ring-1 ring-cream/10">
              <Image
                src={member.image}
                alt={`Portrait of ${member.name}`}
                fill
                sizes="(min-width: 1024px) 24vw, (min-width: 768px) 46vw, 100vw"
                className="object-cover object-top grayscale-[70%] transition-[filter,transform] duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] group-hover:grayscale-0"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/0 to-ink/40"
              />
              <span
                aria-hidden="true"
                className="absolute inset-3 rounded-[2px] border border-gold/0 transition-colors duration-700 group-hover:border-gold/45"
              />
            </div>

            <span
              aria-hidden="true"
              className="eyebrow absolute left-5 top-5 text-cream/80"
              style={{ transform: "translateZ(50px)" }}
            >
              {String(index + 1).padStart(2, "0")}
            </span>

            <div className="relative pt-7" style={{ transform: "translateZ(36px)" }}>
              <p className="eyebrow text-gold">{member.role}</p>
              <h3 className="mt-3 font-display text-[1.75rem] font-light leading-[1.05] tracking-[-0.01em]">
                {member.name}
              </h3>
              <div className="mt-5 h-px w-10 bg-white/20 transition-all duration-700 group-hover:w-20 group-hover:bg-gold/60" />
              <p className="mt-5 max-w-[30ch] text-[14px] font-light leading-relaxed text-cream/55">
                {member.focus}
              </p>
            </div>
          </div>
        </TiltCard>
      </motion.article>
    </Parallax>
  );
}
