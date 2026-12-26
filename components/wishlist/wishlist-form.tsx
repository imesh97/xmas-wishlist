"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { wishlistSchema } from "@/lib/validations";
import { describeError, slugify } from "@/lib/utils";
import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";
import type { Wishlist } from "@/types";

type WishlistInput = z.input<typeof wishlistSchema>;
type WishlistOutput = z.output<typeof wishlistSchema>;

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  wishlist?: Wishlist | null; // present = edit mode
  onSaved?: () => void;
};

export function WishlistFormDialog({
  open,
  onOpenChange,
  wishlist,
  onSaved,
}: Props) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const isEdit = Boolean(wishlist);

  const form = useForm<WishlistInput, unknown, WishlistOutput>({
    resolver: zodResolver(wishlistSchema),
    defaultValues: { title: "", description: "", slug: "" },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        title: wishlist?.title ?? "",
        description: wishlist?.description ?? "",
        slug: wishlist?.slug ?? "",
      });
    }
  }, [open, wishlist, form]);

  const titleValue = form.watch("title");

  useEffect(() => {
    if (!isEdit) {
      const current = form.getValues("slug");
      const auto = slugify(titleValue ?? "");
      if (!current || current === form.formState.defaultValues?.slug) {
        form.setValue("slug", auto);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [titleValue, isEdit]);

  async function onSubmit(values: WishlistOutput) {
    setSaving(true);
    let step = "init";

    try {
      step = "createClient";
      const supabase = await createClient();

      step = "slugCheck";
      let slug = values.slug;
      const { data: existing, error: existingError } = await supabase
        .from("wishlists")
        .select("id, slug")
        .eq("slug", slug)
        .maybeSingle();
      if (existingError) throw existingError;

      if (existing && existing.id !== wishlist?.id) {
        step = "slugCandidateLoop";
        let candidate = "";
        for (let i = 2; i <= 25; i++) {
          candidate = `${values.slug}-${i}`;
          const { data: taken, error: takenError } = await supabase
            .from("wishlists")
            .select("id")
            .eq("slug", candidate)
            .maybeSingle();
          if (takenError) throw takenError;
          if (!taken) {
            slug = candidate;
            break;
          }
        }
        if (slug === values.slug) {
          form.setError("slug", {
            message: "that link is taken — try a different one",
          });
          return;
        }
      }

      if (isEdit && wishlist) {
        step = "update";
        const { error } = await supabase
          .from("wishlists")
          .update({
            title: values.title,
            description: values.description,
            slug,
          })
          .eq("id", wishlist.id);
        if (error) throw error;
        toast.success("changes saved!");
        onOpenChange(false);
        onSaved?.();
        router.refresh();
      } else {
        step = "getUser";
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!user) {
          toast.error("please sign in first.");
          return;
        }

        step = "insert";
        const { error } = await supabase.from("wishlists").insert({
          owner_id: user.id,
          title: values.title,
          description: values.description,
          slug,
        });
        if (error) throw error;
        toast.success("wishlist created!");
        onOpenChange(false);
        onSaved?.();
        router.refresh();
      }
    } catch (err) {
      const info = describeError(err);
      console.error("[WishlistFormDialog.onSubmit]", { step, ...info, values });

      if (info.code === "23505") {
        form.setError("slug", { message: "that link is taken — try another" });
        return;
      }

      const suffix = info.code ? ` (${info.code})` : "";
      toast.error(`${info.message || "something went wrong"}${suffix}`, {
        description: info.details ?? info.hint ?? `failed during ${step}`,
      });
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!wishlist) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("wishlists")
        .delete()
        .eq("id", wishlist.id);
      if (error) throw error;
      toast.success("wishlist deleted.");
      setDeleteOpen(false);
      onOpenChange(false);
      onSaved?.();
      router.push("/wishlist");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "could not delete");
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
              {isEdit ? "edit wishlist" : "new wishlist"}
            </DialogTitle>
            <DialogDescription className="text-cream/70">
              {isEdit
                ? "update the details of your wishlist."
                : "what would you love for Christmas?"}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup className="-space-y-6">
              <Controller
                name="title"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="wishlist-title" className="text-cream">
                      Title
                    </FieldLabel>
                    <Input
                      {...field}
                      id="wishlist-title"
                      placeholder="e.g. my christmas wishlist"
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
                name="description"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel
                      htmlFor="wishlist-description"
                      className="text-cream"
                    >
                      Description (optional)
                    </FieldLabel>
                    <Textarea
                      {...field}
                      id="wishlist-description"
                      placeholder="a few words about this list..."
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

              <Controller
                name="slug"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="wishlist-slug" className="text-cream">
                      Share link
                    </FieldLabel>
                    <div className="flex items-center rounded-md border border-gold/25 bg-forest/80 focus-within:border-gold/60 focus-within:ring-2 focus-within:ring-gold/25">
                      <span className="pl-3 pr-1 text-xs text-cream/55 whitespace-nowrap">
                        /wishlist/
                      </span>
                      <Input
                        {...field}
                        id="wishlist-slug"
                        className="border-0 bg-transparent text-snow placeholder:text-cream/45 focus-visible:ring-0 focus-visible:ring-offset-0 font-mono text-sm"
                        placeholder="my-christmas-wishlist"
                        value={field.value ?? ""}
                        aria-invalid={fieldState.invalid}
                      />
                    </div>
                    <FieldDescription className="text-cream/60">
                      this becomes your shareable link.
                    </FieldDescription>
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
                  {isEdit ? "save changes" : "create wishlist"}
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
              delete this wishlist?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-cream/70">
              &quot;{wishlist?.title}&quot; and all of its items will be
              permanently removed. this cannot be undone.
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
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              delete forever
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
