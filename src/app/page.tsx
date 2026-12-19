import { MODELS } from "@/lib/pricing/models";
import { PRICES_CHECKED_ON, PROVIDERS } from "@/lib/pricing/providers";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-semibold">LLM Cost Optimizer</h1>
      <p className="mt-4 text-lg">
        Find out what your AI workload costs and how to pay less for it. The
        calculator is being built.
      </p>
      <p className="mt-4">
        It will compare {MODELS.length} models from {PROVIDERS.length}{" "}
        providers. Prices were last checked on {PRICES_CHECKED_ON}.
      </p>
    </main>
  );
}
