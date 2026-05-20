"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { PRIMARY_NAV, SECONDARY_NAV, isActive } from "./nav-items";

export function Sidebar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Primary"
      className="hidden md:flex md:w-60 md:shrink-0 md:flex-col md:gap-1 md:border-r md:border-border md:bg-card md:p-3"
    >
      <div className="px-2 pt-1 pb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        Daily
      </div>
      {PRIMARY_NAV.map((item) => (
        <NavLink key={item.href} item={item} active={isActive(pathname, item)} />
      ))}
      <div className="px-2 pt-4 pb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        Records
      </div>
      {SECONDARY_NAV.map((item) => (
        <NavLink key={item.href} item={item} active={isActive(pathname, item)} />
      ))}
    </nav>
  );
}

function NavLink({
  item,
  active,
}: {
  item: (typeof PRIMARY_NAV)[number];
  active: boolean;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-primary/10 text-primary"
          : "text-foreground/80 hover:bg-muted hover:text-foreground",
      )}
    >
      <Icon className={cn("size-4", active && "text-primary")} />
      {item.label}
    </Link>
  );
}
