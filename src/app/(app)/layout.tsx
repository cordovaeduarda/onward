import { Suspense } from "react";
import { Sidebar } from "@/components/Sidebar";

/** Every screen except sign-in: the menu on the left, the page on the right. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh overflow-hidden">
      <Suspense fallback={<div className="menu shrink-0 border-r border-line bg-side" />}>
        <Sidebar />
      </Suspense>
      {children}
    </div>
  );
}
