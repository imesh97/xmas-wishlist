"use client";

import { useAuthStore, useAuthSync } from "@/store/auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { WishlistItems } from "@/components/wishlist/wishlist-items";
import { shareWishlist } from "@/lib/share";
import { Share2, Gift, ClipboardList } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Wishlist, WishlistItem, WishlistWithOwner } from "@/types";

type Props = {
  wishlist: Wishlist & { item_count: number };
  items: WishlistItem[];
  ownerId: string;
  owner: WishlistWithOwner["profiles"];
};

export function WishlistDetailView({ wishlist, items, ownerId, owner }: Props) {
  useAuthSync();
  const { profile, status } = useAuthStore();
  const isOwner =
    status === "authenticated" && profile?.id === ownerId && Boolean(profile);

  const ownerInitials =
    owner?.display_name
      ?.split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("") ?? "?";

  if (status === "loading") {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 space-y-6">
        <Skeleton className="h-8 w-2/3 bg-forest/70" />
        <Skeleton className="h-4 w-1/3 bg-forest/60" />
        <Skeleton className="h-40 w-full rounded-2xl bg-forest/55" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-16 sm:pb-12 text-cream">
      {/* Header */}
      <header className="rounded-2xl bg-forest/75 border border-gold/25 text-cream p-6 sm:p-8 shadow-card relative overflow-hidden">
        <div
          className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-gold/10 blur-2xl"
          aria-hidden
        />
        <div className="relative">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-gold-light text-xs uppercase tracking-[0.2em] mb-2">
                <ClipboardList className="h-3.5 w-3.5" />
                wishlist
              </div>
              <h1 className="font-display text-2xl sm:text-4xl text-snow leading-tight break-words">
                {wishlist.title}
              </h1>
              {wishlist.description && (
                <p className="mt-2 text-cream/75 text-sm sm:text-base break-words">
                  {wishlist.description}
                </p>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => shareWishlist(wishlist)}
              className="shrink-0 bg-transparent border-gold/40 text-gold-light hover:bg-gold/15 hover:text-snow"
            >
              <Share2 className="mr-1.5 h-3.5 w-3.5" />
              Share
            </Button>
          </div>

          {owner && (
            <div className="mt-5 flex items-center gap-3 min-w-0">
              <Avatar className="h-9 w-9 shrink-0 border border-gold/35">
                {owner.avatar_url && (
                  <AvatarImage
                    src={owner.avatar_url}
                    alt={owner.display_name}
                  />
                )}
                <AvatarFallback className="bg-forest-dark text-gold-light text-xs">
                  {ownerInitials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-sm text-snow font-medium truncate">
                  {owner.display_name}
                </p>
                {owner.username && (
                  <p className="text-xs text-cream/60 truncate">
                    @{owner.username}
                  </p>
                )}
              </div>
              <span className="ml-auto shrink-0 flex items-center gap-1.5 text-sm text-cream/75">
                <Gift className="h-4 w-4 text-gold" />
                {wishlist.item_count}{" "}
                {wishlist.item_count === 1 ? "wish" : "wishes"}
              </span>
            </div>
          )}
        </div>
      </header>

      {/* Items */}
      <div className="mt-6">
        <WishlistItems
          wishlist={wishlist}
          items={items}
          isOwner={Boolean(isOwner)}
        />
      </div>
    </div>
  );
}
