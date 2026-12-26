import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { getProfile } from "@/lib/supabase/queries";
import { getMyWishlists, getCommunityWishlists } from "@/lib/supabase/wishlist";
import { WishlistsView } from "@/components/wishlist/wishlist-view";
import { Skeleton } from "@/components/ui/skeleton";
import type { Wishlist } from "@/types";

type MyWishlist = Wishlist & { item_count: number };

export const metadata: Metadata = {
  title: "wishlists",
};

function WishlistsFallback() {
  return (
    <div className="relative mx-auto max-w-6xl px-4 sm:px-6 py-10 space-y-10">
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <Skeleton className="h-6 w-36 bg-forest/80" />
          <Skeleton className="h-9 w-32 rounded-md bg-forest/80" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl border border-gold/20 bg-forest/70 p-5 space-y-3"
            >
              <Skeleton className="h-5 w-2/3 bg-gold/15" />
              <Skeleton className="h-4 w-full bg-gold/10" />
              <Skeleton className="h-4 w-1/3 bg-gold/10" />
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <Skeleton className="h-6 w-48 bg-forest/80" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl border border-gold/15 bg-forest/55 p-5 space-y-3"
            >
              <Skeleton className="h-5 w-3/4 bg-gold/15" />
              <Skeleton className="h-4 w-5/6 bg-gold/10" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

async function WishlistsContent({
  searchParams,
}: {
  searchParams: Promise<{ create?: string }>;
}) {
  await connection();

  const [{ create }, profile] = await Promise.all([searchParams, getProfile()]);
  const isSignedIn = Boolean(profile);

  const [myWishlists, community] = await Promise.all([
    profile
      ? (getMyWishlists(profile.id) as Promise<MyWishlist[]>)
      : Promise.resolve<MyWishlist[]>([]),
    getCommunityWishlists(),
  ]);

  return (
    <WishlistsView
      key={create === "1" ? "create" : "browse"}
      myWishlists={myWishlists}
      communityWishlists={community}
      isSignedIn={isSignedIn}
      openCreateInitially={create === "1"}
    />
  );
}

export default function WishlistsPage({
  searchParams,
}: {
  searchParams: Promise<{ create?: string }>;
}) {
  return (
    <div className="relative min-h-[70vh] overflow-x-clip bg-forest-dark text-cream">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-80"
        style={{
          background:
            "radial-gradient(ellipse 60% 55% at 50% 15%, rgba(198,161,91,0.14), transparent 70%)",
        }}
        aria-hidden
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 pt-10 sm:pt-14 pb-2 text-center">
        <p className="text-xs uppercase tracking-[0.25em] text-gold-light">
          wishlists
        </p>
        <h1 className="font-display text-3xl sm:text-4xl text-snow mt-2">
          every wish, <br className="sm:hidden" />
          all in one place.
        </h1>
      </div>

      <Suspense fallback={<WishlistsFallback />}>
        <WishlistsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
