import { BottomNav } from "@/components/app/bottom-nav";
import { TopBar } from "@/components/app/top-bar";

export default function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-background text-foreground min-h-[100dvh]">
      <div className="mx-auto flex min-h-[100dvh] max-w-[480px] flex-col pb-20">
        <TopBar />
        <main className="flex-1 px-4 py-4">{children}</main>
        <BottomNav />
      </div>
    </div>
  );
}
