"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, PhoneCall, X } from "lucide-react";
import { toast } from "sonner";

const SERVICES = [
  "Find My Stone",
  "Price & Quality Verification",
  "Stockyard Visit",
] as const;

type ServiceOption = (typeof SERVICES)[number];

export function LeadCapturePopup() {
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [service, setService] = useState<ServiceOption>("Find My Stone");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [requirement, setRequirement] = useState("");

  useEffect(() => {
    if (open || submitted) return;
    const timer = window.setTimeout(() => {
      setOpen(true);
    }, 10000);
    return () => window.clearTimeout(timer);
  }, [open, submitted]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();

    if (!cleanName) {
      toast.error("Please enter your name.");
      return;
    }
    if (cleanPhone.replace(/\D/g, "").length < 10) {
      toast.error("Please enter a valid 10-digit phone number.");
      return;
    }

    setSubmitted(true);
    toast.success("Details submitted. Our senior stone specialist will call you shortly.");
    window.setTimeout(() => {
      setOpen(false);
    }, 1800);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-popup-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#E5DDD0] bg-[#FAF8F5] text-[#141619] shadow-[0_32px_90px_rgba(0,0,0,0.45)]">
        {/* Top dark header */}
        <div className="flex items-start justify-between bg-[#141619] px-6 py-5 text-white">
          <div>
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-[#E7B96B]">
              STON Advisory
            </p>
            <h2
              id="lead-popup-title"
              className="mt-1.5 font-sans text-xl font-semibold tracking-tight sm:text-2xl"
            >
              Speak with a Stone Specialist
            </h2>
            <p className="mt-1 font-sans text-xs text-white/70">
              Share your details for unbiased pricing &amp; stockyard guidance.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close popup"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center">
            <CheckCircle2 className="mx-auto h-11 w-11 text-[#8C6B43]" />
            <h3 className="mt-3 font-sans text-xl font-semibold text-[#141619]">
              Thank you, {name.trim()}.
            </h3>
            <p className="mt-2 font-sans text-sm text-[#141619]/70">
              A STON specialist will reach out on{" "}
              <span className="font-semibold">{phone.trim()}</span> shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 p-6">
            {/* Service selection */}
            <div>
              <p className="mb-2 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#141619]/60">
                How can we help?
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SERVICES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setService(item)}
                    className={`cursor-pointer rounded-full px-3 py-1.5 font-sans text-xs font-medium transition-colors ${
                      service === item
                        ? "bg-[#141619] text-white"
                        : "border border-[#D8CFC2] bg-white text-[#141619]/80 hover:border-[#8C6B43]"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name *"
                aria-label="Your Name"
                className="w-full rounded-lg border border-[#D8CFC2] bg-white px-3.5 py-2.5 font-sans text-sm text-[#141619] placeholder:text-[#141619]/45 focus:border-[#8C6B43] focus:outline-none"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone Number *"
                aria-label="Phone Number"
                className="w-full rounded-lg border border-[#D8CFC2] bg-white px-3.5 py-2.5 font-sans text-sm text-[#141619] placeholder:text-[#141619]/45 focus:border-[#8C6B43] focus:outline-none"
              />
            </div>

            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City (e.g. Delhi, Mumbai, Bengaluru)"
              aria-label="City"
              className="w-full rounded-lg border border-[#D8CFC2] bg-white px-3.5 py-2.5 font-sans text-sm text-[#141619] placeholder:text-[#141619]/45 focus:border-[#8C6B43] focus:outline-none"
            />

            <textarea
              rows={2}
              value={requirement}
              onChange={(e) => setRequirement(e.target.value)}
              placeholder="Marble requirement, approx. sq.ft, or quoted rate..."
              aria-label="Requirement"
              className="w-full resize-none rounded-lg border border-[#D8CFC2] bg-white px-3.5 py-2.5 font-sans text-sm text-[#141619] placeholder:text-[#141619]/45 focus:border-[#8C6B43] focus:outline-none"
            />

            <button
              type="submit"
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#141619] px-5 py-3 font-sans text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#5B1F3A]"
            >
              <PhoneCall className="h-4 w-4 text-[#E7B96B]" aria-hidden="true" />
              Request Specialist Call
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
