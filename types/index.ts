export interface Profile {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
  updated_at: string;
}

export interface Wishlist {
  id: string;
  owner_id: string;
  title: string;
  description: string | null;
  slug: string;
  created_at: string;
  updated_at: string;
}

export interface WishlistItem {
  id: string;
  wishlist_id: string;
  name: string;
  product_url: string | null;
  tags: string[];
  note: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type WishlistWithOwner = Wishlist & {
  profiles: Pick<
    Profile,
    "id" | "username" | "display_name" | "avatar_url"
  > | null;
  wishlist_items: WishlistItem[];
};

export type SortOption = "Recently created" | "Recently updated";

export interface CommunityStats {
  participants: number;
  wishlists: number;
  items: number;
}

// ERROR HANDLING

export interface SupabaseLikeError {
  message?: string;
  code?: string;
  details?: string;
  hint?: string;
  name?: string;
}
