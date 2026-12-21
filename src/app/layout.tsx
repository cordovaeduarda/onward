import type { Metadata } from "next";
import "./globals.css";
import { InlineScript } from "@/components/InlineScript";
import { SyncProvider } from "@/components/SyncProvider";
import { PREFS_SCRIPT } from "@/lib/prefs-script";

export const metadata: Metadata = {
  title: { default: "O(n)ward", template: "%s · O(n)ward" },
  description: "Coding interview practice: 67 problems on a guided path, tests in the browser, spaced reviews and interview questions.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The script sets data-theme and data-menu before the first paint.
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <body>
        <InlineScript html={PREFS_SCRIPT} />
        <SyncProvider />
        {children}
      </body>
    </html>
  );
}
