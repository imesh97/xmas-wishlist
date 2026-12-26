const imageSrc = "/assets/img/lofi-trap-girl.png";
const imageAlt = "Trap gyal";

export function Hero() {
  return (
    <section
      aria-label="Hero"
      className="relative isolate flex min-h-[calc(100svh-4rem)] w-full items-center overflow-hidden bg-evergreen-950"
    >
      {/* Full-viewport wallpaper */}
      <img
        src={imageSrc}
        alt={imageAlt}
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[72%_center] sm:object-[65%_center]"
      />

      {/* Directional dark evergreen wash: heavy on left for copy, translucent on right to keep the lamp/tree warm */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-[#071913]/95 via-[#0B241B]/80 to-[#0B241B]/25"
      />
      {/* Top & bottom cozy vignette blending seamlessly into the nav and countdown below */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-[#071913]/65 via-transparent to-evergreen-950"
      />
      {/* Faint warm lantern bloom */}
      <div
        aria-hidden="true"
        className="animate-lantern pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_38%_55%,rgba(229,193,123,0.16)_0%,rgba(229,193,123,0)_52%)]"
      />

      {/* Left-aligned editorial overlay */}
      <div className="mx-auto w-full max-w-6xl px-8 py-16 sm:px-10 lg:px-12">
        <div className="max-w-xl">
          {/* Original creative headline */}
          <h1 className="text-[#071913] font-mono text-center text-2xl leading-[1.08] tracking-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] sm:text-left sm:text-3xl">
            <span className="bg-gold">this is a fuckfest.</span>
          </h1>
        </div>
      </div>
    </section>
  );
}
