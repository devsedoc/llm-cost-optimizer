import Link from "next/link";

export default function ReportNotFound() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pt-8 pb-12 sm:px-8 sm:pt-10 sm:pb-16">
      <h1 className="text-4xl font-medium tracking-tight">We can&apos;t find that report</h1>
      <p className="mt-4 text-lg text-muted">
        Check that you copied the whole link, or{" "}
        <Link href="/" className="link">
          check your own AI bill
        </Link>
        .
      </p>
    </main>
  );
}
