import Link from "next/link";
import { Settings } from "lucide-react";
import { Wordmark } from "./wordmark";
import { ChildSwitcher } from "./child-switcher";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur">
      <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <Wordmark />
        </div>
        <div className="flex items-center gap-2">
          <ChildSwitcher />
          <Link
            href="/settings"
            aria-label="Settings"
            className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Settings className="size-5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
