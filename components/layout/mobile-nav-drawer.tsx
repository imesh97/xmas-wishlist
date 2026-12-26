"use client";

import Link from "next/link";
import { redirect } from "next/navigation";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { MusicToggle } from "@/components/layout/music-toggle";
import { useUIStore } from "@/store/ui";
import { useAuthStore } from "@/store/auth";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  User as UserIcon,
  LogOut,
  Settings,
  Snowflake,
  Gift,
} from "lucide-react";
import { signOut } from "@/lib/auth";

export function MobileNavDrawer() {
  const pathname = usePathname();
  const open = useUIStore((s) => s.drawerOpen);
  const setOpen = useUIStore((s) => s.setDrawerOpen);
  const setProfileModalOpen = useUIStore((s) => s.setProfileModalOpen);
  const profile = useAuthStore((s) => s.profile);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname, setOpen]);

  const displayName: string = profile?.display_name ?? user?.email ?? "Guest";
  const initials = displayName
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part: string) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerContent className="bg-forest-dark border-gold/25 text-cream">
        <DrawerHeader className="text-left border-b border-gold/15 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold/15 border border-gold/40">
              <Gift className="h-5 w-5 text-gold" />
            </span>
            <DrawerTitle className="font-display text-lg text-snow">
              SUGADADDYXXX
            </DrawerTitle>
          </div>
        </DrawerHeader>

        <div className="px-4 py-4 flex flex-col gap-1">
          {siteConfig.nav.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center justify-between px-4 py-3.5 rounded-xl text-base transition-colors",
                  active
                    ? "bg-gold/15 text-gold font-medium"
                    : "text-cream/80 hover:bg-snow/5 hover:text-snow",
                )}
              >
                {item.title}
                {active && <Snowflake className="h-4 w-4 text-gold" />}
              </Link>
            );
          })}
        </div>

        <div className="mt-auto border-t border-gold/15 px-4 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-cream/60">christmas music</span>
            <MusicToggle />
          </div>

          {user ? (
            <>
              <div className="flex items-center gap-3 py-2">
                <Avatar className="h-10 w-10 border border-gold/40">
                  {profile?.avatar_url ? (
                    <AvatarImage src={profile.avatar_url} alt={displayName} />
                  ) : null}
                  <AvatarFallback className="bg-gold/20 text-gold text-sm">
                    {initials || <UserIcon className="h-4 w-4" />}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-snow truncate">
                    {profile?.display_name ?? displayName}
                  </p>
                  <p className="text-xs text-cream/55 truncate">
                    {profile?.username ? `@${profile.username}` : user.email}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                className="w-full border-gold/40 text-gold hover:bg-gold/10 hover:text-gold"
                onClick={() => {
                  setOpen(false);
                  setProfileModalOpen(true);
                }}
              >
                <Settings className="mr-2 h-4 w-4" />
                Edit profile
              </Button>
              <Button
                variant="ghost"
                className="w-full text-cream/70 hover:text-berry-light hover:bg-berry/10"
                onClick={async () => {
                  setOpen(false);
                  await signOut().then(() => redirect("/"));
                }}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </Button>
            </>
          ) : (
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className={cn(
                buttonVariants(),
                "w-full bg-berry hover:bg-berry-dark text-snow font-medium",
              )}
            >
              Join the fuckfest
            </Link>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
