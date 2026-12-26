"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { wishlistItemSchema } from "@/lib/validations";
import { toast } from "sonner";
import { Loader2, Trash2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { WishlistItem } from "@/types";

type WishlistItemInput = z.input<typeof wishlistItemSchema>;
type WishlistItemOutput = z.output<typeof wishlistItemSchema>;

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  wishlistId: string;
  item?: WishlistItem | null; // present = edit mode
  onSaved?: () => void;
};

export function WishlistItemFormDialog({
  open,
  onOpenChange,
  wishlistId,
  item,
  onSaved,
}: Props) {
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const isEdit = Boolean(item);

  const form = useForm<WishlistItemInput, unknown, WishlistItemOutput>({
    resolver: zodResolver(wishlistItemSchema),
    defaultValues: {
      name: "",
      product_url: "",
      tags: "",
      personal_note: "",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        name: item?.name ?? "",
        product_url: item?.product_url ?? "",
        tags: item?.tags?.join(", ") ?? "",
        personal_note: item?.note ?? "",
      });
    }
  }, [open, item, form]);

  const tagsValue = form.watch("tags");
  const parsedTags = (tagsValue ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  async function onSubmit(values: WishlistItemOutput) {
    setSaving(true);
    try {
      const supabase = createClient();
      const noteValue = values.personal_note?.trim() || null;

      if (isEdit && item) {
        const { error } = await supabase
          .from("wishlist_items")
          .update({
            name: values.name,
            product_url: values.product_url,
            tags: values.tags,
            note: noteValue,
          })
          .eq("id", item.id);
        if (error) throw error;
        toast.success("Changes saved!");
      } else {
        const { data: maxRow } = await supabase
          .from("wishlist_items")
          .select("sort_order")
          .eq("wishlist_id", wishlistId)
          .order("sort_order", { ascending: false })
          .limit(1)
          .maybeSingle();

        const { error } = await supabase.from("wishlist_items").insert({
          wishlist_id: wishlistId,
          name: values.name,
          product_url: values.product_url,
          tags: values.tags,
          note: noteValue,
          sort_order: (maxRow?.sort_order ?? 0) + 1,
        });
        if (error) throw error;
        toast.success("Item added!");
      }

      onOpenChange(false);
      onSaved?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!item) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("wishlist_items")
        .delete()
        .eq("id", item.id);
      if (error) throw error;
      toast.success("Item deleted.");
      setDeleteOpen(false);
      onOpenChange(false);
      onSaved?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[calc(100vw-2rem)] sm:max-w-md bg-forest-dark text-cream border border-gold/30 max-h-[85vh] overflow-y-auto scrollbar-thin">
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-snow">
              {isEdit ? "Edit item" : "Add a wish"}
            </DialogTitle>
            <DialogDescription className="text-cream/70">
              {isEdit
                ? "update this item on your wishlist."
                : "what would you love to find under the tree?"}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup className="-space-y-6">
              <Controller
                name="name"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel
                      htmlFor="wishlist-item-name"
                      className="text-cream"
                    >
                      Item name
                    </FieldLabel>
                    <Input
                      {...field}
                      id="wishlist-item-name"
                      placeholder="e.g. socks and lingerie"
                      autoFocus
                      aria-invalid={fieldState.invalid}
                      className="px-2 bg-forest/80 border-gold/25 text-snow placeholder:text-cream/45 focus-visible:border-gold/60"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="product_url"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel
                      htmlFor="wishlist-item-url"
                      className="text-cream"
                    >
                      Product link (optional)
                    </FieldLabel>
                    <Input
                      {...field}
                      id="wishlist-item-url"
                      type="url"
                      placeholder="https://..."
                      value={field.value ?? ""}
                      aria-invalid={fieldState.invalid}
                      className="px-2 bg-forest/80 border-gold/25 text-snow placeholder:text-cream/45 focus-visible:border-gold/60"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="tags"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel
                      htmlFor="wishlist-item-tags"
                      className="text-cream"
                    >
                      Tags (optional)
                    </FieldLabel>
                    <Input
                      {...field}
                      id="wishlist-item-tags"
                      placeholder="gaming, technology, fashion"
                      value={field.value ?? ""}
                      aria-invalid={fieldState.invalid}
                      className="px-2 bg-forest/80 border-gold/25 text-snow placeholder:text-cream/45 focus-visible:border-gold/60"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <AnimatePresence>
                {parsedTags.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="flex flex-wrap gap-1.5 overflow-hidden"
                  >
                    {parsedTags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full bg-gold/15 border border-gold/35 px-2.5 py-0.5 text-xs text-gold-light"
                      >
                        {tag}
                        <button
                          type="button"
                          aria-label={`Remove tag ${tag}`}
                          className="text-gold-light/70 hover:text-snow"
                          onClick={() => {
                            const next = parsedTags.filter((t) => t !== tag);
                            form.setValue("tags", next.join(", "));
                          }}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              <Controller
                name="personal_note"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel
                      htmlFor="wishlist-item-note"
                      className="text-cream"
                    >
                      Personal note (optional)
                    </FieldLabel>
                    <Textarea
                      {...field}
                      id="wishlist-item-note"
                      placeholder="size, colour, hints..."
                      rows={2}
                      value={field.value ?? ""}
                      aria-invalid={fieldState.invalid}
                      className="px-2 bg-forest/80 border-gold/25 text-snow placeholder:text-cream/45 focus-visible:border-gold/60"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <div className="flex gap-2 pt-2">
                {isEdit && (
                  <Button
                    type="button"
                    variant="outline"
                    className="bg-transparent text-berry border-berry/50 hover:bg-berry/20 hover:text-snow"
                    onClick={() => setDeleteOpen(true)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-berry hover:bg-berry-dark text-snow"
                >
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isEdit ? "Save changes" : "Add item"}
                </Button>
              </div>
            </FieldGroup>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="w-[calc(100vw-2rem)] bg-forest-dark text-cream border border-gold/30">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-snow">
              delete this item?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-cream/70">
              &quot;{item?.name}&quot; will be removed from your wishlist. This
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-transparent border-cream/25 text-cream hover:bg-cream/10 hover:text-snow">
              keep it
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={onDelete}
              className="bg-berry hover:bg-berry-dark text-snow"
            >
              delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
