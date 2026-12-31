"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useReducedMotionSafe } from "@/components/fx";
import { Layers, X } from "lucide-react";
import { toast } from "sonner";
import {
  EASE_EXPO,
  Reveal,
  SPRING_SOFT,
  SplitReveal,
  StonButton,
} from "@/components/fx";
import { VISUALIZE } from "@/data/site";

/* ─────────────────────────────────────────────────────────────
   Stones you can "apply" — swatch crop + matching room preview
   ───────────────────────────────────────────────────────────── */

interface Stone {
  id: string;
  label: string;
  name: string;
  swatch: string;
  /** Focal point of the crop used for the swatch texture. */
  swatchPos: string;
  swatchZoom: number;
  room: string;
  roomPos: string;
  roomAlt: string;
}

const STONES: Stone[] = [
  {
    id: "nero",
    label: "Nero",
    name: "Nero Marquina",
    swatch: "/images/editorial-nero.jpg",
    swatchPos: "45% 52%",
    swatchZoom: 3.4,
    room: "/images/editorial-nero.jpg",
    roomPos: "50% 50%",
    roomAlt: "A Nero Marquina black marble slab standing in a softly lit room",
  },
  {
    id: "verde",
    label: "Verde",
    name: "Emerald Green Onyx",
    swatch: "/images/editorial-green-onyx.jpg",
    swatchPos: "50% 42%",
    swatchZoom: 3.2,
    room: "/images/editorial-green-onyx.jpg",
    roomPos: "50% 50%",
    roomAlt: "An emerald green onyx slab in a sunlit stone courtyard",
  },
  {
    id: "travertine",
    label: "Travertine",
    name: "Roman Beige Travertine",
    swatch: "/images/marble-travertine.jpg",
    swatchPos: "72% 52%",
    swatchZoom: 3.4,
    room: "/images/banner-stairs.jpg",
    roomPos: "55% 50%",
    roomAlt: "A curved travertine staircase with warm LED-lit treads",
  },
  {
    id: "makrana",
    label: "Makrana",
    name: "Makrana Albeta",
    swatch: "/images/arrival-makrana-albeta.jpg",
    swatchPos: "50% 90%",
    swatchZoom: 2.6,
    room: "/images/arrival-makrana-albeta.jpg",
    roomPos: "50% 62%",
    roomAlt: "A bright living room with white Makrana marble flooring",
  },
  {
    id: "statuario",
    label: "Statuario",
    name: "Statuario Venato",
    swatch: "/images/marble-kitchen.jpg",
    swatchPos: "42% 58%",
    swatchZoom: 2.4,
    room: "/images/hero-marble.jpg",
    roomPos: "50% 50%",
    roomAlt: "A kitchen with a Statuario marble island and marble floor",
  },
];

const DEFAULT_STONE = 3;

const ROOM_PREVIEWS: Record<
  string,
  { image: string; alt: string; stoneIndex: number; pos?: string }
> = {
  Living: {
    image: "/images/arrival-makrana-albeta.jpg",
    alt: "A bright modern living room with white Makrana marble flooring",
    stoneIndex: 3,
    pos: "50% 62%",
  },
  Kitchen: {
    image: "/images/hero-marble.jpg",
    alt: "A modern kitchen with a Statuario marble island and floor",
    stoneIndex: 4,
    pos: "50% 50%",
  },
  Bathroom: {
    image: "/images/viz-bathroom.jpg",
    alt: "A luxury bathroom with white Statuario marble walls and flooring",
    stoneIndex: 4,
    pos: "50% 50%",
  },
  Bedroom: {
    image: "/images/viz-bedroom.jpg",
    alt: "A master bedroom with Roman beige travertine flooring and marble wall",
    stoneIndex: 2,
    pos: "50% 50%",
  },
  Worship: {
    image: "/images/viz-worship.jpg",
    alt: "A serene pooja and worship room crafted in pure white Makrana marble",
    stoneIndex: 3,
    pos: "50% 50%",
  },
  Dining: {
    image: "/images/viz-dining.jpg",
    alt: "A luxury dining room with a Nero Marquina black marble feature wall",
    stoneIndex: 0,
    pos: "50% 50%",
  },
};

/* lg breakpoint (stronger tilt + depth on desktop) */
const LG = "(min-width: 1024px)";
function subscribeLg(cb: () => void) {
  const m = window.matchMedia(LG);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
const useIsLg = () =>
  useSyncExternalStore(subscribeLg, () => window.matchMedia(LG).matches, () => false);

/** Swatch texture: a zoomed crop of an editorial photo. */
function SwatchTexture({ stone, sizes }: { stone: Stone; sizes: string }) {
  return (
    <Image
      src={stone.swatch}
      alt=""
      fill
      sizes={sizes}
      className="object-cover"
      style={{
        objectPosition: stone.swatchPos,
        transform: `scale(${stone.swatchZoom})`,
        transformOrigin: stone.swatchPos,
      }}
    />
  );
}

export function VisualizeSection() {
  const reduce = useReducedMotionSafe();
  const isLg = useIsLg();
  const sectionRef = useRef<HTMLElement>(null);
  const faceRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [stoneIndex, setStoneIndex] = useState(DEFAULT_STONE);
  const [wipe, setWipe] = useState({ x: 50, y: 100, seq: 1 });
  const [room, setRoom] = useState<string>(VISUALIZE.rooms[0]);
  const [previewMode, setPreviewMode] = useState<"room" | "stone">("room");
  const [upload, setUpload] = useState<string | null>(null);
  const stone = STONES[stoneIndex];
  const activeRoom = ROOM_PREVIEWS[room] ?? ROOM_PREVIEWS.Kitchen;
  const activeSrc = previewMode === "room" ? activeRoom.image : stone.room;
  const activeAlt = previewMode === "room" ? activeRoom.alt : stone.roomAlt;
  const activePos = previewMode === "room" ? (activeRoom.pos ?? "50% 50%") : stone.roomPos;
  const activeKey = previewMode === "room" ? `room-${room}` : `stone-${stone.id}`;

  // Revoke the previous object URL whenever it changes / on unmount.
  useEffect(() => {
    if (!upload) return;
    return () => URL.revokeObjectURL(upload);
  }, [upload]);

  /* ── 3D stage motion ──────────────────────────────────── */
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "center center"],
  });
  const enter = useSpring(scrollYProgress, { stiffness: 80, damping: 24, mass: 0.5 });
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spx = useSpring(px, SPRING_SOFT);
  const spy = useSpring(py, SPRING_SOFT);

  const baseY = reduce ? -6 : isLg ? -14 : -7;
  const baseX = reduce ? 3 : isLg ? 6 : 4;
  const rotateY = useTransform([enter, spx], ([e, m]: number[]) =>
    reduce ? baseY : baseY - (1 - e) * 16 + m * 12
  );
  const rotateX = useTransform([enter, spy], ([e, m]: number[]) =>
    reduce ? baseX : baseX + (1 - e) * 10 - m * 9
  );
  const stageY = useTransform(enter, [0, 1], reduce ? [0, 0] : [80, 0]);

  const depth = isLg ? 1 : 0.55;
  const edge = isLg ? 26 : 16;

  const handlePointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };

  const chooseStone = (i: number, e: ReactMouseEvent<HTMLButtonElement>) => {
    if (i === stoneIndex && previewMode === "stone") return;
    const face = faceRef.current?.getBoundingClientRect();
    const btn = e.currentTarget.getBoundingClientRect();
    let x = 50;
    let y = 100;
    if (face && face.width > 0) {
      x = ((btn.left + btn.width / 2 - face.left) / face.width) * 100;
      y = ((btn.top + btn.height / 2 - face.top) / face.height) * 100;
    }
    setWipe((w) => ({ x, y, seq: w.seq + 1 }));
    setStoneIndex(i);
    setPreviewMode("stone");
  };

  const chooseRoom = (nextRoom: string) => {
    setRoom(nextRoom);
    setUpload(null);
    setPreviewMode("room");
    const matched = ROOM_PREVIEWS[nextRoom];
    if (matched) setStoneIndex(matched.stoneIndex);
    setWipe((w) => ({ x: 50, y: 50, seq: w.seq + 1 }));
  };

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    setUpload(URL.createObjectURL(file));
    setWipe((w) => ({ x: 50, y: 50, seq: w.seq + 1 }));
    toast.success("Photo added — choose a stone to preview");
  };

  const clip = (r: number) => `circle(${r}% at ${wipe.x}% ${wipe.y}%)`;
  const wipeTransition = reduce
    ? { duration: 0.5 }
    : { duration: 0.9, ease: EASE_EXPO };
  const wipeInitial = reduce ? { opacity: 0 } : { clipPath: clip(0), scale: 1.08 };
  const wipeAnimate = reduce ? { opacity: 1 } : { clipPath: clip(150), scale: 1 };

  return (
    <section
      ref={sectionRef}
      id="visualize"
      className="relative overflow-hidden bg-white py-16 sm:py-24 lg:py-24 text-ink"
    >
      {/* ── Background depth layers ───────────────────────── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 45% 55% at 72% 55%, rgba(194,162,113,0.16), transparent 70%), radial-gradient(ellipse 35% 40% at 15% 85%, rgba(91,31,58,0.06), transparent 70%)",
        }}
      />

      <div className="site-container relative grid items-center gap-20 lg:grid-cols-12 lg:gap-10">
        {/* ── Copy ───────────────────────────────────────── */}
        <div className="lg:col-span-5">
          <Reveal>
            <p className="eyebrow flex items-center gap-4 text-plum">
              {VISUALIZE.eyebrow}
            </p>
          </Reveal>
          <SplitReveal
            as="h2"
            text={VISUALIZE.title}
            accentWords={[7]}
            accentClassName="text-plum"
            className="mt-5 font-sans text-3xl font-medium leading-[1.12] tracking-tight text-ink sm:text-4xl lg:text-[42px]"
          />
          <Reveal delay={0.15}>
            <p className="mt-5 max-w-lg font-sans text-sm leading-relaxed text-ink/70 sm:text-base">
              {VISUALIZE.body}
            </p>
          </Reveal>

          <Reveal delay={0.25}>
            <div className="mt-10">
              <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-ink/45">
                Your space
              </p>
              <div role="group" aria-label="Room type" className="mt-4 flex flex-wrap gap-2">
                {VISUALIZE.rooms.map((r) => {
                  const on = r === room;
                  return (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={on}
                      onClick={() => chooseRoom(r)}
                      className={`h-11 rounded-full border px-5 text-[11px] font-medium uppercase tracking-[0.2em] transition-[background-color,color,border-color,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                        on
                          ? "-translate-y-0.5 border-ink bg-ink text-cream shadow-[0_10px_24px_-12px_rgba(14,13,12,0.6)]"
                          : "border-ink/15 bg-paper/60 text-ink/70 hover:border-ink/45 hover:text-ink"
                      }`}
                    >
                      {r}
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.35}>
            <div className="mt-11 flex flex-wrap items-center gap-4">
              <StonButton variant="plum" onClick={() => fileRef.current?.click()}>
                {VISUALIZE.ctas[0]}
              </StonButton>
              <StonButton variant="ghost-ink" href="#contact">
                {VISUALIZE.ctas[1]}
              </StonButton>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
                onChange={handleFile}
              />
            </div>
            <p className="mt-6 text-[13px] text-ink/50">
              Floor in one stone, wall in another — preview them together.
            </p>
          </Reveal>
        </div>

        {/* ── 3D preview stage ───────────────────────────── */}
        <div className="lg:col-span-7 lg:pl-8">
          <motion.div
            className="relative mx-auto w-full max-w-[780px] pb-16 pt-6 sm:pb-20"
            style={{ perspective: "1600px", y: stageY }}
            onPointerMove={handlePointer}
            onPointerLeave={() => {
              px.set(0);
              py.set(0);
            }}
          >
            <motion.div
              className="preserve-3d relative"
              style={{ rotateX, rotateY }}
            >
              {/* long soft shadow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[4%] rounded-[8px] bg-ink/45 blur-[42px]"
                style={{
                  transform: `translate3d(9%, 13%, ${-160 * depth}px)`,
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[12%] -bottom-[14%] h-[16%] rounded-[50%] bg-ink/35 blur-[30px]"
                style={{ transform: `translateZ(${-60 * depth}px)` }}
              />

              {/* Frame face */}
              <div
                ref={faceRef}
                className="relative aspect-[4/3] w-full overflow-hidden rounded-[4px] bg-bone shadow-[0_2px_0_rgba(255,255,255,0.6)_inset] ring-1 ring-ink/10"
              >
                {upload ? (
                  <>
                    <motion.div
                      key={upload}
                      className="absolute inset-0"
                      initial={wipeInitial}
                      animate={wipeAnimate}
                      transition={wipeTransition}
                    >
                      <Image
                        src={upload}
                        alt="Your room photo"
                        fill
                        unoptimized
                        sizes="(min-width: 1024px) 50vw, 92vw"
                        className="object-cover"
                      />
                    </motion.div>
                    {/* applied stone sample */}
                    <div className="absolute right-[5%] top-[7%] w-[30%]">
                      <div className="relative aspect-square rounded-[4px] border-2 border-dashed border-paper/90 p-1.5 shadow-[0_20px_40px_-16px_rgba(14,13,12,0.7)]">
                        <div className="relative h-full w-full overflow-hidden rounded-[2px] bg-graphite">
                          <AnimatePresence initial={false}>
                            <motion.div
                              key={stone.id}
                              className="absolute inset-0"
                              style={{ zIndex: wipe.seq }}
                              initial={reduce ? { opacity: 0 } : { clipPath: "circle(0% at 50% 100%)" }}
                              animate={reduce ? { opacity: 1 } : { clipPath: "circle(150% at 50% 100%)" }}
                              exit={{ scale: 1.04, transition: { duration: 0.9 } }}
                              transition={wipeTransition}
                            >
                              <SwatchTexture stone={stone} sizes="320px" />
                            </motion.div>
                          </AnimatePresence>
                        </div>
                        <span className="absolute -left-3 -top-3 grid h-7 w-7 place-items-center rounded-full bg-plum text-[12px] font-medium text-paper shadow-lg ring-2 ring-paper">
                          1
                        </span>
                      </div>
                      <p className="mt-2 rounded-full bg-ink/70 px-3 py-1 text-center text-[11px] uppercase tracking-[0.2em] text-paper backdrop-blur-sm">
                        Surface 1 · {stone.label}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setUpload(null)}
                      aria-label="Remove your photo"
                      className="absolute left-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-paper/90 text-ink shadow-md transition-colors hover:bg-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
                    >
                      <X className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                    </button>
                  </>
                ) : (
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={activeKey}
                      className="absolute inset-0"
                      style={{ zIndex: wipe.seq }}
                      initial={wipeInitial}
                      animate={wipeAnimate}
                      exit={{ scale: 1.05, transition: { duration: 0.95, ease: EASE_EXPO } }}
                      transition={wipeTransition}
                    >
                      <Image
                        src={activeSrc}
                        alt={activeAlt}
                        fill
                        sizes="(min-width: 1024px) 50vw, 92vw"
                        className="object-cover"
                        style={{ objectPosition: activePos }}
                      />
                    </motion.div>
                  </AnimatePresence>
                )}

                {/* glass sheen + inner vignette */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[200]"
                  style={{
                    background:
                      "linear-gradient(120deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 28%, rgba(255,255,255,0) 72%, rgba(255,255,255,0.08) 100%), radial-gradient(ellipse 80% 80% at 50% 50%, transparent 60%, rgba(14,13,12,0.25))",
                  }}
                />
              </div>

              {/* thick slab edge — right face */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-full top-0 h-full overflow-hidden rounded-r-[3px]"
                style={{
                  width: edge,
                  transformOrigin: "left center",
                  transform: "rotateY(90deg)",
                }}
              >
                <SwatchTexture stone={stone} sizes="120px" />
                <span
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to right, rgba(255,255,255,0.35), rgba(14,13,12,0.35) 30%, rgba(14,13,12,0.6))",
                  }}
                />
              </div>
              {/* thick slab edge — bottom face */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-full w-full overflow-hidden rounded-b-[3px]"
                style={{
                  height: edge,
                  transformOrigin: "top center",
                  transform: "rotateX(-90deg)",
                }}
              >
                <SwatchTexture stone={stone} sizes="400px" />
                <span
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to bottom, rgba(255,255,255,0.3), rgba(14,13,12,0.4) 35%, rgba(14,13,12,0.65))",
                  }}
                />
              </div>

              {/* status chip — floats at mid depth */}
              <div
                className="absolute -left-3 top-[9%] sm:-left-8"
                style={{ transform: `translateZ(${70 * depth}px)` }}
              >
                <div className="flex items-center gap-3 rounded-full bg-paper/95 py-2.5 pl-3 pr-5 shadow-[0_24px_50px_-18px_rgba(14,13,12,0.55)] ring-1 ring-ink/10">
                  <span className="relative grid h-6 w-6 place-items-center">
                    <span className="animate-pulse-ring absolute inset-0 rounded-full bg-plum/40" />
                    <span className="relative h-2 w-2 rounded-full bg-plum" />
                  </span>
                  <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-ink">
                    {upload ? "Your photo" : room} · 1 surface · Render
                  </span>
                </div>
              </div>

              {/* applied stone tag — floats deeper, top right */}
              {!upload && (
                <div
                  className="absolute -right-2 top-[-5%] hidden sm:block lg:-right-6"
                  style={{ transform: `translateZ(${40 * depth}px)` }}
                >
                  <div className="flex items-center gap-3 rounded-[6px] bg-ink/90 py-2 pl-2 pr-4 text-cream shadow-[0_24px_50px_-18px_rgba(14,13,12,0.7)] backdrop-blur">
                    <span className="relative h-8 w-8 overflow-hidden rounded-[3px] ring-1 ring-cream/20">
                      <SwatchTexture stone={stone} sizes="96px" />
                    </span>
                    <span className="leading-tight">
                      <span className="block text-[11px] uppercase tracking-[0.22em] text-gold">
                        <Layers className="-mt-0.5 mr-1.5 inline h-3 w-3" strokeWidth={1.6} aria-hidden="true" />
                        Applied
                      </span>
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={stone.id}
                          className="block font-sans text-base font-medium"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.35, ease: EASE_EXPO }}
                        >
                          {stone.name}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                  </div>
                </div>
              )}

              {/* swatch palette — floats in front */}
              <div
                className="absolute inset-x-0 -bottom-12 flex justify-center sm:-bottom-14"
                style={{ transform: `translateZ(${130 * depth}px)` }}
              >
                <div
                  role="radiogroup"
                  aria-label="Choose a stone to preview"
                  className="flex items-start gap-2 rounded-[22px] bg-paper/95 px-3 pb-2.5 pt-3 shadow-[0_40px_70px_-24px_rgba(14,13,12,0.6)] ring-1 ring-ink/10 sm:gap-3 sm:px-4"
                >
                  {STONES.map((s, i) => {
                    const on = i === stoneIndex;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        aria-label={`Preview ${s.name}`}
                        onClick={(e) => chooseStone(i, e)}
                        className="group flex w-[52px] flex-col items-center gap-1.5 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:w-[68px]"
                      >
                        <span
                          className={`relative block h-11 w-11 overflow-hidden rounded-full ring-offset-2 ring-offset-paper transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:h-14 sm:w-14 ${
                            on
                              ? "-translate-y-1.5 shadow-[0_14px_24px_-10px_rgba(14,13,12,0.7)] ring-2 ring-gold"
                              : "shadow-[0_6px_14px_-8px_rgba(14,13,12,0.5)] ring-1 ring-ink/15 group-hover:-translate-y-1"
                          }`}
                        >
                          <SwatchTexture stone={s} sizes="240px" />
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 rounded-full"
                            style={{
                              background:
                                "radial-gradient(circle at 30% 25%, rgba(255,255,255,0.45), transparent 45%)",
                            }}
                          />
                        </span>
                        <span
                          className={`text-[11px] tracking-[0.04em] transition-colors ${
                            on ? "font-medium text-ink" : "text-ink/55"
                          }`}
                        >
                          {s.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
