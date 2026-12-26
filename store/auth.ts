"use client";

import { useEffect } from "react";
import { create } from "zustand";
import type { User } from "@supabase/supabase-js";
import type { Profile } from "@/types/";
import { createClient } from "@/lib/supabase/client";

type AuthState = {
  user: User | null;
  profile: Profile | null;
  status: "loading" | "authenticated" | "unauthenticated";
  initialize: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  status: "loading",
  initialize: async () => {
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      set({ user: null, profile: null, status: "unauthenticated" });
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    set({ user, profile: profile ?? null, status: "authenticated" });
  },
}));

export function useAuthSync() {
  const initialize = useAuthStore((s) => s.initialize);

  useEffect(() => {
    const supabase = createClient();
    initialize();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      (async () => {
        await initialize();
      })();
    });

    return () => subscription.unsubscribe();
  }, [initialize]);
}
