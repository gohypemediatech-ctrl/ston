import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { Toaster } from "sonner";
import { LeadCapturePopup } from "@/components/LeadCapturePopup";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal"],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-jost",
  display: "swap",
});

export const metadata: Metadata = {
  title: "STON — Smart Stone Decisions",
  description:
    "Verified natural stone, the way it deserves to be seen. Curate marble online across verified vendors, visualise it in your space, then finalise in person.",
};

export const viewport: Viewport = {
  themeColor: "#0e0d0c",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jost.variable}`}>
      <body
        suppressHydrationWarning
        className="grain min-h-screen bg-background font-sans text-foreground antialiased"
      >
        {children}
        <LeadCapturePopup />
        <Toaster position="bottom-right" theme="dark" />
      </body>
    </html>
  );
}
