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
      className="relative overflow-hidden bg-[#2D3136] py-20 text-cream sm:py-28 lg:py-32"
    >
      {/* Emerald marble marquee backdrop */}
      <Image
        src="/images/editorial-green-onyx.jpg"
        alt=""
        fill
        sizes="100vw"
        className="pointer-events-none object-cover opacity-20 grayscale"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#222529]/85 via-[#2D3136]/90 to-[#222529]/85"
      />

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
            <SplitReveal
              text={TEAM.title}
              accentWords={[1]}
              className="font-sans text-3xl font-medium leading-[1.05] tracking-tight sm:text-4xl lg:text-[44px]"
            />
          </div>
          <Reveal delay={0.2} className="col-span-12 lg:col-span-4 lg:pb-1 lg:text-right">
            <p className="font-sans text-xl font-normal text-cream/75 sm:text-2xl">
              {BRAND.tagline}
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

            <div className="relative pt-6" style={{ transform: "translateZ(36px)" }}>
              <p className="eyebrow text-gold">{member.role}</p>
              <h3 className="mt-2.5 font-sans text-xl font-semibold leading-tight tracking-tight sm:text-2xl">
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
