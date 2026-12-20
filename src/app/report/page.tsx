import type { Metadata } from "next";
import { SavedReport } from "@/components/saved-report";

export const metadata: Metadata = { title: "Your savings | LLM Cost Optimizer" };

export default function ReportPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <SavedReport />
    </main>
  );
}
