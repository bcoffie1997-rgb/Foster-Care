"use client";

import Link from "next/link";
import { ChevronDown, Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useStore } from "@/lib/mock/provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ageFromDob, initials } from "@/lib/format";
import { Button } from "@/components/ui/button";

export function ChildSwitcher() {
  const { activeChild, activeChildren, setActiveChildId } = useStore();

  if (activeChildren.length === 0) {
    return (
      <Button asChild variant="outline" size="sm">
        <Link href="/children/new" className="gap-1.5">
          <Plus className="size-4" />
          Add a child
        </Link>
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center gap-2 rounded-lg border border-border bg-card px-2 py-1.5 text-left hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        aria-label="Switch child"
      >
        <Avatar className="size-7">
          <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
            {activeChild ? initials(activeChild.first_name, activeChild.last_initial) : "?"}
          </AvatarFallback>
        </Avatar>
        <span className="flex flex-col leading-tight min-w-0">
          <span className="text-sm font-medium truncate max-w-[8rem] sm:max-w-[14rem]">
            {activeChild?.first_name ?? "—"}
            {activeChild?.last_initial ? ` ${activeChild.last_initial}.` : ""}
          </span>
          <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
            Active
          </span>
        </span>
        <ChevronDown className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[16rem]">
        <DropdownMenuLabel>Switch child</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {activeChildren.map((c) => {
          const age = ageFromDob(c.dob);
          return (
            <DropdownMenuItem
              key={c.id}
              onClick={() => setActiveChildId(c.id)}
              className="gap-2"
            >
              <Avatar className="size-7">
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
                  {initials(c.first_name, c.last_initial)}
                </AvatarFallback>
              </Avatar>
              <span className="flex flex-col leading-tight">
                <span className="text-sm font-medium">
                  {c.first_name}
                  {c.last_initial ? ` ${c.last_initial}.` : ""}
                </span>
                <span className="text-xs text-muted-foreground">
                  {age !== null ? `${age} years old` : "—"} · {c.state}
                </span>
              </span>
            </DropdownMenuItem>
          );
        })}
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/children/new" />} className="gap-2">
          <Plus className="size-4" />
          Add a child
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/children" />}>
          Manage children
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
