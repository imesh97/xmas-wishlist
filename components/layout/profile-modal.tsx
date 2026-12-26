"use client";

import { z } from "zod";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useUIStore } from "@/store/ui";
import { useAuthStore } from "@/store/auth";
import { profileSchema } from "@/lib/validations";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

type ProfileInput = z.input<typeof profileSchema>;
type ProfileOutput = z.output<typeof profileSchema>;

export function ProfileModal() {
  const open = useUIStore((s) => s.profileModalOpen);
  const setOpen = useUIStore((s) => s.setProfileModalOpen);
  const profile = useAuthStore((s) => s.profile);
  const [saving, setSaving] = useState(false);

  const form = useForm<ProfileInput, unknown, ProfileOutput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      display_name: "",
      username: "",
      avatar_url: "",
      bio: "",
    },
  });

  useEffect(() => {
    if (open && profile) {
      form.reset({
        display_name: profile.display_name ?? "",
        username: profile.username ?? "",
        avatar_url: profile.avatar_url ?? "",
        bio: profile.bio ?? "",
      });
    }
  }, [open, profile, form]);

  async function onSubmit(values: ProfileOutput) {
    if (!profile) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({
          display_name: values.display_name,
          username: values.username,
          avatar_url: values.avatar_url,
          bio: values.bio,
        })
        .eq("id", profile.id);

      if (error) {
        if (error.code === "23505" || error.message.includes("duplicate")) {
          form.setError("username", {
            message: "that username is taken — try another",
          });
          return;
        }
        throw error;
      }

      toast.success("changes saved!");
      setOpen(false);
      window.location.reload();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "something went wrong";
      if (!form.formState.errors.username) {
        toast.error(message);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="w-[calc(100vw-2rem)] sm:max-w-md bg-forest-dark text-cream border border-gold/30 max-h-[85vh] overflow-y-auto scrollbar-thin">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-snow">
            Your profile
          </DialogTitle>
          <DialogDescription className="text-cream/70">
            ~ feel like you.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="-space-y-6">
            <Controller
              name="display_name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel
                    htmlFor="profile-display-name"
                    className="text-cream"
                  >
                    Display name
                  </FieldLabel>
                  <Input
                    {...field}
                    id="profile-display-name"
                    placeholder="e.g. naruto"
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
              name="username"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="profile-username" className="text-cream">
                    Username
                  </FieldLabel>
                  <Input
                    {...field}
                    id="profile-username"
                    placeholder="e.g. naruto_"
                    aria-invalid={fieldState.invalid}
                    className="px-2 bg-forest/80 border-gold/25 text-snow placeholder:text-cream/45 focus-visible:border-gold/60 font-mono text-sm"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="avatar_url"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel
                    htmlFor="profile-avatar-url"
                    className="text-cream"
                  >
                    Avatar URL (optional)
                  </FieldLabel>
                  <Input
                    {...field}
                    id="profile-avatar-url"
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
              name="bio"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="profile-bio" className="text-cream">
                    Short bio (optional)
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id="profile-bio"
                    placeholder="a line or two..."
                    rows={3}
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
              <Button
                type="submit"
                disabled={saving}
                className="flex-1 bg-berry hover:bg-berry-dark text-snow"
              >
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                save changes
              </Button>
            </div>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}
