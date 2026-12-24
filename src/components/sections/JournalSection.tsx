"use client";

import { ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import {
  Parallax,
  ParallaxImage,
  Reveal,
  SplitReveal,
  StonButton,
  TiltCard,
} from "@/components/fx";
import { JOURNAL } from "@/data/site";

type Article = (typeof JOURNAL.articles)[number];

/** Staggered editorial columns: vertical offset + parallax depth per column. */
const COLUMNS = [
  { speed: 0.06, offset: "md:mt-0" },
  { speed: -0.1, offset: "md:mt-32" },
  { speed: 0.14, offset: "md:mt-14" },
];

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold";

export function JournalSection() {
  return (
    <section
      id="journal"
      aria-label="Journal"
      className="relative overflow-hidden bg-paper py-24 sm:py-32 lg:py-36 text-ink"
    >
      {/* Deep background layer: hollow display word drifting slower than the page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[1.5vw] right-[-1vw] select-none"
      >
        <Parallax speed={0.1}>
          <span className="block whitespace-nowrap font-display text-[clamp(6rem,17vw,16rem)] font-light leading-[0.8] text-outline-ink opacity-60">
            Journal
          </span>
        </Parallax>
      </div>

      <div className="site-container relative z-10">
        {/* Header */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Reveal y={20}>
              <span className="flex items-center gap-4">
                <span className="eyebrow text-plum">{JOURNAL.eyebrow}</span>
              </span>
            </Reveal>
            <SplitReveal
              as="h2"
              text={JOURNAL.title}
              accentWords={[2]}
              accentClassName="text-plum"
              className="mt-7 font-display text-[clamp(2.35rem,4.3vw,4.3rem)] font-light leading-[0.95] tracking-[-0.02em] text-ink"
            />
          </div>
          <Reveal
            delay={0.2}
            className="flex flex-col items-start gap-8 lg:col-span-4 lg:col-start-9 lg:pb-3"
          >
            <p className="max-w-sm text-base font-light leading-relaxed text-ink/65 sm:text-lg">
              {JOURNAL.body}
            </p>
            <StonButton variant="ghost-ink" href="#journal" className={FOCUS}>
              {JOURNAL.cta}
            </StonButton>
          </Reveal>
        </div>

        <div aria-hidden="true" className="mt-14 h-px w-full bg-ink/10 lg:mt-16" />

        {/* Articles */}
        <ul className="mt-12 grid gap-20 md:grid-cols-3 md:gap-8 lg:mt-14 lg:gap-12">
          {JOURNAL.articles.map((article, i) => {
            const col = COLUMNS[i] ?? COLUMNS[0];
            return (
              <li key={article.title} className={col.offset}>
                <Parallax speed={col.speed}>
                  <Reveal tilt delay={i * 0.12}>
                    <ArticleCard article={article} index={i} />
                  </Reveal>
                </Parallax>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function ArticleCard({ article, index }: { article: Article; index: number }) {
  return (
    <a
      href="#journal"
      onClick={(e) => {
        e.preventDefault();
        toast(article.title, {
          description: `${article.tag} · The full guide is in the STON Journal.`,
        });
      }}
      className={`group block rounded-[4px] ${FOCUS}`}
    >
      <TiltCard max={6} hoverScale={1.012} className="rounded-[4px]">
        <div className="preserve-3d relative">
          <ParallaxImage
            src={article.image}
            alt={article.title}
            strength={0.12}
            sizes="(min-width: 768px) 30vw, 100vw"
            className="aspect-[4/5] rounded-[4px] bg-bone shadow-[0_30px_60px_-35px_rgba(14,13,12,0.55)]"
            imgClassName="transition-transform duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.08]"
          />
          {/* soft vignette so the chip reads on bright images */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[4px] bg-gradient-to-b from-ink/25 via-transparent to-transparent"
          />
          <span
            aria-hidden="true"
            className="absolute left-4 top-4 rounded-full bg-paper/90 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-ink shadow-[0_10px_24px_-12px_rgba(14,13,12,0.6)] backdrop-blur-sm"
            style={{ transform: "translateZ(36px)" }}
          >
            No. {String(index + 1).padStart(2, "0")}
          </span>
          <span
            aria-hidden="true"
            className="absolute bottom-4 right-4 grid h-11 w-11 place-items-center rounded-full bg-ink text-cream opacity-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:opacity-100"
            style={{ transform: "translateZ(48px)" }}
          >
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} />
          </span>
        </div>
      </TiltCard>

      <div className="mt-7">
        <p className="eyebrow text-plum">{article.tag}</p>
        <h3 className="mt-3 text-balance font-display text-[1.8rem] font-light leading-[1.1] tracking-[-0.01em] text-ink">
          {article.title}
        </h3>
        <span className="mt-6 inline-flex items-center gap-2.5 text-[12px] font-medium uppercase tracking-[0.22em] text-ink">
          <span className="relative pb-1.5">
            Read article
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-0 h-px w-full bg-ink/20"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-plum transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
            />
          </span>
          <ArrowUpRight
            aria-hidden="true"
            className="h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:rotate-45"
            strokeWidth={1.6}
          />
        </span>
      </div>
    </a>
  );
}
