import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import {
  Star,
  PenLine,
  Check,
  Copy,
  Download,
  X,
  RotateCcw,
  ArrowUpRight,
  Upload,
  Trash2,
  ImagePlus,
  ExternalLink,
  Loader2,
} from "lucide-react";
import SpotlightCard from "@/components/SpotlightCard";
import { Button } from "@/components/ui/button";
import {
  REVIEWS,
  REVIEW_SIZES,
  calculateSizeBreakdown,
  getSessionReviews,
  readImageForSession,
  saveSessionReview,
  submitReviewToGoogle,
  toReviewItem,
  type CustomDesignItem,
  type GalleryImage,
  type ReviewDetailData,
  type ReviewItem,
  type ReviewSize,
} from "@/lib/reviews";

export { REVIEWS, type ReviewItem };

const PRESET_CATEGORIES = [
  "Heavyweight Oversized Tees (240 GSM)",
  "French Terry Hoodies (320 GSM)",
  "Polo T-Shirts & Custom Embroidery",
  "Classic Crewneck T-Shirts (180 GSM)",
  "Drop-Shoulder Boxy Fit Tees",
  "Custom Private Label Garments",
];

const PRESET_GSM = ["180 GSM", "200 GSM", "220 GSM", "240 GSM", "320 GSM", "Custom GSM"];

const PRESET_CUTS = [
  "Oversized Relaxed",
  "Drop-Shoulder Boxy",
  "Classic Regular Fit",
  "Polo Tailored Fit",
  "Heavyweight Hoodie Fit",
];

const PRESET_HIGHLIGHTS = [
  "Pantone Matching",
  "Fabric Hand-Feel",
  "Collar Ribbing",
  "Print Crispness",
  "Fast Turnaround",
];

const RATING_LABELS: Record<number, string> = {
  1: "1 Star — Unsatisfactory",
  2: "2 Stars — Needs Improvement",
  3: "3 Stars — Satisfactory",
  4: "4 Stars — Very Good Quality",
  5: "5 Stars — Exceptional Production",
};

interface UploadedAsset {
  src: string;
  fileName: string;
}

const INITIAL_SIZE_COUNTS: Record<ReviewSize, string> = {
  XS: "",
  S: "",
  M: "",
  L: "",
  XL: "",
  XXL: "",
};

const INITIAL_FORM = {
  name: "",
  role: "",
  company: "",
  category: PRESET_CATEGORIES[0] ?? "Heavyweight Oversized Tees (240 GSM)",
  gsm: "240 GSM",
  cutProfile: PRESET_CUTS[0] ?? "Oversized Relaxed",
  keyHighlight: "Pantone Matching",
  rating: 5,
  content: "",
  batch: "",
  fallbackTotal: "",
};

export function Reviews() {
  const [reviewsList, setReviewsList] = useState<ReviewItem[]>(REVIEWS);
  const [isWriting, setIsWriting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submissionMode, setSubmissionMode] = useState<"submitted" | "draft-only">("draft-only");
  const [submittedReviewId, setSubmittedReviewId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState(INITIAL_FORM);
  const [sizeCounts, setSizeCounts] = useState<Record<ReviewSize, string>>(INITIAL_SIZE_COUNTS);
  const [logoAsset, setLogoAsset] = useState<UploadedAsset | null>(null);
  const [frontDesignAsset, setFrontDesignAsset] = useState<UploadedAsset | null>(null);
  const [backDesignAsset, setBackDesignAsset] = useState<UploadedAsset | null>(null);
  const [galleryAssets, setGalleryAssets] = useState<UploadedAsset[]>([]);
  const [hoverRating, setHoverRating] = useState(0);

  // Restore session-submitted dynamic reviews when returning to /#reviews
  useEffect(() => {
    const saved = getSessionReviews();
    if (saved.length > 0) {
      const savedCards = saved.map(toReviewItem).reverse();
      setReviewsList([...savedCards, ...REVIEWS]);
    }
  }, []);

  const parsedCounts: Partial<Record<ReviewSize, number>> = {};
  for (const size of REVIEW_SIZES) {
    const num = Number(sizeCounts[size]);
    if (Number.isFinite(num) && num > 0) {
      parsedCounts[size] = Math.floor(num);
    }
  }
  const { sizes: liveSizes, totalQuantity: liveTotal } = calculateSizeBreakdown(
    parsedCounts,
    Number(form.fallbackTotal) || 0,
  );

  const handleSingleUpload = async (
    file: File | undefined,
    setter: (asset: UploadedAsset | null) => void,
  ) => {
    if (!file) return;
    const src = await readImageForSession(file);
    if (src) {
      setter({ src, fileName: file.name });
    }
  };

  const handleGalleryUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const remainingSlots = Math.max(0, 3 - galleryAssets.length);
    const chosen = Array.from(files).slice(0, remainingSlots);
    const uploaded = await Promise.all(
      chosen.map(async (file) => ({
        src: await readImageForSession(file),
        fileName: file.name,
      })),
    );
    setGalleryAssets((prev) => [...prev, ...uploaded.filter((u) => Boolean(u.src))].slice(0, 3));
  };

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setSizeCounts(INITIAL_SIZE_COUNTS);
    setLogoAsset(null);
    setFrontDesignAsset(null);
    setBackDesignAsset(null);
    setGalleryAssets([]);
    setSubmittedReviewId(null);
    setError("");
  };

  const generateDraftText = () => {
    const sizeLine =
      liveSizes.length > 0
        ? liveSizes.map((s) => `${s.size}: ${s.quantity}`).join(" | ")
        : liveTotal > 0
          ? `Total: ${liveTotal} pcs`
          : "Not specified";

    return [
      "============================================================",
      "ZEVRAE B2B APPAREL MANUFACTURING — CLIENT REVIEW DRAFT",
      "============================================================",
      `Date: ${new Date().toISOString().split("T")[0]}`,
      `Client Name: ${form.name || "N/A"}`,
      `Role / Title: ${form.role || "Brand Partner"}`,
      `Company / Brand: ${form.company || "N/A"}`,
      `Garment Category: ${form.category}`,
      `Fabric Weight / Fit: ${form.gsm} • ${form.cutProfile}`,
      `Size Breakdown: ${sizeLine} (Total: ${liveTotal || 0} pcs)`,
      `Key Highlight: ${form.keyHighlight || "N/A"}`,
      `Order / Batch Ref: ${form.batch || "Session Draft"}`,
      `Rating: ${form.rating} / 5 Stars (${RATING_LABELS[form.rating] || ""})`,
      `Attached Assets: Logo (${logoAsset ? logoAsset.fileName : "None"}), Front Design (${frontDesignAsset ? frontDesignAsset.fileName : "None"}), Back Design (${backDesignAsset ? backDesignAsset.fileName : "None"}), Event Photos (${galleryAssets.length})`,
      "------------------------------------------------------------",
      "Review Content:",
      `"${form.content || ""}"`,
      "============================================================",
      "Status: Unsent Draft (Local Session Preview Only)",
      "============================================================",
    ].join("\n");
  };

  const handleCopyDraft = async () => {
    const text = generateDraftText();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const handleDownloadDraft = () => {
    const text = generateDraftText();
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const safeBrand = (form.company || "draft").toLowerCase().replace(/[^a-z0-9]/g, "-");
    a.href = url;
    a.download = `zevrae-review-${safeBrand}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!form.name.trim() || !form.company.trim() || !form.content.trim()) {
      setError("Please fill out your name, brand/company, and review text.");
      return;
    }

    setSubmitting(true);
    setError("");

    const id = `review-${Date.now()}`;
    const cleanCompany = form.company.trim();
    const shortTag = cleanCompany
      .replace(/[^a-zA-Z0-9]/g, "")
      .slice(0, 6)
      .toUpperCase() || "CLIENT";

    const customDesigns: CustomDesignItem[] = [];
    if (frontDesignAsset) {
      customDesigns.push({
        id: `${id}-front`,
        src: frontDesignAsset.src,
        label: "FRONT DESIGN",
        title: "Front Artwork",
        caption: `${cleanCompany} custom front graphic`,
      });
    }
    if (backDesignAsset) {
      customDesigns.push({
        id: `${id}-back`,
        src: backDesignAsset.src,
        label: "BACK DESIGN",
        title: "Back Artwork",
        caption: `${cleanCompany} custom back graphic`,
      });
    }

    const galleryImages: GalleryImage[] = galleryAssets.map((asset, idx) => ({
      id: `${id}-shot-${idx + 1}`,
      src: asset.src,
      alt: `${cleanCompany} production photo — shot 0${idx + 1}`,
    }));

    const detail: ReviewDetailData = {
      id,
      name: form.name.trim(),
      role: form.role.trim() || "Brand Partner",
      company: cleanCompany,
      organizationLabel: cleanCompany,
      category: form.category.trim() || "Custom Bulk Production",
      rating: form.rating,
      content: form.content.trim(),
      keyHighlight: form.keyHighlight.trim() || undefined,
      batch: form.batch.trim(),
      invoiceNumber: form.batch.trim() || `DRAFT-${shortTag}-${String(Date.now()).slice(-3)}`,
      orderDate: "Session Preview",
      totalQuantity: liveTotal,
      garmentName: form.category.trim(),
      fabric: "Custom Apparel Knit",
      gsm: form.gsm,
      cutProfile: form.cutProfile,
      colorway: "Custom Specification",
      collarSpec: "Standard Bulk Spec",
      stitching: "Double-needle reinforced hems",
      printSpec: "Custom Production Spec",
      logoUrl: logoAsset?.src,
      sizes: liveSizes,
      customDesigns: customDesigns.length > 0 ? customDesigns : undefined,
      galleryImages: galleryImages.length > 0 ? galleryImages : undefined,
      isDraft: true,
    };

    saveSessionReview(detail);
    setReviewsList((prev) => [toReviewItem(detail), ...prev]);
    setSubmittedReviewId(id);

    try {
      const result = await submitReviewToGoogle(detail);
      setSubmissionMode(result.status);
    } catch {
      // Network upload failed, keep local session preview & draft fallback
      setSubmissionMode("draft-only");
      setError(
        "Could not upload to Google Drive right now, so your review is saved locally as a session preview & downloadable draft.",
      );
    } finally {
      setIsSubmitted(true);
      setSubmitting(false);
    }
  };

  return (
    <section
      id="reviews"
      className="border-t bg-background px-4 py-16 sm:px-6 sm:py-24 md:px-16 md:py-32 overflow-hidden max-w-full"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-8 sm:pb-12">
        <div>
          <p className="tech text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-muted-foreground">
            Client Feedback &bull; Verified Production Runs
          </p>
          <h2 className="font-expanded mt-2 sm:mt-3 text-3xl sm:text-5xl md:text-6xl">
            Trusted by modern brands.
          </h2>
        </div>
        <p className="tech text-xs sm:text-sm text-muted-foreground">
          B2B Manufacturing / 5.0 Rating
        </p>
      </div>

      {/* Reviews Grid */}
      <div className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
        {reviewsList.map((review) => {
          const isDanishVerma = review.name === "Danish Verma";
          const isSessionDraft = Boolean(review.isDraft);
          const isClickable = isDanishVerma || isSessionDraft;
          const targetId = isDanishVerma ? "danish-verma" : review.id;

          const cardContent = (
            <SpotlightCard
              key={review.id}
              className={`flex h-full flex-col justify-between border border-border/70 p-5 sm:p-6 md:p-8 transition-all duration-300 ${
                isClickable
                  ? "group-hover:border-foreground/50 group-hover:bg-accent/15 cursor-pointer"
                  : ""
              }`}
              spotlightColor="rgba(255, 255, 255, 0.18)"
              intensity={0.25}
              spotlightSize={280}
              borderGlow={0.65}
              flare={true}
              ambient={false}
            >
              <div>
                {/* Rating Stars & Badges */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    className="flex items-center gap-1 text-foreground"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="size-4 fill-foreground stroke-foreground" />
                    ))}
                  </div>

                  {isSessionDraft && (
                    <span className="tech inline-flex items-center gap-1 bg-thread/20 px-2 py-0.5 text-[10px] uppercase tracking-wider text-thread">
                      Session Preview
                      <ArrowUpRight className="size-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  )}

                  {isDanishVerma && (
                    <span className="tech inline-flex items-center gap-1 border border-thread/40 bg-thread/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-thread">
                      Verified Case Study
                      <ArrowUpRight className="size-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  )}
                </div>

                {/* Review Text */}
                <p className="mt-5 sm:mt-6 text-sm sm:text-base leading-relaxed text-foreground/90 md:text-lg">
                  &ldquo;{review.content}&rdquo;
                </p>
              </div>

              {/* Client Info & Product Tag */}
              <div className="mt-6 sm:mt-8 border-t border-border/50 pt-4 sm:pt-5">
                <div className="mb-2.5 sm:mb-3 flex flex-wrap items-center gap-2">
                  <span className="tech inline-block bg-accent px-2 sm:px-2.5 py-1 text-[10px] sm:text-[11px] text-muted-foreground">
                    {review.category}
                  </span>
                  {review.batch && (
                    <span className="tech inline-block border border-border/60 px-2 py-0.5 text-[10px] text-muted-foreground">
                      PO: {review.batch}
                    </span>
                  )}
                </div>
                <div className="font-expanded text-sm sm:text-base text-foreground flex items-center justify-between">
                  <span>{review.name}</span>
                  {isClickable && (
                    <span className="tech text-[10px] text-muted-foreground group-hover:text-thread transition-colors">
                      View Order &rarr;
                    </span>
                  )}
                </div>
                <div className="tech mt-1 text-[11px] sm:text-xs text-muted-foreground">
                  {review.role} &bull; <span className="text-foreground">{review.company}</span>
                </div>
              </div>
            </SpotlightCard>
          );

          if (isClickable) {
            return (
              <Link
                key={review.id}
                to="/reviews/$id"
                params={{ id: targetId }}
                className="group block h-full focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                aria-label={`View ${review.name}'s ${review.company} order details and review`}
              >
                {cardContent}
              </Link>
            );
          }

          return <div key={review.id}>{cardContent}</div>;
        })}
      </div>

      {/* ========================================================================= */}
      {/* DYNAMIC REVIEW BUILDER & UNSENT DRAFT EXPORTER */}
      {/* ========================================================================= */}
      <div className="mt-10 sm:mt-14 border-t border-border/70 pt-8 sm:pt-10">
        <div className="flex flex-col gap-6 rounded-none border border-border/60 bg-accent/20 p-4 sm:p-6 md:p-8">
          {/* Section banner & trigger */}
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="tech text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-muted-foreground">
                Production Experience &bull; Client Submissions
              </span>
              <h3 className="font-expanded mt-2 text-2xl md:text-3xl text-foreground">
                Manufactured with Zevrae?
              </h3>
              <p className="tech mt-1 text-sm text-muted-foreground">
                Share your order details, artwork, and event photos to build a live review page preview.
              </p>
            </div>

            <Button
              type="button"
              variant={isWriting ? "industrial-ghost" : "industrial"}
              size="lg"
              onClick={() => {
                setIsWriting((prev) => !prev);
                setError("");
              }}
              className="shrink-0 gap-2"
            >
              {isWriting ? (
                <>
                  <X className="size-4" />
                  Close Form
                </>
              ) : (
                <>
                  <PenLine className="size-4" />
                  Write a Review
                </>
              )}
            </Button>
          </div>

          {/* Form / Draft Confirmation Panel */}
          {isWriting && (
            <div className="mt-6 border-t border-border/60 pt-6">
              {isSubmitted && submittedReviewId ? (
                /* Session Preview + Unsent Draft View */
                <div className="space-y-6 bg-background/50 p-6 border border-border">
                  <div className="flex items-start gap-4">
                    <div className="flex size-9 shrink-0 items-center justify-center bg-thread text-background">
                      <Check className="size-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-expanded text-lg md:text-xl text-foreground">
                        {submissionMode === "submitted"
                          ? "Review & photos sent for verification!"
                          : "Saved to local session preview (unsent draft)"}
                      </h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {submissionMode === "submitted"
                          ? "Your review, order details, and uploaded photos have been logged to our Google Sheet & Drive folder for verification, and are live to preview in this browser session."
                          : "Your dynamic review card and full order page are ready to preview in this browser session. Because no remote review webhook URL is active yet, nothing was sent externally—download or copy your draft below to share with your production manager."}
                      </p>
                      {error && (
                        <p role="alert" className="pt-1 text-xs text-destructive tech">
                          {error}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 border-t border-border/50 pt-5">
                    <Button
                      variant="industrial"
                      size="lg"
                      asChild
                      className="w-full sm:w-auto gap-2"
                    >
                      <Link to="/reviews/$id" params={{ id: submittedReviewId }}>
                        Open Full Review Page
                        <ExternalLink className="size-4" />
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="industrial-ghost"
                      size="lg"
                      onClick={handleDownloadDraft}
                      className="w-full sm:w-auto gap-2"
                    >
                      <Download className="size-4" />
                      Download Draft (.txt)
                    </Button>
                    <Button
                      type="button"
                      variant="industrial-ghost"
                      size="lg"
                      onClick={handleCopyDraft}
                      className="w-full sm:w-auto gap-2"
                    >
                      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                      {copied ? "Draft Copied" : "Copy Draft"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="lg"
                      onClick={() => {
                        setIsSubmitted(false);
                        resetForm();
                      }}
                      className="w-full sm:w-auto gap-2 text-muted-foreground hover:text-foreground"
                    >
                      <RotateCcw className="size-4" />
                      Write Another Review
                    </Button>
                  </div>
                </div>
              ) : (
                /* Active Dynamic Review Form */
                <form onSubmit={handleSubmit} className="space-y-8">
                  {/* 1. Star Rating */}
                  <div>
                    <label className="tech mb-2 block text-xs">
                      Overall Rating <span className="text-thread">*</span>
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      <div
                        className="flex items-center gap-1.5"
                        role="radiogroup"
                        aria-label="Select star rating"
                      >
                        {[1, 2, 3, 4, 5].map((star) => {
                          const active = (hoverRating || form.rating) >= star;
                          return (
                            <button
                              key={star}
                              type="button"
                              role="radio"
                              aria-checked={form.rating === star}
                              aria-label={`${star} star${star > 1 ? "s" : ""}`}
                              onMouseEnter={() => setHoverRating(star)}
                              onMouseLeave={() => setHoverRating(0)}
                              onClick={() => setForm({ ...form, rating: star })}
                              className="p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            >
                              <Star
                                className={`size-6 transition-colors ${
                                  active
                                    ? "fill-foreground stroke-foreground"
                                    : "fill-transparent stroke-muted-foreground/40"
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                      <span className="tech text-xs text-muted-foreground">
                        {RATING_LABELS[hoverRating || form.rating]}
                      </span>
                    </div>
                  </div>

                  {/* 2. Client & Company Identity */}
                  <div className="space-y-4">
                    <div className="tech text-[10px] uppercase tracking-wider text-thread border-b border-border/50 pb-2">
                      1. Client &amp; Brand Details
                    </div>
                    <div className="grid gap-4 md:grid-cols-3">
                      <label className="block">
                        <span className="tech mb-2 block text-xs">
                          Your Name <span className="text-thread">*</span>
                        </span>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Danish Verma"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          className="catalogue-input text-sm"
                          maxLength={80}
                        />
                      </label>

                      <label className="block">
                        <span className="tech mb-2 block text-xs">
                          Brand / Company Name <span className="text-thread">*</span>
                        </span>
                        <input
                          type="text"
                          required
                          placeholder="e.g. OWASP"
                          value={form.company}
                          onChange={(e) => setForm({ ...form, company: e.target.value })}
                          className="catalogue-input text-sm"
                          maxLength={100}
                        />
                      </label>

                      <label className="block">
                        <span className="tech mb-2 block text-xs">
                          Role / Chapter{" "}
                          <span className="text-muted-foreground">(Optional)</span>
                        </span>
                        <input
                          type="text"
                          placeholder="e.g. President of student chapter"
                          value={form.role}
                          onChange={(e) => setForm({ ...form, role: e.target.value })}
                          className="catalogue-input text-sm"
                          maxLength={80}
                        />
                      </label>
                    </div>

                    {/* Optional Brand Logo Upload */}
                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      <label className="inline-flex cursor-pointer items-center gap-2 border border-border/80 bg-background/60 px-3.5 py-2 text-xs hover:border-foreground/50 transition-colors">
                        <Upload className="size-3.5 text-thread" />
                        <span className="tech">
                          {logoAsset ? "Change Brand Logo" : "Upload Brand Logo (Optional)"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => handleSingleUpload(e.target.files?.[0], setLogoAsset)}
                        />
                      </label>

                      {logoAsset && (
                        <div className="flex items-center gap-2 border border-border bg-white px-2.5 py-1">
                          <img
                            src={logoAsset.src}
                            alt="Uploaded brand logo preview"
                            className="h-7 w-auto max-w-[100px] object-contain"
                          />
                          <button
                            type="button"
                            onClick={() => setLogoAsset(null)}
                            className="p-0.5 text-black/60 hover:text-black"
                            aria-label="Remove logo"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 3. Order Specs & Size Breakdown */}
                  <div className="space-y-4">
                    <div className="tech text-[10px] uppercase tracking-wider text-thread border-b border-border/50 pb-2">
                      2. Order Details &amp; Size Breakdown
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                      <label className="block">
                        <span className="tech mb-2 block text-xs">
                          Garment Category <span className="text-thread">*</span>
                        </span>
                        <select
                          value={form.category}
                          onChange={(e) => setForm({ ...form, category: e.target.value })}
                          className="catalogue-select text-sm"
                        >
                          {PRESET_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block">
                        <span className="tech mb-2 block text-xs">Fabric GSM</span>
                        <select
                          value={form.gsm}
                          onChange={(e) => setForm({ ...form, gsm: e.target.value })}
                          className="catalogue-select text-sm"
                        >
                          {PRESET_GSM.map((gsm) => (
                            <option key={gsm} value={gsm}>
                              {gsm}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block">
                        <span className="tech mb-2 block text-xs">Cut Profile / Fit</span>
                        <select
                          value={form.cutProfile}
                          onChange={(e) => setForm({ ...form, cutProfile: e.target.value })}
                          className="catalogue-select text-sm"
                        >
                          {PRESET_CUTS.map((cut) => (
                            <option key={cut} value={cut}>
                              {cut}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    {/* Size-Wise Quantities or Quick Total */}
                    <div className="border border-border/60 bg-background/40 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="tech text-xs text-foreground">
                          Size-Wise Quantities{" "}
                          <span className="text-muted-foreground">(Optional — auto-builds your invoice table)</span>
                        </span>
                        <span className="tech text-xs text-thread">
                          Total: {liveTotal} pcs
                        </span>
                      </div>

                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                        {REVIEW_SIZES.map((size) => (
                          <label key={size} className="block">
                            <span className="tech mb-1 block text-[10px] text-muted-foreground">
                              {size}
                            </span>
                            <input
                              type="number"
                              min={0}
                              max={99999}
                              placeholder="0"
                              value={sizeCounts[size]}
                              onChange={(e) =>
                                setSizeCounts((prev) => ({ ...prev, [size]: e.target.value }))
                              }
                              className="catalogue-input text-xs py-1.5 font-mono"
                            />
                          </label>
                        ))}
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 pt-2 border-t border-border/40">
                        {liveSizes.length === 0 && (
                          <label className="block">
                            <span className="tech mb-1 block text-[10px] text-muted-foreground">
                              Or Enter Total Order Qty (pcs)
                            </span>
                            <input
                              type="number"
                              min={0}
                              max={999999}
                              placeholder="e.g. 100"
                              value={form.fallbackTotal}
                              onChange={(e) =>
                                setForm({ ...form, fallbackTotal: e.target.value })
                              }
                              className="catalogue-input text-xs py-1.5 font-mono"
                            />
                          </label>
                        )}
                        <label className="block">
                          <span className="tech mb-1 block text-[10px] text-muted-foreground">
                            Invoice / Batch Ref (Optional)
                          </span>
                          <input
                            type="text"
                            placeholder="e.g. ZR-INV-2026-084"
                            value={form.batch}
                            onChange={(e) => setForm({ ...form, batch: e.target.value })}
                            className="catalogue-input text-xs py-1.5"
                            maxLength={60}
                          />
                        </label>
                      </div>
                    </div>

                    {/* Key Highlight Quick Picker */}
                    <div>
                      <span className="tech mb-2 block text-xs">
                        Key Highlight{" "}
                        <span className="text-muted-foreground">(Optional badge on your review)</span>
                      </span>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {PRESET_HIGHLIGHTS.map((item) => {
                          const selected = form.keyHighlight === item;
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() =>
                                setForm({ ...form, keyHighlight: selected ? "" : item })
                              }
                              className={`tech px-2.5 py-1 text-[10px] border transition-colors ${
                                selected
                                  ? "border-thread bg-thread/15 text-thread"
                                  : "border-border/70 bg-background/40 text-muted-foreground hover:text-foreground"
                              }`}
                            >
                              {item}
                            </button>
                          );
                        })}
                      </div>
                      <input
                        type="text"
                        placeholder="Or type your own highlight..."
                        value={form.keyHighlight}
                        onChange={(e) => setForm({ ...form, keyHighlight: e.target.value })}
                        className="catalogue-input text-xs py-1.5"
                        maxLength={60}
                      />
                    </div>
                  </div>

                  {/* 4. Review Text */}
                  <label className="block">
                    <span className="tech mb-2 block text-xs">
                      Your Production Review <span className="text-thread">*</span>
                    </span>
                    <textarea
                      required
                      rows={3}
                      placeholder="Share your experience with fabric weight, collar ribbing, printing, or bulk delivery..."
                      value={form.content}
                      onChange={(e) => setForm({ ...form, content: e.target.value })}
                      className="catalogue-input text-sm"
                      maxLength={1000}
                    />
                    <div className="mt-1 flex justify-between text-[11px] text-muted-foreground tech">
                      <span>Keep it short &amp; real — your order details and photos speak for themselves.</span>
                      <span>{form.content.length}/1000</span>
                    </div>
                  </label>

                  {/* 5. Custom Artwork & Event Photos Upload */}
                  <div className="space-y-4">
                    <div className="tech text-[10px] uppercase tracking-wider text-thread border-b border-border/50 pb-2">
                      3. Customised Designs &amp; Order Photos{" "}
                      <span className="text-muted-foreground">(Optional)</span>
                    </div>

                    {/* Front & Back Custom Designs */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      {/* Front Design */}
                      <div className="border border-border/60 bg-black/50 p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="tech text-[10px] text-thread">FRONT DESIGN</span>
                          {frontDesignAsset && (
                            <button
                              type="button"
                              onClick={() => setFrontDesignAsset(null)}
                              className="tech text-[10px] text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
                            >
                              <Trash2 className="size-3" />
                              Remove
                            </button>
                          )}
                        </div>
                        {frontDesignAsset ? (
                          <div className="relative h-32 w-full flex items-center justify-center bg-black overflow-hidden">
                            <img
                              src={frontDesignAsset.src}
                              alt="Front design preview"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        ) : (
                          <label className="flex h-24 cursor-pointer flex-col items-center justify-center border border-dashed border-border/70 text-center hover:border-foreground/50 transition-colors">
                            <ImagePlus className="size-4 text-muted-foreground mb-1" />
                            <span className="tech text-[10px] text-muted-foreground">
                              Upload Front Design
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(e) =>
                                handleSingleUpload(e.target.files?.[0], setFrontDesignAsset)
                              }
                            />
                          </label>
                        )}
                      </div>

                      {/* Back Design */}
                      <div className="border border-border/60 bg-black/50 p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="tech text-[10px] text-thread">BACK DESIGN</span>
                          {backDesignAsset && (
                            <button
                              type="button"
                              onClick={() => setBackDesignAsset(null)}
                              className="tech text-[10px] text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
                            >
                              <Trash2 className="size-3" />
                              Remove
                            </button>
                          )}
                        </div>
                        {backDesignAsset ? (
                          <div className="relative h-32 w-full flex items-center justify-center bg-black overflow-hidden">
                            <img
                              src={backDesignAsset.src}
                              alt="Back design preview"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        ) : (
                          <label className="flex h-24 cursor-pointer flex-col items-center justify-center border border-dashed border-border/70 text-center hover:border-foreground/50 transition-colors">
                            <ImagePlus className="size-4 text-muted-foreground mb-1" />
                            <span className="tech text-[10px] text-muted-foreground">
                              Upload Back Design
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(e) =>
                                handleSingleUpload(e.target.files?.[0], setBackDesignAsset)
                              }
                            />
                          </label>
                        )}
                      </div>
                    </div>

                    {/* Event / Order Photos (up to 3) */}
                    <div className="border border-border/60 bg-background/40 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="tech text-xs text-foreground">
                          Order / Event Photos{" "}
                          <span className="text-muted-foreground">
                            ({galleryAssets.length}/3 uploaded)
                          </span>
                        </span>
                        {galleryAssets.length < 3 && (
                          <label className="inline-flex cursor-pointer items-center gap-1.5 border border-border/80 bg-background px-3 py-1 text-[10px] hover:border-foreground/50 transition-colors">
                            <Upload className="size-3 text-thread" />
                            <span className="tech">Add Photos</span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              className="sr-only"
                              onChange={(e) => handleGalleryUpload(e.target.files)}
                            />
                          </label>
                        )}
                      </div>

                      {galleryAssets.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {galleryAssets.map((asset, idx) => (
                            <div
                              key={`${asset.fileName}-${idx}`}
                              className="border border-border/70 bg-card overflow-hidden"
                            >
                              <div className="relative aspect-[4/3] bg-black/40">
                                <img
                                  src={asset.src}
                                  alt={`Uploaded order photo ${idx + 1}`}
                                  className="h-full w-full object-cover"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setGalleryAssets((prev) => prev.filter((_, i) => i !== idx))
                                  }
                                  className="absolute top-2 right-2 bg-background/90 border border-border p-1 text-foreground hover:text-destructive"
                                  aria-label={`Remove photo ${idx + 1}`}
                                >
                                  <Trash2 className="size-3" />
                                </button>
                              </div>
                              <div className="px-2.5 py-1.5 border-t border-border/50">
                                <span className="tech text-[10px] text-muted-foreground">
                                  Shot 0{idx + 1}: Verified Merch
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {error && (
                    <p role="alert" className="text-sm text-destructive tech">
                      {error}
                    </p>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-between gap-4 border-t border-border/70 pt-5">
                    <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                      <Button
                        type="submit"
                        variant="industrial"
                        size="lg"
                        disabled={submitting}
                        className="w-full sm:w-auto gap-2"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="size-4 animate-spin" />
                            Saving Review...
                          </>
                        ) : (
                          <>
                            <Check className="size-4" />
                            Preview &amp; Add Review
                          </>
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="industrial-ghost"
                        size="lg"
                        onClick={handleDownloadDraft}
                        disabled={!form.name.trim() || !form.content.trim()}
                        className="w-full sm:w-auto gap-2"
                      >
                        <Download className="size-4" />
                        Download Draft
                      </Button>
                      <Button
                        type="button"
                        variant="industrial-ghost"
                        size="lg"
                        onClick={handleCopyDraft}
                        disabled={!form.name.trim() || !form.content.trim()}
                        className="w-full sm:w-auto gap-2"
                      >
                        {copied ? (
                          <Check className="size-4 text-emerald-400" />
                        ) : (
                          <Copy className="size-4" />
                        )}
                        {copied ? "Copied!" : "Copy Draft"}
                      </Button>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setIsWriting(false);
                        setError("");
                      }}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Reviews;
