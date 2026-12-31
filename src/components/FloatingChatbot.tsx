"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { CheckCircle2, ImagePlus, MessageCircle, Send, X } from "lucide-react";
import { toast } from "sonner";

type TopicKey = "find" | "verify" | "visit";

const TOPICS: { key: TopicKey; label: string; prompt: string }[] = [
  {
    key: "find",
    label: "Find My Stone",
    prompt: "Share a stone photo or describe the marble/look you have in mind.",
  },
  {
    key: "verify",
    label: "Verify Price & Quality",
    prompt: "Share your quoted rate (₹/sq.ft), stone name, or upload the quote.",
  },
  {
    key: "visit",
    label: "Stockyard Visit",
    prompt: "Tell us your city and tentative budget so we can arrange a visit.",
  },
];

export function FloatingChatbot() {
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState<TopicKey>("find");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [requirement, setRequirement] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string>("");
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<{ topic?: TopicKey }>;
      if (custom.detail?.topic) {
        setTopic(custom.detail.topic);
      }
      setSubmitted(false);
      setOpen(true);
    };
    window.addEventListener("ston:open-chat", handler);
    return () => window.removeEventListener("ston:open-chat", handler);
  }, []);

  const activeTopic = TOPICS.find((t) => t.key === topic) ?? TOPICS[0];

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image file (JPG, PNG, WEBP).");
      return;
    }
    const url = URL.createObjectURL(file);
    setImagePreview(url);
    setImageName(file.name);
  };

  const clearImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(null);
    setImageName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanReq = requirement.trim();

    if (!cleanName) {
      toast.error("Please enter your name.");
      return;
    }
    if (cleanPhone.replace(/\D/g, "").length < 10) {
      toast.error("Please enter a valid 10-digit phone number.");
      return;
    }
    if (!cleanReq && !imagePreview) {
      toast.error("Please share your requirement or upload a stone photo.");
      return;
    }

    setSubmitted(true);
    toast.success("Request received. A STON specialist will reach out shortly.");
  };

  const resetForm = () => {
    setSubmitted(false);
    setName("");
    setPhone("");
    setRequirement("");
    clearImage();
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end sm:bottom-6 sm:right-6">
      {open && (
        <div
          role="dialog"
          aria-label="STON Stone Concierge"
          className="mb-3 w-[calc(100vw-2.5rem)] max-w-[370px] overflow-hidden rounded-2xl border border-[#E5DDD0] bg-[#FAF8F5] text-[#1E2226] shadow-[0_24px_60px_rgba(0,0,0,0.35)]"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-[#141619] px-4 py-3.5 text-white">
            <div>
              <p className="eyebrow text-[#E7B96B]">
                STON Advisory Desk
              </p>
              <p className="font-sans text-base font-semibold">
                Smart Stone Concierge
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close concierge"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/20 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {submitted ? (
            <div className="p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#9E6F24]" />
              <h3 className="mt-3 font-sans text-xl font-semibold text-[#1E2226]">
                Thank you, {name.trim()}.
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#1E2226]/75">
                Our senior stone consultant has received your{" "}
                <span className="font-semibold">{activeTopic.label}</span> request
                {imageName ? ` with "${imageName}"` : ""} and will contact you on{" "}
                <span className="font-semibold">{phone.trim()}</span> shortly.
              </p>
              <button
                type="button"
                onClick={resetForm}
                className="mt-5 inline-flex cursor-pointer items-center justify-center rounded-full bg-[#141619] px-5 py-2 text-xs font-medium text-white hover:bg-black"
              >
                Submit Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 p-4">
              {/* Quick Topic Pills */}
              <div className="flex flex-wrap gap-1.5">
                {TOPICS.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTopic(item.key)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                      topic === item.key
                        ? "bg-[#141619] text-white"
                        : "border border-[#D8CFC2] bg-white text-[#1E2226]/80 hover:border-[#9E6F24]"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <p className="text-[11px] leading-relaxed text-[#1E2226]/70">
                {activeTopic.prompt}
              </p>

              {/* Name & Phone */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name *"
                  aria-label="Your Name"
                  className="w-full rounded-lg border border-[#D8CFC2] bg-white px-3 py-2 text-xs text-[#1E2226] placeholder:text-[#1E2226]/45 focus:border-[#9E6F24] focus:outline-none"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number *"
                  aria-label="Phone Number"
                  className="w-full rounded-lg border border-[#D8CFC2] bg-white px-3 py-2 text-xs text-[#1E2226] placeholder:text-[#1E2226]/45 focus:border-[#9E6F24] focus:outline-none"
                />
              </div>

              {/* Requirement */}
              <textarea
                rows={3}
                value={requirement}
                onChange={(e) => setRequirement(e.target.value)}
                placeholder="Share stone name, quoted rate, area (sq.ft), or city..."
                aria-label="Your Requirement"
                className="w-full resize-none rounded-lg border border-[#D8CFC2] bg-white px-3 py-2 text-xs text-[#1E2226] placeholder:text-[#1E2226]/45 focus:border-[#9E6F24] focus:outline-none"
              />

              {/* Stone Image Upload */}
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="ston-chatbot-upload"
                />
                {imagePreview ? (
                  <div className="flex items-center justify-between rounded-lg border border-[#D8CFC2] bg-white p-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imagePreview}
                        alt="Uploaded stone preview"
                        className="h-10 w-10 shrink-0 rounded object-cover"
                      />
                      <span className="truncate text-[11px] font-medium text-[#1E2226]">
                        {imageName}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={clearImage}
                      aria-label="Remove uploaded image"
                      className="ml-2 cursor-pointer text-[#1E2226]/60 hover:text-[#1E2226]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <label
                    htmlFor="ston-chatbot-upload"
                    className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#C2A271] bg-white/70 px-3 py-2 text-xs font-medium text-[#7A561A] transition-colors hover:bg-white"
                  >
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    Upload Stone Photo or Quote Sheet
                  </label>
                )}
              </div>

              <button
                type="submit"
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#141619] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-black"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                Request Specialist Callback
              </button>
            </form>
          )}
        </div>
      )}

      {/* Floating Launcher Pill */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? "Close Stone Concierge" : "Open Stone Concierge"}
        className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#E7B96B]/45 bg-[#141619] px-4 py-3 text-xs font-semibold text-white shadow-[0_12px_32px_rgba(0,0,0,0.35)] transition-transform hover:scale-[1.02] hover:bg-[#1E2226] sm:px-5 sm:text-sm"
      >
        <MessageCircle className="h-4 w-4 text-[#E7B96B]" aria-hidden="true" />
        <span>{open ? "Close Concierge" : "Ask STON Concierge"}</span>
      </button>
    </div>
  );
}
