import { Faq } from "@/components/faq";
import { WorkloadForm } from "@/components/workload-form";
import { MODELS } from "@/lib/pricing/models";
import { PROVIDERS } from "@/lib/pricing/providers";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pt-8 pb-12 sm:px-8 sm:pt-10 sm:pb-16">
      <h1 className="max-w-2xl text-4xl leading-tight font-medium tracking-tight text-balance sm:text-5xl">
        Find out what your AI bill should be
      </h1>
      <p className="mt-4 mb-12 max-w-xl text-lg text-pretty text-muted sm:mb-16">
        Enter what you use today and see which changes would lower it, using list prices for{" "}
        {MODELS.length} models from {PROVIDERS.length} providers. Free, no signup.
      </p>
      {/* The box needs an AI key, and a database to keep the spending cap. Without them, only the form shows. */}
      <WorkloadForm canDescribe={Boolean(process.env.GEMINI_API_KEY && process.env.DATABASE_URL)} />
      <Faq />
    </main>
  );
}
