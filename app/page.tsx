import { Hero } from "@/components/hub/hero";
import { Countdown } from "@/components/hub/countdown";
import { HowItWorks } from "@/components/hub/how-it-works";
import { CommunityStats } from "@/components/hub/community-stats";
import { SectionHeading } from "@/components/hub/section-heading";

import { cacheLife } from "next/cache";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

export async function getCommunityStats() {
  "use cache";
  cacheLife("minutes");

  const supabase = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );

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

export default async function HubPage() {
  const stats = await getCommunityStats();

  return (
    <div>
      <Hero />

      {/* Countdown strip */}
      <section className="bg-forest-dark border-t border-forest-dark pt-14 pb-4 sm:pb-8 sm:pt-16">
        <div className="mx-auto max-w-4xl px-4 text-center space-y-6">
          <SectionHeading
            eyebrow="Counting down"
            title="the most wonderful time of the year..."
          />
          <Countdown />
        </div>
      </section>

      <HowItWorks />
      <CommunityStats stats={stats} />
    </div>
  );
}
