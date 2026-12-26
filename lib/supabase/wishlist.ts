import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import type { Wishlist, WishlistWithOwner } from "@/types";

export async function getMyWishlists(ownerId: string): Promise<Wishlist[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("wishlists")
    .select("*, wishlist_items(count)")
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false });

  return (data ?? []).map((w) => {
    const { wishlist_items, ...wishlist } = w as typeof w & {
      wishlist_items: { count: number }[];
    };
    return {
      ...wishlist,
      item_count: wishlist_items?.[0]?.count ?? 0,
    };
  });
}

export async function getCommunityWishlists(): Promise<WishlistWithOwner[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("wishlists")
    .select(
      `*,
      profiles(id, username, display_name, avatar_url),
      wishlist_items(id, name, product_url, tags, sort_order, created_at, updated_at, wishlist_id)
    `,
    )
    .order("created_at", { ascending: false });

  return (data ?? []).map((w) => ({
    ...(w as WishlistWithOwner),
    item_count:
      (w as { wishlist_items: unknown[] }).wishlist_items?.length ?? 0,
  }));
}

export async function getWishlistBySlug(
  slug: string,
): Promise<WishlistWithOwner | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("wishlists")
    .select(
      `*,
      profiles(id, username, display_name, avatar_url),
      wishlist_items(*)
    `,
    )
    .eq("slug", slug)
    .maybeSingle();

  if (!data) return null;
  return data as WishlistWithOwner;
}

export async function isSlugTaken(slug: string): Promise<boolean> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("wishlists")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  return Boolean(data);
}

export async function generateUniqueSlug(title: string): Promise<string> {
  const base = slugify(title);
  let candidate = base;
  let attempt = 0;
  while (await isSlugTaken(candidate)) {
    attempt += 1;
    candidate = `${base}-${attempt}`;
    if (attempt > 20) {
      candidate = `${base}-${Date.now().toString(36)}`;
      break;
    }
  }
  return candidate;
}

export async function getCommunityStats() {
  const supabase = await createClient();

  const [participants, wishlists, items] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("wishlists").select("id", { count: "exact", head: true }),
    supabase
      .from("wishlist_items")
      .select("id", { count: "exact", head: true }),
  ]);

  return {
    participants: participants.count ?? 0,
    wishlists: wishlists.count ?? 0,
    items: items.count ?? 0,
  };
}
