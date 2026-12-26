import { SupabaseLikeError } from "@/types";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** Current date/time parts in Eastern Time (the app's timezone). */
export function getEasternNow(): { date: Date; month: number; day: number } {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    month: "numeric",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hour12: false,
  }).formatToParts(now);

  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);

  const month = get("month");
  const day = get("day");
  const year = get("year");
  const hour = get("hour") % 24;
  const minute = get("minute");
  const second = get("second");

  // Construct a local Date that represents the current Eastern wall-clock time
  return {
    date: new Date(year, month - 1, day, hour, minute, second),
    month,
    day,
  };
}

export function describeError(err: unknown) {
  if (err instanceof Error) {
    const extra = err as Error & SupabaseLikeError;
    return {
      name: err.name,
      message: err.message,
      code: extra.code,
      details: extra.details,
      hint: extra.hint,
    };
  }
  if (err && typeof err === "object") {
    const e = err as SupabaseLikeError;
    return {
      name: e.name ?? "SupabaseError",
      message: e.message ?? JSON.stringify(e),
      code: e.code,
      details: e.details,
      hint: e.hint,
    };
  }
  return { name: "UnknownError", message: String(err) };
}
