"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AuthModal } from "@/components/AuthModal";
import { FloatingChatbot } from "@/components/FloatingChatbot";
import { resetSmoothScroll } from "@/components/SmoothScroll";
import { SkipLink } from "@/components/chrome/SkipLink";
import { SiteNav } from "@/components/chrome/SiteNav";
import { CollectionSection } from "@/components/sections/CollectionSection";
import {
  BrandPositioningSection,
  CoreAdvisorySection,
} from "@/components/sections/ConsultancySection";
import { ContactSection } from "@/components/sections/ContactSection";
import { Hero3D } from "@/components/sections/Hero3D";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { TeamSection } from "@/components/sections/TeamSection";
import { VisualizeSection } from "@/components/sections/VisualizeSection";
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
      <SkipLink />

      <SiteNav
        unlockedCount={unlockedIds.length}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={handleLogout}
        entranceDelay={0}
      />

      <main id="content" tabIndex={-1} className="relative flex-1 outline-none">
        <Hero3D />
        <CollectionSection
          listings={filteredListings}
          activeApplication={activeApplication}
          onChangeApplication={setActiveApplication}
          searchQuery={searchQuery}
          onChangeSearch={setSearchQuery}
          unlockedIds={unlockedIds}
          onSelectListing={openListing}
        />
        <VisualizeSection />
        <CoreAdvisorySection />
        <BrandPositioningSection />
        <TeamSection />
        <ContactSection />
      </main>

      <SiteFooter />
      <FloatingChatbot />

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onLoginSuccess={signIn}
      />
    </div>
  );
}
