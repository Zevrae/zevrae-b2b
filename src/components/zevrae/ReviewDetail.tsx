import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Star,
  CheckCircle2,
  FileText,
  ShieldCheck,
  ZoomIn,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/zevrae/Sections";
import { ContactModal } from "@/components/zevrae/ContactModal";
import {
  DANISH_VERMA_REVIEW,
  type GalleryImage,
  type CustomDesignItem,
  type ReviewDetailData,
} from "@/lib/reviews";

export {
  DANISH_VERMA_REVIEW,
  type GalleryImage,
  type CustomDesignItem,
  type ReviewDetailData,
};

export function ReviewDetail({ data = DANISH_VERMA_REVIEW }: { data?: ReviewDetailData }) {
  const [activeImage, setActiveImage] = useState<GalleryImage | null>(null);
  const [contactOpen, setContactOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveImage(null);
      }
    };
    if (activeImage) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeImage]);

  const handleBack = (e: React.MouseEvent) => {
    e.preventDefault();
    if (typeof window !== "undefined") {
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = "/#reviews";
      }
    }
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* ── Top Navigation Header ── */}
      <header className="flex items-center justify-between border-b px-4 py-4 sm:px-6 sm:py-6 md:px-16 w-full max-w-full">
        <Link to="/" className="font-expanded text-xl sm:text-2xl tracking-tight">
          Zevrae
        </Link>
        <Button variant="industrial-ghost" size="sm" asChild>
          <Link
            to="/"
            hash="reviews"
            onClick={handleBack}
            className="inline-flex items-center gap-2 text-xs sm:text-sm"
          >
            <ArrowLeft className="size-3.5 sm:size-4" />
            Back to Reviews
          </Link>
        </Button>
      </header>

      {/* ── Main Content Container ── */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 md:px-16 md:py-16">
        {/* Breadcrumb / Section Tag */}
        <div className="mb-6 sm:mb-8 flex flex-wrap items-center gap-2 text-muted-foreground">
          <Link to="/" className="tech text-[10px] sm:text-xs hover:text-foreground transition-colors">
            Zevrae B2B
          </Link>
          <span className="text-border">/</span>
          <Link
            to="/"
            hash="reviews"
            className="tech text-[10px] sm:text-xs hover:text-foreground transition-colors"
          >
            Client Reviews
          </Link>
          <span className="text-border">/</span>
          <span className="tech text-[10px] sm:text-xs text-thread">Case Study: {data.company}</span>
        </div>

        {/* ========================================================================= */}
        {/* A. COMPANY / CUSTOMER INFORMATION */}
        {/* ========================================================================= */}
        <section aria-labelledby="customer-info" className="border border-border/70 bg-card p-6 sm:p-8 md:p-10 mb-8 sm:mb-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              {/* Company Logo or Wordmark Crest */}
              {data.logoUrl ? (
                <div className="relative flex h-20 w-44 sm:h-24 sm:w-52 shrink-0 items-center justify-center overflow-hidden rounded-none border border-border bg-white p-3 shadow-md">
                  <img
                    src={data.logoUrl}
                    alt={`${data.company} Logo`}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              ) : (
                <div className="relative flex h-20 w-44 sm:h-24 sm:w-52 shrink-0 items-center justify-center overflow-hidden rounded-none border border-border bg-accent/25 px-4 text-center shadow-md">
                  <span className="font-expanded text-base sm:text-lg tracking-wider text-foreground uppercase line-clamp-2">
                    {data.company}
                  </span>
                </div>
              )}

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="tech inline-flex items-center gap-1.5 border border-thread/40 bg-thread/10 px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-thread">
                    <ShieldCheck className="size-3" />
                    {data.isDraft ? "Session Preview (Unsent Draft)" : "Verified Client Production"}
                  </span>
                </div>
                <h1 id="customer-info" className="font-expanded mt-2 sm:mt-3 text-2xl sm:text-3xl md:text-4xl text-foreground">
                  {data.name}
                </h1>
                <p className="tech mt-1 text-xs sm:text-sm text-muted-foreground">
                  {data.role} &bull;{" "}
                  <span className="text-foreground font-semibold tracking-normal">
                    {data.organizationLabel || data.company}
                  </span>
                </p>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-4 border-t border-border/50 pt-4 md:border-t-0 md:pt-0 md:border-l md:pl-8">
              <div>
                <span className="tech block text-[10px] text-muted-foreground">Total Bulk Units</span>
                <span className="font-expanded text-xl sm:text-2xl text-foreground">
                  {data.totalQuantity > 0 ? `${data.totalQuantity} pcs` : "Custom Bulk"}
                </span>
              </div>
              <div>
                <span className="tech block text-[10px] text-muted-foreground">Garment Spec</span>
                <span className="font-expanded text-xl sm:text-2xl text-foreground">
                  {data.gsm || "Custom Spec"}
                </span>
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Review + Customised Design Preview (7 cols) */}
          <div className="space-y-8 sm:space-y-12 lg:col-span-7">
            {/* ========================================================================= */}
            {/* B. CUSTOMER REVIEW */}
            {/* ========================================================================= */}
            <section
              aria-labelledby="customer-review-heading"
              className="border border-border/70 bg-card p-6 sm:p-8 md:p-10"
            >
              <div className="flex items-center justify-between border-b border-border/50 pb-4 mb-6">
                <div>
                  <span className="tech text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    Client Testimonial &bull; Direct Feedback
                  </span>
                  <h2
                    id="customer-review-heading"
                    className="font-expanded text-lg sm:text-xl text-foreground mt-1"
                  >
                    Production Review
                  </h2>
                </div>
                {/* 5-Star Rating */}
                <div
                  className="flex items-center gap-1 text-foreground"
                  aria-label={`${data.rating} out of 5 stars`}
                >
                  {Array.from({ length: data.rating }).map((_, i) => (
                    <Star key={i} className="size-4 fill-foreground stroke-foreground" />
                  ))}
                  <span className="tech ml-2 text-xs text-muted-foreground">
                    {data.rating.toFixed(1)} / 5.0
                  </span>
                </div>
              </div>

              {/* Exact Original Review Content */}
              <blockquote className="relative">
                <span className="pointer-events-none absolute -left-2 -top-4 select-none font-expanded text-5xl text-foreground/10 sm:text-6xl">
                  &ldquo;
                </span>
                <p className="relative z-10 text-base sm:text-lg md:text-xl leading-relaxed text-foreground/95 italic">
                  &ldquo;{data.content}&rdquo;
                </p>
              </blockquote>

              {/* Review Highlights */}
              {data.keyHighlight && (
                <div className="mt-8 border-t border-border/40 pt-6">
                  <div className="inline-block rounded-none border border-border/60 bg-accent/20 px-4 py-3">
                    <span className="tech block text-[10px] text-muted-foreground">Key Highlight</span>
                    <span className="tech mt-1 block text-xs font-semibold text-foreground">
                      {data.keyHighlight}
                    </span>
                  </div>
                </div>
              )}
            </section>

            {/* ========================================================================= */}
            {/* D. CUSTOMISED DESIGN PREVIEW */}
            {/* ========================================================================= */}
            {data.customDesigns && data.customDesigns.length > 0 && (
              <section
                aria-labelledby="custom-design-heading"
                className="border border-border/70 bg-card p-6 sm:p-8 md:p-10"
              >
                <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border/50 pb-4 mb-6">
                  <div>
                    <span className="tech text-[10px] uppercase tracking-[0.2em] text-thread">
                      Custom Production Graphic &amp; Artwork
                    </span>
                    <h2
                      id="custom-design-heading"
                      className="font-expanded text-lg sm:text-xl text-foreground mt-1"
                    >
                      Customised Design Preview
                    </h2>
                  </div>
                  <span className="tech text-xs text-muted-foreground">
                    {data.customDesigns.length === 2
                      ? "Front & Back Artwork Files"
                      : `${data.customDesigns.length} Custom Artwork File`}
                  </span>
                </div>

                {/* Prominent Artwork Display */}
                <div className="relative overflow-hidden border border-border bg-[#0d0d0d] p-6 sm:p-8">
                  {/* Technical Blueprint Grid Background */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-15"
                    style={{
                      backgroundImage:
                        "linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)",
                      backgroundSize: "24px 24px",
                    }}
                    aria-hidden="true"
                  />

                  <div
                    className={`relative z-10 grid grid-cols-1 gap-6 ${
                      data.customDesigns.length > 1 ? "sm:grid-cols-2" : "max-w-md mx-auto"
                    }`}
                  >
                    {data.customDesigns.map((design) => (
                      <div
                        key={design.id}
                        onClick={() =>
                          setActiveImage({
                            id: design.id,
                            src: design.src,
                            title: design.title,
                            caption: design.caption,
                            tag: design.label,
                          })
                        }
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setActiveImage({
                              id: design.id,
                              src: design.src,
                              title: design.title,
                              caption: design.caption,
                              tag: design.label,
                            });
                          }
                        }}
                        className="group flex flex-col justify-between border border-white/15 bg-black p-4 shadow-2xl transition-all duration-300 hover:border-thread/60 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                      >
                        <div className="flex items-center justify-between pb-2.5 border-b border-white/10 mb-3">
                          <span className="tech text-[10px] font-semibold tracking-wider text-thread">
                            {design.label}
                          </span>
                          <ZoomIn className="size-3.5 text-muted-foreground opacity-60 group-hover:opacity-100 group-hover:text-foreground transition-all" />
                        </div>

                        <div className="relative aspect-[4/5] w-full flex items-center justify-center overflow-hidden bg-black">
                          <img
                            src={design.src}
                            alt={`${data.company} ${design.title}`}
                            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        </div>

                        <div className="mt-3 border-t border-white/10 pt-2.5 text-left">
                          <div className="font-expanded text-xs sm:text-sm text-white">
                            {design.title}
                          </div>
                          {design.caption && (
                            <div className="tech mt-0.5 text-[10px] text-white/60">
                              {design.caption}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Order Details (Bill / Invoice Style) (5 cols) */}
          <div className="lg:col-span-5">
            {/* ========================================================================= */}
            {/* C. ORDER DETAILS (BILL / INVOICE STYLE) */}
            {/* ========================================================================= */}
            <section
              aria-labelledby="invoice-heading"
              className="sticky top-6 border border-border bg-card p-6 sm:p-8 shadow-xl"
            >
              {/* Invoice Header */}
              <div className="border-b-2 border-foreground/20 pb-5 mb-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="size-5 text-thread" />
                    <span className="font-expanded text-lg tracking-wider text-foreground">
                      PRODUCTION BILL
                    </span>
                  </div>
                  <span className="tech border border-thread/40 bg-thread/10 px-2 py-0.5 text-[10px] font-semibold text-thread">
                    {data.isDraft ? "SESSION PREVIEW" : "PAID & FULFILLED"}
                  </span>
                </div>
                <p className="tech mt-1 text-[11px] text-muted-foreground">
                  {data.isDraft
                    ? "Zevrae Apparel Manufacturing • Unsent Review Draft"
                    : "Zevrae Apparel Manufacturing • Verified Client Order"}
                </p>
              </div>

              {/* Invoice Meta Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs mb-6 border-b border-border/60 pb-5">
                <div>
                  <span className="tech block text-[10px] text-muted-foreground">Invoice No:</span>
                  <span className="font-mono font-medium text-foreground">{data.invoiceNumber}</span>
                </div>
                <div>
                  <span className="tech block text-[10px] text-muted-foreground">Order Status:</span>
                  <span className="font-mono font-medium text-foreground flex items-center gap-1">
                    <CheckCircle2 className="size-3 text-emerald-400" />
                    {data.orderDate}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="tech block text-[10px] text-muted-foreground">Billed Client:</span>
                  <span className="font-mono font-medium text-foreground">
                    {data.name} ({data.company})
                  </span>
                </div>
              </div>

              {/* Size Breakdown Table or Order Summary */}
              {data.sizes.length > 0 ? (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="tech text-[10px] uppercase text-muted-foreground">
                      Size-Wise Quantity Breakdown
                    </span>
                    <span className="tech text-[10px] text-muted-foreground">Ratio (%)</span>
                  </div>

                  <div className="overflow-hidden border border-border/70">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-border bg-accent/40 font-mono text-[10px] uppercase text-muted-foreground">
                        <tr>
                          <th className="py-2 px-3">Size</th>
                          <th className="py-2 px-3">Cut Profile</th>
                          <th className="py-2 px-3 text-right">Qty</th>
                          <th className="py-2 px-3 text-right">Share</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/40 font-mono">
                        {data.sizes.map((s) => (
                          <tr key={s.size} className="hover:bg-accent/20 transition-colors">
                            <td className="py-2 px-3 font-semibold text-foreground">{s.size}</td>
                            <td className="py-2 px-3 text-muted-foreground text-[11px]">
                              {data.cutProfile || "Custom Fit"}
                            </td>
                            <td className="py-2 px-3 text-right font-medium text-foreground">
                              {s.quantity} pcs
                            </td>
                            <td className="py-2 px-3 text-right text-muted-foreground text-[11px]">
                              {s.ratio}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="border-t-2 border-foreground/30 bg-accent/30 font-mono">
                        <tr>
                          <td colSpan={2} className="py-2.5 px-3 font-semibold text-foreground">
                            TOTAL ORDER VOLUME
                          </td>
                          <td className="py-2.5 px-3 text-right font-bold text-foreground">
                            {data.totalQuantity} pcs
                          </td>
                          <td className="py-2.5 px-3 text-right text-muted-foreground text-[11px]">
                            100.0%
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="border border-border/70 bg-accent/20 p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="tech text-[10px] text-muted-foreground">Category</span>
                    <span className="font-mono text-foreground">{data.category}</span>
                  </div>
                  {data.cutProfile && (
                    <div className="flex items-center justify-between">
                      <span className="tech text-[10px] text-muted-foreground">Cut Profile</span>
                      <span className="font-mono text-foreground">{data.cutProfile}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between border-t border-border/60 pt-2.5">
                    <span className="tech text-[10px] font-semibold text-foreground">
                      TOTAL ORDER VOLUME
                    </span>
                    <span className="font-mono font-bold text-foreground">
                      {data.totalQuantity > 0 ? `${data.totalQuantity} pcs` : "Custom Bulk Run"}
                    </span>
                  </div>
                </div>
              )}

              {/* Call to Action */}
              <div className="mt-6 pt-4 border-t border-border">
                <Button
                  type="button"
                  variant="industrial"
                  size="lg"
                  className="w-full text-xs"
                  onClick={() => setContactOpen(true)}
                >
                  Inquire About Custom Bulk Runs →
                </Button>
                <p className="tech text-[10px] text-center text-muted-foreground mt-2">
                  Minimum Order Quantity &bull; Custom Specifications &bull; Fast Sampling
                </p>
              </div>
            </section>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* E. ON-SITE PRODUCTION & EVENT GALLERY */}
        {/* ========================================================================= */}
        {data.galleryImages && data.galleryImages.length > 0 && (
          <section aria-labelledby="event-gallery" className="mt-12 sm:mt-16">
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-border/60 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="tech text-[10px] uppercase tracking-wider text-thread">
                    // ON-SITE VERIFICATION
                  </span>
                  <span className="h-px w-8 bg-thread/40" />
                  <span className="tech text-[10px] text-muted-foreground">
                    {data.galleryImages.length} Documented{" "}
                    {data.galleryImages.length === 1 ? "Shot" : "Shots"}
                  </span>
                </div>
                <h2 id="event-gallery" className="font-expanded mt-1.5 text-xl sm:text-2xl md:text-3xl text-foreground">
                  Event &amp; Production Gallery
                </h2>
              </div>
              {!data.isDraft && (
                <p className="tech text-xs text-muted-foreground sm:max-w-md">
                  Live photographic documentation from the OWASP student chapter event showcasing the finished 240 GSM heavyweight tees in action.
                </p>
              )}
            </div>

            {/* Three Image Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {data.galleryImages.map((img, idx) => {
                const shotLabel = `Shot 0${idx + 1}: Verified Merch`;
                return (
                  <div
                    key={img.id}
                    onClick={() =>
                      setActiveImage({
                        ...img,
                        title: img.title ?? shotLabel,
                      })
                    }
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveImage({
                          ...img,
                          title: img.title ?? shotLabel,
                        });
                      }
                    }}
                    className="group relative flex flex-col border border-border/70 bg-card hover:border-foreground/50 transition-all duration-300 cursor-pointer overflow-hidden shadow-sm hover:shadow-md focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    {/* Image Display */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted/40">
                      <img
                        src={img.src}
                        alt={img.alt ?? shotLabel}
                        className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                      {/* Zoom / Enlarge Button */}
                      <div className="absolute bottom-3 right-3 rounded-none border border-border/80 bg-background/90 backdrop-blur-sm p-1.5 text-foreground opacity-0 group-hover:opacity-100 transition-all duration-300">
                        <ZoomIn className="size-3.5" />
                      </div>
                    </div>

                    {/* Minimal Card Footer */}
                    <div className="px-4 py-3 border-t border-border/50 flex items-center justify-between">
                      <span className="tech text-[10px] text-muted-foreground uppercase tracking-wider group-hover:text-foreground transition-colors">
                        {shotLabel}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Bottom Navigation Row ── */}
        <div className="mt-12 sm:mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 sm:pt-8">
          <Button variant="industrial-ghost" size="sm" asChild>
            <Link to="/" hash="reviews" onClick={handleBack} className="inline-flex items-center gap-2 text-xs">
              <ArrowLeft className="size-3.5" />
              Back to Reviews
            </Link>
          </Button>

          <p className="tech text-xs text-muted-foreground">
            Zevrae B2B Manufacturing &bull; Verified Client Run: {data.company}
          </p>
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setActiveImage(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl w-full border border-border bg-card p-4 sm:p-6 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
              <div>
                {activeImage.tag && (
                  <span className="tech text-[10px] uppercase text-thread">{activeImage.tag}</span>
                )}
                <h3 className="font-expanded text-base sm:text-lg text-foreground">
                  {activeImage.title ?? "Verified Merch"}
                </h3>
              </div>
              <Button
                variant="industrial-ghost"
                size="sm"
                onClick={() => setActiveImage(null)}
                className="h-8 w-8 p-0"
                aria-label="Close image preview"
              >
                <X className="size-4" />
              </Button>
            </div>

            <div className="relative max-h-[65vh] w-full flex items-center justify-center overflow-hidden bg-black/50">
              <img
                src={activeImage.src}
                alt={activeImage.alt ?? activeImage.title ?? "Verified Merch"}
                className="max-h-[65vh] w-auto max-w-full object-contain"
              />
            </div>

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-muted-foreground">
              {activeImage.caption && <p className="tech">{activeImage.caption}</p>}
              <span className="tech text-[10px] shrink-0 border border-border px-2 py-0.5 sm:ml-auto">
                {data.company} Bulk Merch &bull; Zevrae B2B
              </span>
            </div>
          </div>
        </div>
      )}

      <Footer />
      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </main>
  );
}
