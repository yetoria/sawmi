"use client";

import {
  BookOpen,
  CalendarDots,
  GearSix,
  Mosque,
  ChartBar,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const items = [
  { href: "/app/journal", label: "Jeûne", Icon: BookOpen },
  { href: "/app/prayer-times", label: "Horaires", Icon: Mosque },
  { href: "/app/calendar", label: "Calendrier", Icon: CalendarDots },
  { href: "/app/stats", label: "Stats", Icon: ChartBar },
  { href: "/app/settings", label: "Réglages", Icon: GearSix },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] md:left-1/2 md:max-w-[480px] md:-translate-x-1/2"
    >
      <ul className="mx-auto grid h-16 max-w-[480px] grid-cols-5">
        {items.map(({ href, label, Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href} className="flex">
              <Link
                href={href}
                className={cn(
                  "flex flex-1 flex-col items-center justify-center gap-1 text-[0.65rem] font-medium transition-transform active:scale-[0.98]",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
                aria-current={active ? "page" : undefined}
              >
                <Icon
                  className="size-6"
                  weight={active ? "fill" : "regular"}
                  aria-hidden
                />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
