"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { parseDraft } from "@/lib/workload";
import { ReportView } from "./report-view";
import { ShareLink } from "./share-link";
import { useDrafts } from "./use-drafts";

const noUpdates = () => () => {};

/** The report for the workload saved in this browser. */
export function SavedReport({ canShare }: { canShare: boolean }) {
  const [drafts] = useDrafts();
  // The server can't see saved work, so it must not claim there is none.
  const inBrowser = useSyncExternalStore(noUpdates, () => true, () => false);
  if (!inBrowser) return null;

  const lines = drafts.flatMap((draft) => parseDraft(draft).line ?? []);
  const skipped = drafts.length - lines.length;

  if (lines.length === 0) {
    return (
      <>
        <h1 className="text-4xl font-medium tracking-tight">Nothing to report yet</h1>
        <p className="mt-4 text-lg text-muted">
          Fill in at least one use of AI, then come back.{" "}
          <Link href="/" className="link">
            Go to the form
          </Link>
        </p>
      </>
    );
  }
  return (
    <>
      <Link href="/" className="link mb-8 inline-flex min-h-11 items-center">
        Change your workload
      </Link>
      {skipped > 0 && (
        <p className="mb-8">
          {skipped === 1 ? "1 use is" : `${skipped} uses are`} missing some numbers, so{" "}
          {skipped === 1 ? "it isn't" : "they aren't"} counted here.
        </p>
      )}
      <ReportView lines={lines}>
        {canShare && <ShareLink key={JSON.stringify(lines)} lines={lines} />}
      </ReportView>
    </>
  );
}
