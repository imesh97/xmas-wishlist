"use client";

import { toast } from "sonner";
import type { Wishlist, WishlistWithOwner } from "@/types";

export async function shareWishlist(
  wishlist: Pick<Wishlist, "slug" | "title">,
) {
  const url = `${window.location.origin}/wishlist/${wishlist.slug}`;
  const shareData = {
    title: `${wishlist.title} — the christmas list`,
    text: `check out my christmas wishlist: ${wishlist.title}`,
    url,
  };

  const nav = typeof navigator !== "undefined" ? navigator : null;

  try {
    if (nav && typeof nav.share === "function") {
      await nav.share(shareData);
      return;
    }

    if (nav?.clipboard) {
      await nav.clipboard.writeText(url);
      toast.success("link copied!");
      return;
    }

    toast.error(
      "could not share the link. please copy it from the address bar.",
    );
  } catch (err) {
    // AbortError = user dismissed the native share sheet; not an error
    if (err instanceof Error && err.name === "AbortError") return;

    try {
      await nav?.clipboard.writeText(url);
      toast.success("link copied!");
    } catch {
      toast.error(
        "could not share the link. please copy it from the address bar.",
      );
    }
  }
}

export function wishlistHref(wishlist: WishlistWithOwner | Wishlist) {
  return `/wishlist/${wishlist.slug}`;
}
