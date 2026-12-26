"use client";

import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signInWithGoogle } from "@/lib/auth";
import { useAuthStore } from "@/store/auth";
import { useAuthSync } from "@/store/auth";
import { useRouter } from "next/navigation";

export default function SignInPage() {
  const router = useRouter();
  useAuthSync();
  const { status } = useAuthStore();

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/wishlist");
    }
  }, [status, router]);

  return (
    <div className="min-h-[95vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm text-center space-y-6">
        <div className="space-y-2">
          <h1 className="font-display text-3xl text-cream">
            join brazzers forever ❤️
          </h1>
          <p className="text-sm text-muted-foreground text-snow/50 mt-5">
            login with Google to create wishlists, share wishes, and open your
            advent calendar.
          </p>
        </div>

        {status === "loading" ? (
          <div className="flex justify-center py-4">
            <Loader2 className="h-6 w-6 animate-spin text-gold" />
          </div>
        ) : (
          <Button
            size="lg"
            className="w-full bg-berry hover:bg-berry-dark text-snow"
            onClick={async () => {
              try {
                await signInWithGoogle("/wishlist");
              } catch {
                // toast via sonner
                const { toast } = await import("sonner");
                toast.error("could not start Google login. please try again.");
              }
            }}
          >
            continue with Google
          </Button>
        )}

        <p className="text-xs text-muted-foreground/80">Free forever.</p>
      </div>
    </div>
  );
}
