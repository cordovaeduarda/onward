import type { Metadata } from "next";
import { LoginDemo } from "./LoginDemo";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh">
      <div className="grid flex-1 place-items-center px-6 py-10 lg:w-[44%] lg:flex-none">
        <LoginForm />
      </div>
      <div className="hidden flex-1 place-items-center border-l border-line bg-side px-10 py-8 lg:grid">
        <LoginDemo />
      </div>
    </main>
  );
}
