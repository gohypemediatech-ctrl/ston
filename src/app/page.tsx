"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AuthModal } from "@/components/AuthModal";
import { IntroLoader, useIntroDelay } from "@/components/IntroLoader";
import { resetSmoothScroll } from "@/components/SmoothScroll";
import { CursorFollower } from "@/components/chrome/CursorFollower";
import { ScrollProgress } from "@/components/chrome/ScrollProgress";
import { SkipLink } from "@/components/chrome/SkipLink";
import { SiteNav } from "@/components/chrome/SiteNav";
import { CollectionSection } from "@/components/sections/CollectionSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { GalleryCorridor } from "@/components/sections/GalleryCorridor";
import { Hero3D } from "@/components/sections/Hero3D";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { JournalSection } from "@/components/sections/JournalSection";
import { MarqueeBand } from "@/components/sections/MarqueeBand";
import { ServicesSection } from "@/components/sections/ServicesSection";
import {
  ShopArrivals,
  ShopByOrigin,
  ShopBySpace,
} from "@/components/sections/ShopRails";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { StorySection } from "@/components/sections/StorySection";
import { TeamSection } from "@/components/sections/TeamSection";
import { VendorsSection } from "@/components/sections/VendorsSection";
import { VisualizeSection } from "@/components/sections/VisualizeSection";
import { WhyStonSection } from "@/components/sections/WhyStonSection";
import { FEATURES } from "@/data/site";
import {
  MARBLE_LISTINGS,
  lotHref,
  type MarbleApplication,
  type MarbleListing,
} from "@/data/marbles";
import { signIn, signOut, useReservedIds, useUser } from "@/lib/store";

export default function HomePage() {
  const [activeApplication, setActiveApplication] = useState<
    MarbleApplication | "All"
  >("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const router = useRouter();
  const user = useUser();
  const unlockedIds = useReservedIds();
  const navDelay = useIntroDelay(1.75);

  // Every "view lot" in the page opens that lot's product page.
  const openListing = (listing: MarbleListing) => {
    resetSmoothScroll();
    router.push(lotHref(listing.id));
  };

  const handleLogout = () => {
    signOut();
    toast.info("Logged out");
  };

  const filteredListings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return MARBLE_LISTINGS.filter((item) => {
      const matchesApp =
        activeApplication === "All" ||
        item.applications.includes(activeApplication);
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.origin.toLowerCase().includes(query) ||
        item.vendor.city.toLowerCase().includes(query);
      return matchesApp && matchesQuery;
    });
  }, [activeApplication, searchQuery]);

  return (
    <div className="relative flex min-h-screen flex-col bg-ink text-foreground">
      <IntroLoader />
      <SkipLink />
      <ScrollProgress delay={navDelay} />
      <CursorFollower />

      <SiteNav
        unlockedCount={unlockedIds.length}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={handleLogout}
        entranceDelay={navDelay}
      />

      <main id="content" tabIndex={-1} className="relative flex-1 outline-none">
        <Hero3D />
        <StorySection />
        <ShopArrivals unlockedIds={unlockedIds} />
        <MarqueeBand />
        <HowItWorks />
        <CollectionSection
          listings={filteredListings}
          activeApplication={activeApplication}
          onChangeApplication={setActiveApplication}
          searchQuery={searchQuery}
          onChangeSearch={setSearchQuery}
          unlockedIds={unlockedIds}
          onSelectListing={openListing}
        />
        <GalleryCorridor onSelectListing={openListing} />
        <VisualizeSection />
        {/* Hidden feature — see FEATURES.services in src/data/site.ts */}
        {FEATURES.services && <ServicesSection />}
        <ShopBySpace unlockedIds={unlockedIds} />
        <WhyStonSection onSelectListing={openListing} />
        <ShopByOrigin unlockedIds={unlockedIds} />
        <VendorsSection />
        <TeamSection />
        <JournalSection />
        <FaqSection />
        <ContactSection />
      </main>

      <SiteFooter />

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onLoginSuccess={signIn}
      />
    </div>
  );
}
