"use client";

import { useMemo, useState } from "react";
import { WishlistCard } from "@/components/wishlist/wishlist-card";
import { WishlistFormDialog } from "@/components/wishlist/wishlist-form";
import { shareWishlist } from "@/lib/share";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Plus, Gift } from "lucide-react";
import type { Wishlist, WishlistWithOwner, SortOption } from "@/types";

type MyWishlist = Wishlist & { item_count: number };

type Props = {
  myWishlists: MyWishlist[];
  communityWishlists: WishlistWithOwner[];
  isSignedIn: boolean;
  openCreateInitially: boolean;
};

export function WishlistsView({
  myWishlists,
  communityWishlists,
  isSignedIn,
  openCreateInitially,
}: Props) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortOption>("Recently created");
  const [createOpen, setCreateOpen] = useState(openCreateInitially);
  const [editing, setEditing] = useState<Wishlist | null>(null);

  const q = query.trim().toLowerCase();

  const filteredCommunity = useMemo(() => {
    const list = communityWishlists.filter((w) => {
      if (!q) return true;
      return (
        w.title.toLowerCase().includes(q) ||
        w.profiles?.display_name?.toLowerCase().includes(q) ||
        w.profiles?.username?.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) =>
      sort === "Recently created"
        ? new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        : new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
    );
  }, [communityWishlists, q, sort]);

  const filteredMine = useMemo(() => {
    if (!q) return myWishlists;
    return myWishlists.filter((w) => w.title.toLowerCase().includes(q));
  }, [myWishlists, q]);

  const mineAsCommunity: WishlistWithOwner[] = filteredMine.map((w) => ({
    ...(w as unknown as WishlistWithOwner),
    item_count: w.item_count,
  }));

  return (
    <div className="relative mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12 space-y-8 text-cream">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-full min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-cream/50" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search wishlists..."
            className="pl-9 bg-forest/80 border-gold/25 text-snow placeholder:text-cream/45 focus-visible:border-gold/60 min-w-full"
          />
        </div>
        <div className="flex items-center gap-3 shrink-0 justify-between">
          <Select value={sort} onValueChange={(v) => setSort(v as SortOption)}>
            <SelectTrigger className="w-[200px] bg-forest/80 border-gold/25 text-cream pl-3">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-forest-dark border-gold/30 text-cream">
              <SelectItem value="Recently created">Recently created</SelectItem>
              <SelectItem value="Recently updated">Recently updated</SelectItem>
            </SelectContent>
          </Select>
          {isSignedIn && (
            <Button
              onClick={() => setCreateOpen(true)}
              className="bg-berry hover:bg-berry-dark text-snow shrink-0"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              New list
            </Button>
          )}
        </div>
      </div>

      {/* My Wishlists */}
      {isSignedIn && (
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-2xl text-snow">my wishlists</h2>
            <span className="h-px flex-1 bg-gold/30" />
          </div>

          {filteredMine.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gold/35 bg-forest/65 p-10 text-center">
              <Gift className="h-8 w-8 text-gold mx-auto mb-3" />
              <p className="font-display text-xl text-snow mb-1">
                {q ? "no lists match your search." : "no wishlists yet."}
              </p>
              <p className="text-sm text-cream/70 mb-5">
                {q
                  ? "try a different search term."
                  : "create your first list and start wishing."}
              </p>
              {!q && (
                <Button
                  onClick={() => setCreateOpen(true)}
                  className="bg-gold/15 hover:bg-gold/25 text-gold-light border border-gold/40"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  create your first wishlist.
                </Button>
              )}
            </div>
          ) : (
            <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {mineAsCommunity.map((w, i) => (
                <WishlistCard
                  key={w.id}
                  wishlist={w}
                  index={i}
                  showOwner={false}
                  isOwner
                  onShare={shareWishlist}
                  onEdit={(wl) => setEditing(wl as Wishlist)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Explore the Community */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-2xl text-snow">
            explore the community
          </h2>
          <span className="h-px mt-1 flex-1 bg-gold/30" />
        </div>

        {filteredCommunity.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gold/35 bg-forest/65 p-10 text-center">
            <p className="font-display text-xl text-snow mb-1">
              {q
                ? "nothing found."
                : "the trap gyals are just getting started."}
            </p>
            <p className="text-sm text-cream/70">
              {q
                ? "no wishlists match your search yet."
                : "be the first to share a wishlist with everyone."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCommunity.map((w, i) => (
              <WishlistCard
                key={w.id}
                wishlist={w}
                index={i}
                showOwner
                onShare={shareWishlist}
              />
            ))}
          </div>
        )}
      </section>

      <WishlistFormDialog
        open={createOpen || editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
          setCreateOpen(open);
        }}
        wishlist={editing}
      />
    </div>
  );
}
