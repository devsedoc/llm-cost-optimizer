import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description =
  "Find out what your AI bill should be. Enter what you use today and see which changes would lower it.";

export const metadata: Metadata = {
  title: SITE_NAME,
  description,
  openGraph: { title: SITE_NAME, description, type: "website", siteName: SITE_NAME },
  twitter: { card: "summary", title: SITE_NAME, description },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full font-sans antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="mx-auto w-full max-w-6xl px-5 pt-4 sm:px-8 sm:pt-6">
          <Link href="/" className="inline-flex min-h-11 items-center text-lg font-medium">
            {SITE_NAME}
          </Link>
        </header>
        {children}
      </body>
    </html>
  );
}
