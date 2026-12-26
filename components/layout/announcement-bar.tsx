import { Sparkles } from "lucide-react";

export function AnnouncementBar() {
  return (
    <div className="w-full bg-forest-dark text-cream/95 text-center text-xs sm:text-sm py-2 px-4">
      <div className="max-w-5xl mx-auto flex items-center justify-center gap-2">
        <Sparkles className="h-3.5 w-3.5 text-gold shrink-0" aria-hidden />
        <span className="truncate">{`🎄 New Year's is here! Start adding your wishes.`}</span>
        <Sparkles
          className="h-3.5 w-3.5 text-gold shrink-0 hidden sm:block"
          aria-hidden
        />
      </div>
    </div>
  );
}
