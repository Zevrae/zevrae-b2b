import { useEffect, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReviewDetail } from "@/components/zevrae/ReviewDetail";
import {
  getReviewDetailById,
  getSessionReviewById,
  type ReviewDetailData,
} from "@/lib/reviews";

type LoaderResult =
  | { kind: "ready"; review: ReviewDetailData }
  | { kind: "pending-client"; id: string };

export const Route = createFileRoute("/reviews/$id")({
  loader: ({ params }): LoaderResult => {
    const resolved = getReviewDetailById(params.id);
    if (resolved) {
      return { kind: "ready", review: resolved };
    }
    // Dynamic session reviews live in browser sessionStorage; defer lookup to client hydration on SSR
    if (typeof window === "undefined" && params.id.startsWith("review-")) {
      return { kind: "pending-client", id: params.id };
    }
    throw notFound();
  },
  head: ({ loaderData }) => {
    const review = loaderData?.kind === "ready" ? loaderData.review : undefined;
    const title = review
      ? `${review.name} (${review.company}) Order Details & Review — ZEVRAE B2B`
      : "Client Review — ZEVRAE B2B";
    const description = review
      ? `Case study and bulk apparel order details for ${review.name} at ${review.company}. ${review.category}.`
      : "Client order details and production review on Zevrae B2B.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ReviewPage,
});

function ReviewPage() {
  const loaderResult = Route.useLoaderData();
  const [clientReview, setClientReview] = useState<ReviewDetailData | null>(
    loaderResult.kind === "ready" ? loaderResult.review : null,
  );
  const [checkedClient, setCheckedClient] = useState(loaderResult.kind === "ready");

  useEffect(() => {
    if (loaderResult.kind === "pending-client") {
      const found = getSessionReviewById(loaderResult.id);
      setClientReview(found ?? null);
      setCheckedClient(true);
    } else {
      setClientReview(loaderResult.review);
      setCheckedClient(true);
    }
  }, [loaderResult]);

  if (!checkedClient) {
    return (
      <main className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
        <p className="tech text-xs text-muted-foreground">Loading review preview...</p>
      </main>
    );
  }

  if (!clientReview) {
    return (
      <main className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6 text-center">
        <h1 className="font-expanded text-2xl text-foreground">Session Review Expired</h1>
        <p className="tech mt-2 text-xs text-muted-foreground max-w-md">
          This session review preview is stored only in your browser tab session and is no longer available.
        </p>
        <Button variant="industrial-ghost" size="sm" className="mt-6" asChild>
          <Link to="/" hash="reviews" className="inline-flex items-center gap-2 text-xs">
            <ArrowLeft className="size-3.5" />
            Back to Reviews
          </Link>
        </Button>
      </main>
    );
  }

  return <ReviewDetail data={clientReview} />;
}
