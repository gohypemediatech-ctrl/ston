"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { AuthModal } from "@/components/AuthModal";
import { VendorUnlockModal } from "@/components/VendorUnlockModal";
import { CursorFollower } from "@/components/chrome/CursorFollower";
import { ScrollProgress } from "@/components/chrome/ScrollProgress";
import { SkipLink } from "@/components/chrome/SkipLink";
import { SiteNav } from "@/components/chrome/SiteNav";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { getListing } from "@/data/marbles";
import { reserveLot, signIn, signOut, useReservedIds, useUser } from "@/lib/store";
import { ProductHero } from "./ProductHero";
import {
  LotFaq,
  LotJourney,
  NextLot,
  RelatedLots,
  SpecSheet,
  StickyBuyBar,
  UpClose,
  WhereItWorks,
} from "./ProductSections";

/** Product (lot) page — one verified lot, end to end. */
export function ProductPage({ id }: { id: string }) {
  const listing = getListing(id);
  const user = useUser();
  const reservedIds = useReservedIds();
  const [authOpen, setAuthOpen] = useState(false);
  const [lotOpen, setLotOpen] = useState(false);
  const ctaRef = useRef<HTMLDivElement>(null);

  if (!listing) return null;
  const reserved = reservedIds.includes(listing.id);
  const openLot = () => setLotOpen(true);

  return (
    <div className="relative flex min-h-screen flex-col bg-ink text-foreground">
      <SkipLink />
      <ScrollProgress delay={0.2} />
      <CursorFollower />

      <SiteNav
        unlockedCount={reservedIds.length}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={() => {
          signOut();
          toast.info("Logged out");
        }}
        entranceDelay={0.1}
      />

      <main id="content" tabIndex={-1} className="relative flex-1 outline-none">
        <ProductHero listing={listing} reserved={reserved} onReserve={openLot} ctaRef={ctaRef} />
        <UpClose listing={listing} />
        <SpecSheet listing={listing} />
        <WhereItWorks listing={listing} />
        <LotJourney listing={listing} reserved={reserved} onReserve={openLot} />
        <LotFaq />
        <RelatedLots listing={listing} reservedIds={reservedIds} />
        <NextLot listing={listing} />
      </main>

      <SiteFooter />

      <StickyBuyBar listing={listing} reserved={reserved} onReserve={openLot} ctaRef={ctaRef} />

      <VendorUnlockModal
        listing={lotOpen ? listing : null}
        isUnlocked={reserved}
        onUnlock={reserveLot}
        onClose={() => setLotOpen(false)}
      />

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} onLoginSuccess={signIn} />
    </div>
  );
}
