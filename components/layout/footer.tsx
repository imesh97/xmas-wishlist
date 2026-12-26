import Link from "next/link";
import { siteConfig } from "@/config/site";
import { Gift } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export function Footer() {
  return (
    <footer className="bg-forest-dark text-cream/70">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-12">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold/15 border border-gold/40">
              <Gift className="h-4 w-4 text-gold" />
            </span>
            <div>
              <p className="font-display text-base text-snow">
                {siteConfig.name}
              </p>
              <p className="text-xs text-cream/50">{siteConfig.tagline}</p>
            </div>
          </div>

          <nav className="flex items-center gap-6 text-sm">
            {siteConfig.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-gold transition-colors"
              >
                {item.title}
              </Link>
            ))}
          </nav>
        </div>

        <Separator className="my-6 bg-gold/15" />

        <p className="text-center text-xs text-cream/40">
          made with warmth for the holiday season <br className="sm:hidden" />
          <span className="hidden sm:inline">~~</span>
          <span className="sm:hidden">❤️</span> merry christmas ❤️
        </p>
      </div>
    </footer>
  );
}
