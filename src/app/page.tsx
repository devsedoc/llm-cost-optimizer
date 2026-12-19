import { WorkloadForm } from "@/components/workload-form";
import { MODELS } from "@/lib/pricing/models";
import { PRICES_CHECKED_ON, PROVIDERS } from "@/lib/pricing/providers";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 pt-12 sm:pt-16">
      <h1 className="max-w-xl text-3xl font-semibold text-balance sm:text-4xl">
        See what your AI features cost each month
      </h1>
      <p className="mt-4 mb-12 max-w-xl text-lg text-muted">
        Add each way you use an AI model. Prices cover {MODELS.length} models from{" "}
        {PROVIDERS.length} providers, checked on {PRICES_CHECKED_ON}.
      </p>
      <WorkloadForm />
    </main>
  );
}
