import type { Metadata } from "next";
import { ProblemPath } from "@/components/ProblemPath";

export const metadata: Metadata = { title: "Problems" };

export default function ProblemsPage() {
  return <ProblemPath />;
}
