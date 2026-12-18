import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in · AlgoQuest" };

export default function LoginPage() {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden px-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_45%_at_50%_0%,rgba(109,106,255,0.18),transparent_70%)]" />
      <div
        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:22px_22px]"
        style={{ maskImage: "radial-gradient(60% 50% at 50% 30%, black, transparent)", WebkitMaskImage: "radial-gradient(60% 50% at 50% 30%, black, transparent)" }}
      />
      <LoginForm />
    </main>
  );
}
