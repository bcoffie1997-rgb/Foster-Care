import { AppHeader } from "@/components/app/app-header";
import { Sidebar } from "@/components/app/sidebar";
import { BottomNav } from "@/components/app/bottom-nav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AppHeader />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 min-w-0">
          <div className="mx-auto w-full max-w-3xl px-4 py-5 md:py-8 md:px-8 pb-24 md:pb-12">
            {children}
          </div>
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
