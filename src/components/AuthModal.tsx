"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useIsPresent,
} from "framer-motion";
import { useReducedMotionSafe } from "@/components/fx";
import { Lock, Mail, Phone, User, X } from "lucide-react";
import { toast } from "sonner";
import { setScrollLocked } from "@/components/SmoothScroll";
import { StonLogo } from "@/components/StonLogo";
import { EASE_EXPO, EASE_IN_OUT, StonButton } from "@/components/fx";
import { BRAND, MARQUEE_WORDS } from "@/data/site";

export interface DemoUser {
  name: string;
  contact: string;
}

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onLoginSuccess: (user: DemoUser) => void;
}

type Mode = "login" | "signup";

const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-gold";

export function AuthModal({ open, onClose, onLoginSuccess }: AuthModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <AuthDialog key="auth" onClose={onClose} onLoginSuccess={onLoginSuccess} />
      )}
    </AnimatePresence>
  );
}

function AuthDialog({
  onClose,
  onLoginSuccess,
}: {
  onClose: () => void;
  onLoginSuccess: (user: DemoUser) => void;
}) {
  const reduce = useReducedMotionSafe();
  const isPresent = useIsPresent();
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!isPresent) return;
    setScrollLocked(true);
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(
      () => firstFieldRef.current?.focus({ preventScroll: true }),
      380
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
      setScrollLocked(false);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [isPresent]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const displayName =
      mode === "signup" && name.trim()
        ? name.trim()
        : contact.split("@")[0] || "Buyer";

    onLoginSuccess({
      name: displayName,
      contact: contact.trim(),
    });

    toast.success(mode === "login" ? "Logged in successfully!" : "Account created!", {
      description: `Welcome, ${displayName}.`,
    });
    setName("");
    setContact("");
    setPassword("");
    onClose();
  };

  const closeOnBackdrop = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  const isPhone = /^\+?[0-9\s]+$/.test(contact);

  return (
    <motion.div
      className="fixed inset-0 z-[70]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      initial={{ opacity: 1 }}
      exit={{ opacity: 1 }}
    >
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-ink/75"
        initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
        animate={{ opacity: 1, backdropFilter: "blur(14px)" }}
        exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
        transition={{ duration: 0.6, ease: EASE_IN_OUT }}
      />

      <div
        data-lenis-prevent
        onClick={closeOnBackdrop}
        className="absolute inset-0 overflow-y-auto overscroll-contain"
      >
        <div
          onClick={closeOnBackdrop}
          className="flex min-h-full items-center justify-center p-3 sm:p-6"
          style={{ perspective: 1600 }}
        >
          <motion.div
            className="relative grid w-full max-w-[940px] overflow-hidden rounded-2xl bg-paper text-ink shadow-[0_80px_160px_-40px_rgba(0,0,0,0.85)] ring-1 ring-cream/10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)]"
            style={{ transformOrigin: "50% 100%" }}
            initial={
              reduce ? { opacity: 0 } : { opacity: 0, rotateX: 12, scale: 0.96, y: 70 }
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
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sign in"
              className={`absolute right-3 top-3 z-30 grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-ink/15 bg-paper/80 text-ink backdrop-blur-md transition-colors duration-300 hover:bg-white sm:right-4 sm:top-4 ${FOCUS_RING}`}
            >
              <X aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
            </button>

            {/* Brand column */}
            <div className="relative hidden min-h-[600px] overflow-hidden bg-ink text-cream md:block">
              <motion.div
                className="absolute inset-0"
                initial={reduce ? false : { scale: 1.2 }}
                animate={{ scale: 1.04 }}
                transition={{ duration: 1.8, ease: EASE_EXPO }}
              >
                <Image
                  src="/images/editorial-nero.jpg"
                  alt=""
                  fill
                  sizes="420px"
                  className="object-cover opacity-70"
                />
              </motion.div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/20 to-ink/90"
              />
              <div
                aria-hidden="true"
                className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-plum/50 blur-3xl"
              />
              <div className="relative flex h-full flex-col justify-between p-9">
                <StonLogo tone="light" size="md" showSubtitle className="items-start" />
                <div>
                  <span className="hairline-gold block w-24" />
                  <p className="mt-6 font-display text-[34px] font-light leading-[0.98] tracking-[-0.01em]">
                    {MARQUEE_WORDS[0]}.
                    <br />
                    <em className="text-vein">{MARQUEE_WORDS[1]}.</em>
                  </p>
                  <p className="mt-5 max-w-[18rem] text-[14px] font-light leading-relaxed text-cream/60">
                    {BRAND.footerTagline}
                  </p>
                </div>
              </div>
            </div>

            {/* Form column */}
            <div className="relative flex min-h-[640px] flex-col p-6 pt-8 sm:min-h-[680px] sm:p-10 sm:pt-12">
              <motion.div
                className="flex flex-1 flex-col"
                initial={reduce ? false : { opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.18, ease: EASE_EXPO }}
              >
                <p className="eyebrow flex items-center gap-3 text-plum">
                  STON account
                </p>
                <h2
                  id="auth-modal-title"
                  className="mt-4 font-display text-[clamp(2.15rem,3.75vw,2.75rem)] font-light leading-[0.95] tracking-[-0.02em]"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={mode}
                      className="inline-block"
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -14 }}
                      transition={{ duration: 0.35, ease: EASE_EXPO }}
                    >
                      {mode === "login" ? (
                        <>
                          Welcome <em className="text-plum">back</em>
                        </>
                      ) : (
                        <>
                          Create your <em className="text-plum">account</em>
                        </>
                      )}
                    </motion.span>
                  </AnimatePresence>
                </h2>
                <p className="mt-3 text-[15px] font-light leading-relaxed text-ink/60">
                  Save your shortlisted marble lots and manage site enquiries.
                </p>

                {/* Mode switch */}
                <div
                  role="tablist"
                  aria-label="Account mode"
                  className="relative mt-7 grid grid-cols-2 rounded-full border border-ink/10 bg-white p-1"
                >
                  {(["login", "signup"] as const).map((m) => {
                    const selected = mode === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setMode(m)}
                        className={`relative h-11 cursor-pointer rounded-full text-[11px] font-medium uppercase tracking-[0.22em] transition-colors duration-500 ${
                          selected ? "text-cream" : "text-ink/55 hover:text-ink"
                        } ${FOCUS_RING}`}
                      >
                        {selected && (
                          <motion.span
                            layoutId="ston-auth-pill"
                            aria-hidden="true"
                            className="absolute inset-0 rounded-full bg-ink"
                            transition={{ type: "spring", stiffness: 380, damping: 34 }}
                          />
                        )}
                        <span className="relative">{m === "login" ? "Sign in" : "Sign up"}</span>
                      </button>
                    );
                  })}
                </div>

                <form onSubmit={handleSubmit} className="relative mt-7 flex flex-col gap-6">
                  <AnimatePresence initial={false} mode="popLayout">
                    {mode === "signup" && (
                      <motion.div
                        key="name"
                        initial={reduce ? { opacity: 0 } : { opacity: 0, y: -18, rotateX: -40 }}
                        animate={{ opacity: 1, y: 0, rotateX: 0 }}
                        exit={{ opacity: 0, y: -12, transition: { duration: 0.25 } }}
                        transition={{ duration: 0.6, ease: EASE_EXPO }}
                        style={{ transformOrigin: "50% 0%", transformPerspective: 800 }}
                      >
                        <AuthField
                          id="auth-name"
                          label="Full name"
                          icon={<User aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />}
                          value={name}
                          onChange={setName}
                          autoComplete="name"
                          placeholder="Your name"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <motion.div layout="position" transition={{ duration: 0.55, ease: EASE_EXPO }}>
                    <AuthField
                      id="auth-contact"
                      label="Email or phone"
                      inputRef={firstFieldRef}
                      icon={
                        isPhone ? (
                          <Phone aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
                        ) : (
                          <Mail aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />
                        )
                      }
                      value={contact}
                      onChange={setContact}
                      autoComplete="username"
                      placeholder="name@example.com or +91"
                    />
                  </motion.div>

                  <motion.div layout="position" transition={{ duration: 0.55, ease: EASE_EXPO }}>
                    <AuthField
                      id="auth-password"
                      label="Password"
                      type="password"
                      icon={<Lock aria-hidden="true" className="h-4 w-4" strokeWidth={1.5} />}
                      value={password}
                      onChange={setPassword}
                      autoComplete={mode === "login" ? "current-password" : "new-password"}
                      placeholder="••••••••"
                      minLength={4}
                    />
                  </motion.div>

                  <motion.div layout="position" transition={{ duration: 0.55, ease: EASE_EXPO }} className="pt-2">
                    <StonButton type="submit" variant="ink" magnetic={false} className="w-full" size="lg">
                      Continue
                    </StonButton>
                  </motion.div>
                </form>

                <p className="mt-auto border-t border-ink/10 pt-6 text-center text-[13px] text-ink/55">
                  {mode === "login" ? "New to STON?" : "Already have an account?"}{" "}
                  <button
                    type="button"
                    onClick={() => setMode(mode === "login" ? "signup" : "login")}
                    className={`cursor-pointer font-medium text-plum underline decoration-gold/60 underline-offset-4 transition-colors hover:text-plum-deep ${FOCUS_RING}`}
                  >
                    {mode === "login" ? "Sign up" : "Sign in"}
                  </button>
                </p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

interface AuthFieldProps {
  id: string;
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  minLength?: number;
  inputRef?: React.Ref<HTMLInputElement>;
}

function AuthField({
  id,
  label,
  icon,
  value,
  onChange,
  type = "text",
  autoComplete,
  placeholder,
  minLength,
  inputRef,
}: AuthFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="eyebrow block text-ink/55">
        {label}
      </label>
      <div className="relative mt-2">
        <span className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-ink/35">
          {icon}
        </span>
        <input
          ref={inputRef}
          id={id}
          type={type}
          required
          minLength={minLength}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          className="peer h-12 w-full border-b border-ink/20 bg-transparent pl-7 text-[15px] text-ink outline-none transition-colors placeholder:text-ink/30 focus:border-plum"
        />
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] peer-focus:scale-x-100"
        />
      </div>
    </div>
  );
}
