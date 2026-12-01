import owasp1 from "@/assets/owasp1.webp";
import owasp2 from "@/assets/owasp2.webp";
import owasp3 from "@/assets/owasp3.webp";
import frontDesign from "@/assets/products/front design.webp";
import backDesign from "@/assets/products/back design.webp";

export const REVIEW_SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;
export type ReviewSize = (typeof REVIEW_SIZES)[number];

export interface ReviewItem {
  id: string;
  name: string;
  role: string;
  company: string;
  category: string;
  rating: number;
  content: string;
  batch?: string | undefined;
  isDraft?: boolean | undefined;
}

export interface GalleryImage {
  id: string;
  src: string;
  alt?: string | undefined;
  title?: string | undefined;
  caption?: string | undefined;
  tag?: string | undefined;
}

export interface CustomDesignItem {
  id: string;
  src: string;
  label: string;
  title: string;
  caption: string;
}

export interface ReviewSizeRow {
  size: string;
  quantity: number;
  ratio: string;
}

export interface ReviewDetailData {
  id: string;
  name: string;
  role: string;
  company: string;
  organizationLabel?: string | undefined;
  category: string;
  rating: number;
  content: string;
  keyHighlight?: string | undefined;
  batch: string;
  invoiceNumber: string;
  orderDate: string;
  totalQuantity: number;
  garmentName: string;
  fabric: string;
  gsm: string;
  cutProfile?: string | undefined;
  colorway: string;
  collarSpec: string;
  stitching: string;
  printSpec: string;
  logoUrl?: string | undefined;
  sizes: ReviewSizeRow[];
  customDesigns?: CustomDesignItem[] | undefined;
  galleryImages?: GalleryImage[] | undefined;
  isDraft?: boolean | undefined;
}

// =============================================================================
// CLIENT REVIEWS / TESTIMONIALS DATA
// Verified reviews displayed on the public catalogue & homepage.
// =============================================================================
export const REVIEWS: ReviewItem[] = [
  {
    id: "1",
    name: "Danish Verma",
    role: "President of student chapter",
    company: "OWASP",
    category: "Heavyweight Oversized Tees (240 GSM)",
    rating: 5,
    content:
      "The fabric weight, collar ribbing, and custom Pantone matching were spot on. Working with Zevrae cut our sampling cycle in half, and the finished bulk run sold out in 48 hours.",
  },
  {
    id: "2",
    name: "Rahul",
    role: "Owner of gaming org",
    company: "Wynasty",
    category: "French Terry Hoodies (320 GSM)",
    rating: 5,
    content:
      "Finding an apparel manufacturer that takes custom GSM, double-needle stitching, and custom private label necktags this seriously is rare. Seamless communication and strict QC.",
  },
  {
    id: "3",
    name: "Vikram Patel",
    role: "Brand Director",
    company: "Raw Craft Co.",
    category: "Polo T-Shirts & Custom Embroidery",
    rating: 5,
    content:
      "Consistent sizing across S through XXL, flawless embroidery placement, and eco-friendly packaging. Zevrae has been our primary manufacturing partner for 3 consecutive seasons.",
  },
];

export const DANISH_VERMA_REVIEW: ReviewDetailData = {
  id: "danish-verma",
  name: "Danish Verma",
  role: "President of student chapter",
  company: "OWASP",
  organizationLabel: "OWASP Student Chapter",
  category: "Heavyweight Oversized Tees (240 GSM)",
  rating: 5,
  content:
    "We needed high-quality oversized T-shirts for our student chapter, and Zevrae delivered beyond expectations. The fabric weight was perfect, the collar ribbing was exactly as specified, and their custom Pantone matching was spot on. ",
  keyHighlight: "Pantone Matching",
  batch: "PO-2026-OWASP-084",
  invoiceNumber: "ZR-INV-2026-084",
  orderDate: "Verified Production Run",
  totalQuantity: 100,
  garmentName: "Heavyweight Oversized Cotton T-Shirt",
  fabric: "100% Combed Compact Cotton (Single Jersey Knit)",
  gsm: "240 GSM",
  cutProfile: "Oversized Relaxed",
  colorway: "Jet Black (Custom Pantone Black Lab Dip)",
  collarSpec: '1.25" High-Density 1x1 Lycra Ribbed Crewneck (Anti-Sag)',
  stitching: "Double-needle reinforced hems, chain-stitched shoulders, taped neck seam",
  printSpec: "High-Density Precision Discharge & Plastisol Screen Print",
  logoUrl: "/owasp logo.jpg",
  sizes: [
    { size: "XS", quantity: 25, ratio: "8.3%" },
    { size: "S", quantity: 55, ratio: "18.3%" },
    { size: "M", quantity: 90, ratio: "30.0%" },
    { size: "L", quantity: 80, ratio: "26.7%" },
    { size: "XL", quantity: 35, ratio: "11.7%" },
    { size: "XXL", quantity: 15, ratio: "5.0%" },
  ],
  customDesigns: [
    {
      id: "front-design",
      src: frontDesign,
      label: "FRONT DESIGN",
      title: "Front Chest Artwork",
      caption: "OWASP x Fi // HACK // SECURE // EMPOWER",
    },
    {
      id: "back-design",
      src: backDesign,
      label: "BACK DESIGN",
      title: "Back Customisation Artwork",
      caption: "$USER Danish aka. Snorlax",
    },
  ],
  galleryImages: [
    {
      id: "owasp-1",
      src: owasp1,
      alt: "OWASP custom apparel — shot 01",
    },
    {
      id: "owasp-2",
      src: owasp2,
      alt: "OWASP custom apparel — shot 02",
    },
    {
      id: "owasp-3",
      src: owasp3,
      alt: "OWASP custom apparel — shot 03",
    },
  ],
};

// =============================================================================
// SESSION REVIEW HELPERS & STORAGE
// Enables dynamic review cards & full case-study preview pages in-session
// without misrepresenting local drafts as server-verified submissions.
// =============================================================================
const SESSION_STORAGE_KEY = "zevrae_session_reviews_v1";
const memoryReviews = new Map<string, ReviewDetailData>();

export function calculateSizeBreakdown(
  counts: Partial<Record<ReviewSize, number>>,
  fallbackTotal = 0,
): { sizes: ReviewSizeRow[]; totalQuantity: number } {
  const entries = REVIEW_SIZES.map((size) => ({
    size,
    quantity: Math.max(0, Math.floor(Number(counts[size]) || 0)),
  })).filter((entry) => entry.quantity > 0);

  const sum = entries.reduce((acc, item) => acc + item.quantity, 0);
  if (sum === 0) {
    return {
      sizes: [],
      totalQuantity: Math.max(0, Math.floor(Number(fallbackTotal) || 0)),
    };
  }

  return {
    sizes: entries.map((entry) => ({
      size: entry.size,
      quantity: entry.quantity,
      ratio: `${((entry.quantity / sum) * 100).toFixed(1)}%`,
    })),
    totalQuantity: sum,
  };
}

export function toReviewItem(detail: ReviewDetailData): ReviewItem {
  return {
    id: detail.id,
    name: detail.name,
    role: detail.role,
    company: detail.company,
    category: detail.category,
    rating: detail.rating,
    content: detail.content,
    batch: detail.batch || undefined,
    isDraft: detail.isDraft,
  };
}

function persistMemoryToSession(): void {
  if (typeof window === "undefined" || !window.sessionStorage) return;
  try {
    const serialized = JSON.stringify(Array.from(memoryReviews.values()));
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, serialized);
  } catch {
    // Quota exceeded (e.g. multiple high-res images): keep in memory map for active SPA navigation
  }
}

export function getSessionReviews(): ReviewDetailData[] {
  if (typeof window !== "undefined" && window.sessionStorage) {
    try {
      const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ReviewDetailData[];
        for (const item of parsed) {
          if (item?.id && !memoryReviews.has(item.id)) {
            memoryReviews.set(item.id, item);
          }
        }
      }
    } catch {
      // Ignore malformed session data
    }
  }
  return Array.from(memoryReviews.values());
}

export function saveSessionReview(detail: ReviewDetailData): void {
  memoryReviews.set(detail.id, detail);
  persistMemoryToSession();
}

export function getSessionReviewById(id: string): ReviewDetailData | undefined {
  if (memoryReviews.has(id)) {
    return memoryReviews.get(id);
  }
  return getSessionReviews().find((item) => item.id === id);
}

export function getReviewDetailById(id: string): ReviewDetailData | undefined {
  if (id === "danish-verma" || id === "1") {
    return DANISH_VERMA_REVIEW;
  }
  return getSessionReviewById(id);
}

export function clearSessionReviews(): void {
  memoryReviews.clear();
  if (typeof window !== "undefined" && window.sessionStorage) {
    try {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
}

export interface ReviewImagePayload {
  name: string;
  dataUrl: string;
}

export interface ReviewSubmissionPayload {
  type: "review";
  timestamp: string;
  id: string;
  name: string;
  role: string;
  company: string;
  category: string;
  gsm: string;
  cutProfile: string;
  rating: number;
  keyHighlight: string;
  batch: string;
  totalQuantity: number;
  sizes: ReviewSizeRow[];
  content: string;
  logo?: ReviewImagePayload | undefined;
  frontDesign?: ReviewImagePayload | undefined;
  backDesign?: ReviewImagePayload | undefined;
  galleryImages: ReviewImagePayload[];
}

// =============================================================================
// GOOGLE DRIVE + GOOGLE SHEETS REVIEW UPLOAD CONFIGURATION
// Deploy scripts/google-apps-script-reviews.gs as a Google Apps Script Web App
// (Execute as: Me | Who has access: Anyone) and paste the Web App URL below
// or set VITE_REVIEW_WEBHOOK_URL in your environment.
// =============================================================================
export const REVIEW_WEBHOOK_URL =
  (typeof import.meta !== "undefined" &&
    (import.meta as { env?: Record<string, string | undefined> }).env?.["VITE_REVIEW_WEBHOOK_URL"]) ||
  "https://script.google.com/macros/s/AKfycbwNqfngQgL5GG55HSRNTR8EcVMUq0phEKHP1DsNVwJYbwpaa4txlYj_c7jFVwf7dWZasw/exec";

export function buildReviewSubmissionPayload(detail: ReviewDetailData): ReviewSubmissionPayload {
  const safeBrand = detail.company.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "client";
  const front = detail.customDesigns?.find((d) => d.id.endsWith("-front") || d.id === "front-design");
  const back = detail.customDesigns?.find((d) => d.id.endsWith("-back") || d.id === "back-design");

  return {
    type: "review",
    timestamp: new Date().toISOString(),
    id: detail.id,
    name: detail.name,
    role: detail.role,
    company: detail.company,
    category: detail.category,
    gsm: detail.gsm,
    cutProfile: detail.cutProfile || "",
    rating: detail.rating,
    keyHighlight: detail.keyHighlight || "",
    batch: detail.batch || detail.invoiceNumber,
    totalQuantity: detail.totalQuantity,
    sizes: detail.sizes,
    content: detail.content,
    logo: detail.logoUrl ? { name: `${safeBrand}-logo`, dataUrl: detail.logoUrl } : undefined,
    frontDesign: front ? { name: `${safeBrand}-front-design`, dataUrl: front.src } : undefined,
    backDesign: back ? { name: `${safeBrand}-back-design`, dataUrl: back.src } : undefined,
    galleryImages: (detail.galleryImages ?? []).map((img, idx) => ({
      name: `${safeBrand}-shot-0${idx + 1}`,
      dataUrl: img.src,
    })),
  };
}

export async function submitReviewToGoogle(
  detail: ReviewDetailData,
  webhookUrl = REVIEW_WEBHOOK_URL,
): Promise<{ status: "submitted" | "draft-only" }> {
  const endpoint = webhookUrl.trim();
  if (!endpoint) {
    return { status: "draft-only" };
  }

  const payload = buildReviewSubmissionPayload(detail);
  await fetch(endpoint, {
    method: "POST",
    mode: "no-cors",
    headers: {
      "Content-Type": "text/plain;charset=utf-8",
    },
    body: JSON.stringify(payload),
  });

  return { status: "submitted" };
}

/**
 * Compresses/reads a user-selected image into a lightweight data URL (or object URL fallback)
 * so uploaded logos, designs, and event shots work immediately across client routes.
 */
export async function readImageForSession(file: File): Promise<string> {
  if (typeof window === "undefined") return "";

  const fallbackRead = (): Promise<string> =>
    new Promise((resolve) => {
      if (typeof FileReader !== "undefined") {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.onerror = () => resolve(URL.createObjectURL(file));
        reader.readAsDataURL(file);
        return;
      }
      resolve(URL.createObjectURL(file));
    });

  if (typeof document === "undefined" || typeof Image === "undefined") {
    return fallbackRead();
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const maxDim = 1200;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const scale = maxDim / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          fallbackRead().then(resolve);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const mime = file.type === "image/png" ? "image/png" : "image/jpeg";
        const compressed = canvas.toDataURL(mime, 0.82);
        URL.revokeObjectURL(objectUrl);
        resolve(compressed);
      } catch {
        URL.revokeObjectURL(objectUrl);
        fallbackRead().then(resolve);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      fallbackRead().then(resolve);
    };

    img.src = objectUrl;
  });
}
