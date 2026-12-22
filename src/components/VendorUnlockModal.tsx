"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Building2,
  CheckCircle2,
  Copy,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Unlock,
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
  isUnlocked,
  onUnlock,
  onClose,
}: VendorUnlockModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "netbanking">("upi");
  const [processing, setProcessing] = useState(false);

  if (!listing) return null;

  const handlePayAndUnlock = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      onUnlock(listing.id);
      toast.success("Vendor details unlocked!", {
        description: `You can now contact ${listing.vendor.businessName} directly.`,
      });
    }, 600);
  };

  const copyText = (value: string, label: string) => {
    navigator.clipboard?.writeText(value);
    toast.success(`${label} copied to clipboard`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-border bg-card shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 z-10 cursor-pointer border border-border bg-card p-1.5 text-foreground hover:bg-muted"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid sm:grid-cols-5">
          <div className="relative min-h-[200px] bg-muted sm:col-span-2">
            <Image
              src={listing.image}
              alt={listing.name}
              fill
              className="object-cover"
            />
          </div>

          <div className="p-6 sm:col-span-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
              {listing.origin}
            </p>
            <h3 className="mt-1 font-serif text-2xl font-semibold text-foreground">
              {listing.name}
            </h3>

            <div className="mt-4 grid grid-cols-3 gap-2 border-y border-border py-3 text-xs">
              <div>
                <span className="text-muted-foreground">Rate</span>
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

            {!isUnlocked ? (
              <div className="mt-5">
                <div className="border border-border bg-muted/50 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-foreground">
                    <Lock className="h-3.5 w-3.5 text-accent" />
                    Unlock Direct Vendor Contact
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    Pay a one-time platform fee of{" "}
                    <strong className="text-foreground">
                      ₹{listing.unlockFee}
                    </strong>{" "}
                    to reveal the verified yard owner&apos;s phone number,
                    WhatsApp, email, and exact yard address in{" "}
                    <strong className="text-foreground">
                      {listing.vendor.city}
                    </strong>
                    .
                  </p>
                </div>

                <div className="mt-4">
                  <p className="text-xs font-medium text-foreground">
                    Select Payment Method (Frontend Preview)
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: "upi", label: "UPI / QR" },
                        { id: "card", label: "Card" },
                        { id: "netbanking", label: "NetBanking" },
                      ] as const
                    ).map((method) => (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setPaymentMethod(method.id)}
                        className={`cursor-pointer border py-2 text-xs font-medium transition ${
                          paymentMethod === method.id
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-foreground hover:bg-muted"
                        }`}
                      >
                        {method.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={processing}
                  onClick={handlePayAndUnlock}
                  className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 bg-primary px-5 py-3 text-xs font-semibold uppercase tracking-wider text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
                >
                  <Unlock className="h-4 w-4" />
                  {processing
                    ? "Verifying Payment..."
                    : `Pay ₹${listing.unlockFee} & Unlock Vendor`}
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                    Vendor Details Unlocked
                  </span>
                  {listing.vendor.gstVerified && (
                    <span className="inline-flex items-center gap-1 font-medium">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                      GST Verified
                    </span>
                  )}
                </div>

                <div className="space-y-2.5 border border-border bg-background p-4 text-xs">
                  <div className="flex items-start gap-2.5">
                    <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <div>
                      <p className="font-semibold text-foreground">
                        {listing.vendor.businessName}
                      </p>
                      <p className="text-muted-foreground">
                        Contact: {listing.vendor.contactPerson} ·{" "}
                        {listing.vendor.yearsInBusiness} yrs in business
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="inline-flex items-center gap-2 font-medium text-foreground">
                      <Phone className="h-4 w-4 text-accent" />
                      {listing.vendor.phone}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(listing.vendor.phone, "Phone")}
                      className="inline-flex cursor-pointer items-center gap-1 border border-border px-2 py-1 text-[11px] hover:bg-muted"
                    >
                      <Copy className="h-3 w-3" />
                      Copy
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-foreground">
                      <Mail className="h-4 w-4 text-accent" />
                      {listing.vendor.email}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(listing.vendor.email, "Email")}
                      className="inline-flex cursor-pointer items-center gap-1 border border-border px-2 py-1 text-[11px] hover:bg-muted"
                    >
                      <Copy className="h-3 w-3" />
                      Copy
                    </button>
                  </div>

                  <div className="flex items-start gap-2.5 pt-1">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <p className="leading-relaxed text-muted-foreground">
                      {listing.vendor.yardAddress}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={`tel:${listing.vendor.phone.replace(/\s+/g, "")}`}
                    className="flex items-center justify-center gap-2 bg-primary px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-primary-foreground hover:opacity-90"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Call Vendor
                  </a>
                  <a
                    href={`https://wa.me/${listing.vendor.whatsapp.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 border border-primary bg-card px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-foreground hover:bg-muted"
                  >
                    WhatsApp Yard
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
