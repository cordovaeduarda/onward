import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in · AlgoQuest" };

export default function LoginPage() {
  return (
    <main className="grid min-h-screen place-items-center px-6">
      <LoginForm />
    </main>
  );
}
