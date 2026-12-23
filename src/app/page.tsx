"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { AboutSection } from "@/components/AboutSection";
import { AuthModal, type DemoUser } from "@/components/AuthModal";
import { CategorySection } from "@/components/CategorySection";
import { ClarificationSection } from "@/components/ClarificationSection";
import { CrossedMarquee } from "@/components/CrossedMarquee";
import { Footer } from "@/components/Footer";
import { HeroBanner } from "@/components/HeroBanner";
import { IntroLoader } from "@/components/IntroLoader";
import { MarbleCardsSection } from "@/components/MarbleCardsSection";
import { Navbar } from "@/components/Navbar";
import { QuarryCampaignBanner } from "@/components/QuarryCampaignBanner";
import { VendorUnlockModal } from "@/components/VendorUnlockModal";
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
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <IntroLoader />

      <Navbar
        unlockedCount={unlockedIds.length}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1">
        <HeroBanner />

        <CrossedMarquee />

        <CategorySection
          activeApplication={activeApplication}
          onSelectApplication={(app) => setActiveApplication(app)}
        />

        <QuarryCampaignBanner
          onSelectApplication={(app) => setActiveApplication(app)}
        />

        <MarbleCardsSection
          listings={filteredListings}
          activeApplication={activeApplication}
          onChangeApplication={setActiveApplication}
          searchQuery={searchQuery}
          onChangeSearch={setSearchQuery}
          unlockedIds={unlockedIds}
          onSelectListing={setSelectedListing}
        />

        <ClarificationSection />

        <AboutSection />
      </main>

      <Footer />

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
