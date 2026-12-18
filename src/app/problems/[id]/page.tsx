import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProblem, PROBLEMS } from "@/content";
import { Workspace } from "@/components/workspace/Workspace";

export function generateStaticParams() {
  return PROBLEMS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: `${getProblem(id)?.title ?? "Problem"} · AlgoQuest` };
}

export default async function ProblemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const problem = getProblem(id);
  if (!problem) notFound();
  return <Workspace problem={problem} />;
}
