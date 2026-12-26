import { Music } from "lucide-react";

export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="space-y-2">
      {eyebrow && (
        <p className="text-xs uppercase tracking-[0.25em] text-gold-light flex items-center justify-center gap-2">
          <Music className="h-3.5 w-3.5 mr-1" />
          {eyebrow}
          <Music className="h-3.5 w-3.5" />
        </p>
      )}
      <h2 className="font-display text-2xl sm:text-4xl text-snow">{title}</h2>
      {description && (
        <p className="text-sm text-cream/60 max-w-md mx-auto">{description}</p>
      )}
    </div>
  );
}
