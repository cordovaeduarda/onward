import { Suspense } from "react";
import { Sidebar } from "@/components/Sidebar";
import { ViewportFit } from "@/components/ViewportFit";

/** Every screen except sign-in: the menu on the left, the page on the right. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-[var(--app-height,100dvh)] overflow-hidden">
      <ViewportFit />
      <Suspense fallback={<div className="menu shrink-0 border-r border-line bg-side" />}>
        <Sidebar />
      </Suspense>
      {children}
    </div>
  );
}
