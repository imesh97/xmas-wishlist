"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export async function signInWithGoogle(redirectTo = "/wishlist") {
  const supabase = createClient();
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectTo)}`,
    },
  });
  if (error) {
    throw error;
  }
}

export async function signOut() {
  const supabase = createClient();
  await supabase.auth.signOut();
}

export function useAuthActions() {
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  return { handleSignOut };
}
