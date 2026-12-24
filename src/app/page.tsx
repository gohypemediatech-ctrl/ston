"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { AuthModal, type DemoUser } from "@/components/AuthModal";
import { IntroLoader } from "@/components/IntroLoader";
import { VendorUnlockModal } from "@/components/VendorUnlockModal";
import { CursorFollower } from "@/components/chrome/CursorFollower";
import { ScrollProgress } from "@/components/chrome/ScrollProgress";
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
  type MarbleApplication,
  type MarbleListing,
} from "@/data/marbles";

export default function HomePage() {
  const [activeApplication, setActiveApplication] = useState<
    MarbleApplication | "All"
  >("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedListing, setSelectedListing] = useState<MarbleListing | null>(
    null
  );
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
  const [user, setUser] = useState<DemoUser | null>(null);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("ston_user");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setUser(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleLoginSuccess = (loggedInUser: DemoUser) => {
    setUser(loggedInUser);
    try {
      localStorage.setItem("ston_user", JSON.stringify(loggedInUser));
    } catch {
      // ignore storage errors
    }
  };

  const handleLogout = () => {
    setUser(null);
    try {
      localStorage.removeItem("ston_user");
    } catch {
      // ignore storage errors
    }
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

  const handleUnlock = (listingId: string) => {
    setUnlockedIds((prev) =>
      prev.includes(listingId) ? prev : [...prev, listingId]
    );
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-ink text-foreground">
      <IntroLoader />
      <ScrollProgress />
      <CursorFollower />

      <SiteNav
        unlockedCount={unlockedIds.length}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={handleLogout}
      />

      <main className="relative flex-1">
        <Hero3D />
        <StorySection />
        <ShopArrivals
          unlockedIds={unlockedIds}
          onSelectListing={setSelectedListing}
        />
        <MarqueeBand />
        <HowItWorks />
        <CollectionSection
          listings={filteredListings}
          activeApplication={activeApplication}
          onChangeApplication={setActiveApplication}
          searchQuery={searchQuery}
          onChangeSearch={setSearchQuery}
          unlockedIds={unlockedIds}
          onSelectListing={setSelectedListing}
        />
        <GalleryCorridor onSelectListing={setSelectedListing} />
        <VisualizeSection />
        {/* Hidden feature — see FEATURES.services in src/data/site.ts */}
        {FEATURES.services && <ServicesSection />}
        <ShopBySpace
          unlockedIds={unlockedIds}
          onSelectListing={setSelectedListing}
        />
        <WhyStonSection onSelectListing={setSelectedListing} />
        <ShopByOrigin
          unlockedIds={unlockedIds}
          onSelectListing={setSelectedListing}
        />
        <VendorsSection />
        <TeamSection />
        <JournalSection />
        <FaqSection />
        <ContactSection />
      </main>

      <SiteFooter />

      <VendorUnlockModal
        listing={selectedListing}
        isUnlocked={
          selectedListing ? unlockedIds.includes(selectedListing.id) : false
        }
        onUnlock={handleUnlock}
        onClose={() => setSelectedListing(null)}
      />

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}
