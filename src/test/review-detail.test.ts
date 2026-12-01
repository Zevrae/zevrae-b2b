import { beforeEach, describe, expect, it } from "vitest";
import { DANISH_VERMA_REVIEW } from "@/components/zevrae/ReviewDetail";
import { REVIEWS } from "@/components/zevrae/Reviews";
import {
  REVIEW_WEBHOOK_URL,
  buildReviewSubmissionPayload,
  calculateSizeBreakdown,
  clearSessionReviews,
  getReviewDetailById,
  saveSessionReview,
  submitReviewToGoogle,
  toReviewItem,
  type ReviewDetailData,
} from "@/lib/reviews";

describe("Danish Verma Review & Order Details", () => {
  it("preserves Danish Verma's identity and review content", () => {
    const originalReview = REVIEWS.find((r) => r.name === "Danish Verma");
    expect(originalReview).toBeDefined();
    expect(DANISH_VERMA_REVIEW.name).toBe("Danish Verma");
    expect(DANISH_VERMA_REVIEW.company).toBe("OWASP");
    expect(DANISH_VERMA_REVIEW.content.trim().length).toBeGreaterThan(0);
  });

  it("uses the OWASP logo from the public directory", () => {
    expect(DANISH_VERMA_REVIEW.logoUrl).toBe("/owasp logo.jpg");
  });

  it("defines valid positive invoice quantity and size breakdown entries", () => {
    expect(DANISH_VERMA_REVIEW.totalQuantity).toBeGreaterThan(0);
    expect(DANISH_VERMA_REVIEW.sizes.length).toBeGreaterThan(0);
    DANISH_VERMA_REVIEW.sizes.forEach((s) => {
      expect(s.size).toBeTruthy();
      expect(s.quantity).toBeGreaterThan(0);
    });
  });

  it("includes three gallery images for the on-site event showcase", () => {
    expect(DANISH_VERMA_REVIEW.galleryImages).toBeDefined();
    expect(DANISH_VERMA_REVIEW.galleryImages).toHaveLength(3);
    DANISH_VERMA_REVIEW.galleryImages?.forEach((img) => {
      expect(img.id).toBeTruthy();
      expect(img.src).toBeTruthy();
    });
  });

  it("includes custom front and back artwork designs", () => {
    expect(DANISH_VERMA_REVIEW.customDesigns).toBeDefined();
    expect(DANISH_VERMA_REVIEW.customDesigns).toHaveLength(2);
    expect(DANISH_VERMA_REVIEW.customDesigns?.map((d) => d.id)).toEqual([
      "front-design",
      "back-design",
    ]);
    DANISH_VERMA_REVIEW.customDesigns?.forEach((design) => {
      expect(design.src).toBeTruthy();
      expect(design.title).toBeTruthy();
      expect(design.label).toBeTruthy();
    });
  });
});

describe("Dynamic Session Review Builder", () => {
  beforeEach(() => {
    clearSessionReviews();
  });

  it("computes size breakdown shares and totalQuantity automatically", () => {
    const { sizes, totalQuantity } = calculateSizeBreakdown({ M: 40, L: 60 });
    expect(totalQuantity).toBe(100);
    expect(sizes).toEqual([
      { size: "M", quantity: 40, ratio: "40.0%" },
      { size: "L", quantity: 60, ratio: "60.0%" },
    ]);
  });

  it("falls back cleanly to fallbackTotal when no size breakdown is provided", () => {
    const { sizes, totalQuantity } = calculateSizeBreakdown({}, 150);
    expect(sizes).toEqual([]);
    expect(totalQuantity).toBe(150);
  });

  it("stores and resolves dynamic session reviews by id alongside static Danish Verma", () => {
    const dynamicReview: ReviewDetailData = {
      ...DANISH_VERMA_REVIEW,
      id: "review-test-123",
      name: "Aarav Shah",
      company: "Apex Club",
      isDraft: true,
    };

    saveSessionReview(dynamicReview);

    expect(getReviewDetailById("danish-verma")?.name).toBe("Danish Verma");
    expect(getReviewDetailById("review-test-123")?.company).toBe("Apex Club");

    const card = toReviewItem(dynamicReview);
    expect(card.isDraft).toBe(true);
    expect(card.id).toBe("review-test-123");
  });

  it("builds Google Drive/Sheet payload and stays draft-only when webhook URL is unset", async () => {
    const payload = buildReviewSubmissionPayload(DANISH_VERMA_REVIEW);
    expect(payload.type).toBe("review");
    expect(payload.logo?.name).toBe("owasp-logo");
    expect(payload.frontDesign?.name).toBe("owasp-front-design");
    expect(payload.backDesign?.name).toBe("owasp-back-design");
    expect(payload.galleryImages).toHaveLength(3);

    const res = await submitReviewToGoogle(DANISH_VERMA_REVIEW, "");
    expect(res.status).toBe("draft-only");
    expect(REVIEW_WEBHOOK_URL).toMatch(/^https:\/\/script\.google\.com\/macros\/s\//);
  });
});
