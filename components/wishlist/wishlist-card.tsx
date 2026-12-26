"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Gift, Share2, Pencil } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { WishlistWithOwner } from "@/types";

type CardWishlist = WishlistWithOwner & { item_count?: number };

type Props = {
  wishlist: CardWishlist;
  index?: number;
  showOwner?: boolean;
  isOwner?: boolean;
  onShare?: (wishlist: CardWishlist) => void;
  onEdit?: (wishlist: CardWishlist) => void;
};

export function WishlistCard({
  wishlist,
  index = 0,
  showOwner = true,
  isOwner = false,
  onShare,
  onEdit,
}: Props) {
  const reduceMotion = useReducedMotion();
  const itemCount = wishlist.item_count ?? wishlist.wishlist_items?.length ?? 0;
  const owner = wishlist.profiles;

  const initials =
    owner?.display_name
      ?.split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("") ?? "?";

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: Math.min(index * 0.06, 0.4), duration: 0.4 }}
    >
      <div className="group h-full rounded-2xl bg-forest/70 border border-gold/20 hover:border-gold/45 shadow-card hover:shadow-card-hover transition-all hover:-translate-y-0.5 overflow-hidden">
        <Link href={`/wishlist/${wishlist.slug}`} className="block p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/10 text-gold group-hover:bg-gold-dark/75 group-hover:text-snow transition-colors">
              <Gift className="h-5 w-5" />
            </span>
            <Badge
              variant="secondary"
              className="bg-gold/15 text-gold-light border border-gold/30 px-2 py-0.5 mt-1"
            >
              {itemCount} {itemCount === 1 ? "wish" : "wishes"}
            </Badge>
          </div>

          <h3 className="font-display text-xl text-snow mt-4 line-clamp-2 group-hover:text-gold-light transition-colors">
            {wishlist.title}
          </h3>

          {wishlist.description && (
            <p className="mt-1.5 text-sm text-cream/70 line-clamp-2">
              {wishlist.description}
            </p>
          )}

          {showOwner && owner && (
            <div className="mt-4 flex items-center gap-2 min-w-0">
              <Avatar className="h-6 w-6 shrink-0 border border-gold/25">
                {owner.avatar_url && (
                  <AvatarImage
                    src={owner.avatar_url}
                    alt={owner.display_name}
                  />
                )}
                <AvatarFallback className="text-[10px] bg-forest-dark text-gold-light">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-cream/70 truncate">
                {owner.display_name}
              </span>
            </div>
          )}

          <p className="mt-4 text-[11px] text-cream/50">
            Created {formatDate(wishlist.created_at)} · Updated{" "}
            {formatDate(wishlist.updated_at)}
          </p>
        </Link>

        {(isOwner || onShare) && (
          <div className="flex gap-2 px-5 sm:px-6 pb-5 sm:pb-6 pt-1">
            {onShare && (
              <Button
                variant="outline"
                size="sm"
                className="flex-1 bg-transparent border-gold/35 text-gold-light hover:bg-gold/15 hover:text-snow"
                onClick={() => onShare(wishlist)}
              >
                <Share2 className="mr-1.5 h-3.5 w-3.5" />
                Share
              </Button>
            )}
            {isOwner && onEdit && (
              <Button
                variant="outline"
                size="sm"
                className="flex-1 bg-transparent border-cream/20 text-cream hover:bg-cream/10 hover:text-snow"
                onClick={() => onEdit(wishlist)}
              >
                <Pencil className="mr-1.5 h-3.5 w-3.5" />
                Edit
              </Button>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
