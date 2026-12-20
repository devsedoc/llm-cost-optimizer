import type { Metadata } from "next";
import { SavedReport } from "@/components/saved-report";
import { canSendEmail } from "@/lib/email";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: `Your savings | ${SITE_NAME}` };

export default function ReportPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pt-8 pb-12 sm:px-8 sm:pt-10 sm:pb-16">
      {/* Each part is hidden when the service it needs isn't set up. */}
      <SavedReport
        canShare={Boolean(process.env.DATABASE_URL)}
        canEmail={Boolean(process.env.DATABASE_URL) && canSendEmail()}
      />
    </main>
  );
}
