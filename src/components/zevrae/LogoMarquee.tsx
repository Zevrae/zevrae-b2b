interface MarqueeItem {
  kind: "zevrae" | "owasp";
}

const ROW_ONE_ITEMS: MarqueeItem[] = [
  { kind: "zevrae" },
  { kind: "owasp" },
  { kind: "zevrae" },
  { kind: "owasp" },
  { kind: "zevrae" },
  { kind: "owasp" },
];

const ROW_TWO_ITEMS: MarqueeItem[] = [
  { kind: "owasp" },
  { kind: "zevrae" },
  { kind: "owasp" },
  { kind: "zevrae" },
  { kind: "owasp" },
  { kind: "zevrae" },
];

function MarqueeLogo({ kind, variant }: { kind: MarqueeItem["kind"]; variant: "primary" | "muted" }) {
  if (kind === "zevrae") {
    return (
      <div
        className={`flex shrink-0 items-center gap-3 transition-opacity duration-300 ${
          variant === "primary"
            ? "opacity-90 hover:opacity-100"
            : "opacity-55 hover:opacity-95"
        }`}
      >
        <img
          src="/favicon.ico.png"
          alt="Zevrae monogram"
          className="h-6 sm:h-7 w-auto object-contain"
          loading="lazy"
        />
        <span className="font-expanded text-lg sm:text-xl tracking-tight text-foreground">
          Zevrae
        </span>
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center transition-opacity duration-300 ${
        variant === "primary"
          ? "opacity-85 hover:opacity-100"
          : "opacity-55 hover:opacity-95"
      }`}
    >
      <img
        src="/owasp logo.jpg"
        alt="OWASP"
        className="h-7 sm:h-8 w-auto object-contain invert mix-blend-screen contrast-125"
        loading="lazy"
      />
    </div>
  );
}

function MarqueeGroup({
  items,
  variant,
  ariaHidden = false,
}: {
  items: MarqueeItem[];
  variant: "primary" | "muted";
  ariaHidden?: boolean;
}) {
  return (
    <div
      aria-hidden={ariaHidden || undefined}
      className="flex shrink-0 items-center gap-10 sm:gap-16 pr-10 sm:pr-16"
    >
      {items.map((item, idx) => (
        <div key={`${item.kind}-${idx}`} className="flex shrink-0 items-center gap-10 sm:gap-16">
          <MarqueeLogo kind={item.kind} variant={variant} />
          <span className="h-3.5 w-px bg-border/80" aria-hidden="true" />
        </div>
      ))}
    </div>
  );
}

export function LogoMarquee() {
  return (
    <section
      aria-label="Featured manufacturing & partner marks"
      className="relative border-t bg-background overflow-hidden max-w-full"
    >
      {/* Edge fade masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 sm:w-28 bg-gradient-to-r from-background to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 sm:w-28 bg-gradient-to-l from-background to-transparent"
      />

      {/* Strip 1: Moving Left */}
      <div className="marquee-row border-b border-border/60 py-5 sm:py-6 overflow-hidden">
        <div className="marquee-track-left">
          <MarqueeGroup items={ROW_ONE_ITEMS} variant="primary" />
          <MarqueeGroup items={ROW_ONE_ITEMS} variant="primary" ariaHidden />
        </div>
      </div>

      {/* Strip 2: Parallel Moving Right */}
      <div className="marquee-row py-5 sm:py-6 overflow-hidden">
        <div className="marquee-track-right">
          <MarqueeGroup items={ROW_TWO_ITEMS} variant="muted" />
          <MarqueeGroup items={ROW_TWO_ITEMS} variant="muted" ariaHidden />
        </div>
      </div>
    </section>
  );
}

export default LogoMarquee;
