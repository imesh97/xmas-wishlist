import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getWishlistBySlug } from "@/lib/supabase/wishlist";
import { WishlistDetailView } from "@/components/wishlist/wishlist-detail-view";
import { Skeleton } from "@/components/ui/skeleton";
import type { WishlistItem } from "@/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await connection();

  const { slug } = await params;
  const wishlist = await getWishlistBySlug(slug);
  if (!wishlist) return { title: "wishlist not found" };
  return {
    title: wishlist.title,
    description: wishlist.description ?? undefined,
  };
}

function WishlistDetailFallback() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="rounded-2xl bg-forest/70 border border-gold/20 p-6 sm:p-8 space-y-4">
        <Skeleton className="h-4 w-24 bg-gold/15" />
        <Skeleton className="h-9 w-2/3 bg-gold/15" />
        <Skeleton className="h-4 w-1/2 bg-gold/10" />
        <div className="flex items-center gap-3 pt-2">
          <Skeleton className="h-9 w-9 rounded-full bg-gold/15" />
          <Skeleton className="h-4 w-32 bg-gold/10" />
        </div>
      </div>
      <div className="space-y-3">
        <Skeleton className="h-24 w-full rounded-xl bg-forest/55" />
        <Skeleton className="h-24 w-full rounded-xl bg-forest/55" />
      </div>
    </div>
  );
}

async function WishlistDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();

  const { slug } = await params;
  const wishlist = await getWishlistBySlug(slug);
  if (!wishlist) notFound();

  const items: WishlistItem[] = (wishlist.wishlist_items ?? [])
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order);

  return (
    <WishlistDetailView
      wishlist={{ ...wishlist, item_count: items.length }}
      items={items}
      ownerId={wishlist.owner_id}
      owner={wishlist.profiles}
    />
  );
}

export default function WishlistDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="bg-forest-dark min-h-[70vh] text-cream overflow-x-clip">
      <Suspense fallback={<WishlistDetailFallback />}>
        <WishlistDetailContent params={params} />
      </Suspense>
    </div>
  );
}
