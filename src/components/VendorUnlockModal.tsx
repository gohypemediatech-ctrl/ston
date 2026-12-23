"use client";

import Image from "next/image";
import {
  Building2,
  CheckCircle2,
  Copy,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { MarbleListing } from "@/data/marbles";

interface VendorUnlockModalProps {
  listing: MarbleListing | null;
  isUnlocked: boolean;
  onUnlock: (listingId: string) => void;
  onClose: () => void;
}

export function VendorUnlockModal({
  listing,
  onClose,
}: VendorUnlockModalProps) {
  if (!listing) return null;

  const copyText = (value: string, label: string) => {
    navigator.clipboard.writeText(value);
    toast.success(`${label} copied`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lot-modal-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-border bg-card shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 z-10 cursor-pointer border border-border bg-background/90 p-1.5 text-foreground transition hover:bg-muted"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid md:grid-cols-12">
          <div className="relative min-h-[220px] bg-muted md:col-span-5">
            <Image
              src={listing.image}
              alt={listing.name}
              fill
              className="object-cover"
            />
          </div>

          <div className="p-6 md:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
              {listing.origin} · {listing.thickness}
            </p>
            <h3
              id="lot-modal-title"
              className="mt-1 font-serif text-2xl font-medium text-foreground"
            >
              {listing.name}
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {listing.description}
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2 border-y border-border py-3 text-xs">
              <div>
                <span className="text-muted-foreground">Price</span>
                <p className="font-semibold text-foreground">
                  ₹{listing.pricePerSqFt}/sq.ft
                </p>
              </div>
              <div>
                <span className="text-muted-foreground">Stock</span>
                <p className="font-semibold text-foreground">
                  {listing.availableSqFt.toLocaleString("en-IN")} sq.ft
                </p>
              </div>
              <div>
                <span className="text-muted-foreground">Finish</span>
                <p className="font-semibold text-foreground">
                  {listing.finish}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                  Ready for Site Dispatch
                </span>
                <span className="inline-flex items-center gap-1 font-medium">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                  Quality Inspected
                </span>
              </div>

              <div className="space-y-2.5 border border-border bg-background p-4 text-xs">
                <div className="flex items-start gap-2.5">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <div>
                    <p className="font-semibold text-foreground">
                      STON Yard — {listing.vendor.city}
                    </p>
                    <p className="text-muted-foreground">
                      Min Order: {listing.vendor.minOrderSqFt} sq.ft ·{" "}
                      {listing.vendor.city}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="inline-flex items-center gap-2 font-medium text-foreground">
                    <Phone className="h-3.5 w-3.5 text-accent" />
                    {listing.vendor.phone}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText(listing.vendor.phone, "Phone")}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-accent hover:underline"
                  >
                    <Copy className="h-3 w-3" />
                    Copy
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-medium text-foreground">
                    <Mail className="h-3.5 w-3.5 text-accent" />
                    concierge@ston.in
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText("concierge@ston.in", "Email")}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-accent hover:underline"
                  >
                    <Copy className="h-3 w-3" />
                    Copy
                  </button>
                </div>

                <div className="flex items-start gap-2 pt-1">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                  <span className="text-muted-foreground">
                    {listing.vendor.yardAddress}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <a
                  href={`tel:${listing.vendor.phone.replace(/\s+/g, "")}`}
                  className="inline-flex items-center justify-center gap-2 bg-primary px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-primary-foreground transition hover:opacity-90"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call Stone Desk
                </a>
                <a
                  href={`https://wa.me/${listing.vendor.whatsapp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                    `Hi STON Team, I am interested in ${listing.name} (${listing.pricePerSqFt}/sq.ft). Please share slab photos and availability.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 border border-primary bg-background px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-foreground transition hover:bg-muted"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp Desk
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
