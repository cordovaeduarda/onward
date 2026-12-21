import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProblem, PROBLEMS } from "@/content";
import { Workspace } from "@/components/workspace/Workspace";

export function generateStaticParams() {
  return PROBLEMS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/problems/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: getProblem(id)?.title ?? "Problem" };
}

export default async function ProblemPage({ params }: PageProps<"/problems/[id]">) {
  const { id } = await params;
  const problem = getProblem(id);
  if (!problem) notFound();
  return (
    <Suspense>
      <Workspace problem={problem} />
    </Suspense>
  );
}
