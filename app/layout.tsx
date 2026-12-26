import type { Metadata } from "next";
import { Cormorant_Garamond, Geist_Mono, Nunito_Sans } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { Navbar } from "@/components/layout/navbar";
import { MobileNavDrawer } from "@/components/layout/mobile-nav-drawer";
import { ProfileModal } from "@/components/layout/profile-modal";
import { Footer } from "@/components/layout/footer";
import { Suspense } from "react";

import { Analytics } from "@vercel/analytics/next";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});

const sans = Nunito_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: {
    default: "SUGADADDYXXX",
    template: "%s | SUGADADDYXXX",
  },
  description: "share your christmas wishlist. for the fuckfest.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        "font-sans",
        "no-scrollbar",
        "overflow-x-clip",
        mono.variable,
        display.variable,
        sans.variable,
      )}
    >
      <body
        className={`font-sans min-h-screen flex flex-col antialiased no-scrollbar overflow-x-clip bg-forest-dark`}
      >
        <TooltipProvider delay={250}>
          {/* <AnnouncementBar /> */}

          <Suspense
            fallback={
              <header className="sticky top-0 z-40 h-16 border-b border-gold/20 bg-forest-dark/95 backdrop-blur" />
            }
          >
            <Navbar />
          </Suspense>

          <Suspense fallback={null}>
            <MobileNavDrawer />
          </Suspense>
          <ProfileModal />

          <main className="flex-1">{children}</main>

          <Footer />
        </TooltipProvider>
        <Toaster richColors position="bottom-center" />
        <Analytics />
      </body>
    </html>
  );
}
