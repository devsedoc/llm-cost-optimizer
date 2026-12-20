import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ReportView } from "@/components/report-view";
import { buildReport } from "@/lib/engine";
import { dollars, wholeDollars } from "@/lib/format";
import { findReport } from "@/lib/reports";
import { SITE_NAME } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/r/[id]">): Promise<Metadata> {
  const lines = await findReport((await params).id);
  if (!lines) return { title: `Report not found | ${SITE_NAME}` };

  const { currentMonthly, optimisedMonthly, annualSavings, verdict } = buildReport(lines);
  const title =
    verdict === "already-efficient"
      ? "This AI bill is already well priced"
      : `This AI bill could drop by ${wholeDollars(annualSavings)} a year`;
  const description = `From ${dollars(currentMonthly)} to ${dollars(optimisedMonthly)} a month. See which changes get there.`;
  return {
    title,
    description,
    // Only people with the link should find it, not search engines.
    robots: { index: false },
    openGraph: { title, description, type: "article", siteName: SITE_NAME },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function SharedReportPage({ params }: PageProps<"/r/[id]">) {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pt-8 pb-12 sm:px-8 sm:pt-10 sm:pb-16">
      <Link href="/" className="link mb-8 inline-flex min-h-11 items-center">
        Check your own AI bill
      </Link>
      <Suspense fallback={<p className="text-muted">Loading the report…</p>}>
        {params.then(({ id }) => (
          <SharedReport id={id} />
        ))}
      </Suspense>
    </main>
  );
}

async function SharedReport({ id }: { id: string }) {
  const lines = await findReport(id);
  if (!lines) notFound();
  return <ReportView lines={lines} shared />;
}
