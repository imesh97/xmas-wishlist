import { z } from "zod";

const urlField = z
  .string()
  .trim()
  .url({ message: "please enter a valid link (including https://)" })
  .or(z.literal(""))
  .optional()
  .transform((v) => (v ? v : null));

const tagsField = z
  .string()
  .optional()
  .transform((v) =>
    v
      ? v
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [],
  );

export const profileSchema = z.object({
  display_name: z
    .string()
    .trim()
    .min(1, "display name is required")
    .max(60, "keep it under 60 characters"),
  username: z
    .string()
    .trim()
    .min(3, "username must be at least 3 characters")
    .max(30, "keep it under 30 characters")
    .regex(/^[a-z0-9-]+$/, "use lowercase letters, numbers and dashes only"),
  avatar_url: urlField,
  bio: z
    .string()
    .trim()
    .max(280, "keep your bio under 280 characters")
    .optional()
    .transform((v) => (v ? v : null)),
});
export type ProfileFormValues = z.input<typeof profileSchema>;

export const wishlistSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "give your wishlist a title")
    .max(80, "keep it under 80 characters"),
  description: z
    .string()
    .trim()
    .max(280, "keep it under 280 characters")
    .optional()
    .transform((v) => (v ? v : null)),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "slug must be at least 3 characters")
    .max(60, "keep it under 60 characters")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "use lowercase letters, numbers and single dashes",
    ),
});
export type WishlistFormValues = z.input<typeof wishlistSchema>;

export const wishlistItemSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "what is the gift?")
    .max(120, "keep it under 120 characters"),
  product_url: urlField,
  tags: tagsField,
  personal_note: z
    .string()
    .trim()
    .max(500, "keep the note under 500 characters")
    .optional()
    .transform((v) => (v ? v : null)),
});
export type WishlistItemFormValues = z.input<typeof wishlistItemSchema>;
