"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { MusicToggle } from "@/components/layout/music-toggle";
import { useUIStore } from "@/store/ui";
import { useAuthStore } from "@/store/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User as UserIcon, LogOut, Menu, Gift } from "lucide-react";
import { signOut } from "@/lib/auth";
import { motion } from "framer-motion";

export function Navbar() {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const profile = useAuthStore((s) => s.profile);
  const initializeProfile = useAuthStore((s) => s.initialize);
  const setDrawerOpen = useUIStore((s) => s.setDrawerOpen);
  const setProfileModalOpen = useUIStore((s) => s.setProfileModalOpen);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setUser(data.user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      void initializeProfile();
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [initializeProfile]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const displayName = profile?.display_name ?? user?.email ?? "";
  const initials = displayName
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300 bg-forest/95 backdrop-blur-md border-none",
        scrolled && "shadow-card",
      )}
    >
      {/* subtle gold top hairline */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-3">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gold/15 border border-gold/40">
              <Gift className="h-5 w-5 text-gold" />
            </span>
            <span className="font-display text-lg sm:text-xl text-snow tracking-tight">
              SUGADADDYXXX
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {siteConfig.nav.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative px-4 py-2 text-md rounded-full transition-colors",
                    active
                      ? "text-gold"
                      : "text-cream/75 hover:text-snow hover:bg-snow/5",
                  )}
                >
                  {item.title}
                  {active && (
                    <motion.span
                      layoutId="nav-indicator"
                      className="absolute inset-x-4 -bottom-[13px] h-0.5 bg-gold rounded-full"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2 sm:gap-3">
            <MusicToggle />

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      className="flex items-center gap-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-gold"
                      aria-label="Account menu"
                    >
                      <Avatar className="h-8 w-8 border border-gold/40">
                        {profile?.avatar_url ? (
                          <AvatarImage
                            src={profile.avatar_url}
                            alt={displayName}
                          />
                        ) : null}
                        <AvatarFallback className="bg-gold/20 text-gold text-xs">
                          {initials || <UserIcon className="h-4 w-4" />}
                        </AvatarFallback>
                      </Avatar>
                      <span className="hidden lg:block text-sm text-cream/85 max-w-32 truncate">
                        {profile?.display_name ?? displayName}
                      </span>
                    </button>
                  }
                />
                <DropdownMenuContent
                  align="end"
                  className="w-56 bg-forest-dark text-cream border border-gold/25"
                >
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="text-cream/70 font-normal">
                      <div className="flex flex-col space-y-0.5">
                        <span className="text-sm font-medium text-snow truncate">
                          {profile?.display_name ?? user.email}
                        </span>
                        {profile?.username && (
                          <span className="text-xs text-cream/55 truncate">
                            @{profile.username}
                          </span>
                        )}
                      </div>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator className="bg-gold/15" />
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      onClick={() => setProfileModalOpen(true)}
                      className="text-cream focus:bg-forest/80 focus:text-snow lowercase text-sm"
                    >
                      edit profile
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={async () => {
                        await signOut();
                        window.location.href = "/";
                      }}
                      className="text-berry focus:text-berry lowercase text-sm"
                    >
                      <LogOut className="h-4 w-4" />
                      sign out
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "hidden md:inline-flex bg-berry hover:bg-berry-dark text-snow font-medium text-sm",
                )}
              >
                login
              </Link>
            )}

            {/* Mobile menu trigger */}
            <button
              type="button"
              className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full text-cream/80 hover:text-snow hover:bg-snow/10"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
