# Pricing sources

Every price the cost engine uses, in USD per 1 million tokens. `npm run docs` generates this file from `src/lib/pricing`, and a test fails if the two drift apart.

## OpenAI

- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.3 Astra, prompt caching: write $10 / read $0.4 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.3 Astra (batch): input $4 / output $20 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.3 Astra (batch), prompt caching: write $5 / read $0.2 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.3 Astra (over 272,000 input tokens): input $16 / output $60 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.3 Astra (over 272,000 input tokens), prompt caching: write $20 / read $0.8 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.3 Astra (batch, over 272,000 input tokens): input $8 / output $30 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.3 Astra (batch, over 272,000 input tokens), prompt caching: write $10 / read $0.4 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.2 Sol, prompt caching: write $2.5 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.2 Sol (batch): input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.2 Sol (batch), prompt caching: write $1.25 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.2 Sol (over 272,000 input tokens): input $4 / output $15 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.2 Sol (over 272,000 input tokens), prompt caching: write $5 / read $0.2 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.2 Sol (batch, over 272,000 input tokens): input $2 / output $7.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.2 Sol (batch, over 272,000 input tokens), prompt caching: write $2.5 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.1 Terra: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.1 Terra, prompt caching: write $1.25 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.1 Terra (batch): input $0.5 / output $2.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.1 Terra (batch), prompt caching: write $0.625 / read $0.025 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.1 Terra (over 272,000 input tokens): input $2 / output $7.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.1 Terra (over 272,000 input tokens), prompt caching: write $2.5 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.1 Terra (batch, over 272,000 input tokens): input $1 / output $3.75 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6.1 Terra (batch, over 272,000 input tokens), prompt caching: write $1.25 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6 Luna: input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6 Luna, prompt caching: write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6 Luna (batch): input $0.05 / output $0.25 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6 Luna (batch), prompt caching: write $0.0625 / read $0.005 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6 Luna (over 272,000 input tokens): input $0.2 / output $0.75 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6 Luna (over 272,000 input tokens), prompt caching: write $0.25 / read $0.02 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6 Luna (batch, over 272,000 input tokens): input $0.1 / output $0.375 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-6 Luna (batch, over 272,000 input tokens), prompt caching: write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-4.1: input $2 / output $8 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-4.1, prompt caching: write $2 / read $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-4.1 (batch): input $1 / output $4 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-4o: input $2.5 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-4o, prompt caching: write $2.5 / read $1.25 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-4o (batch): input $1.25 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-4o mini: input $0.15 / output $0.6 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-4o mini, prompt caching: write $0.15 / read $0.075 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
- GPT-4o mini (batch): input $0.075 / output $0.3 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22

Notes:

- Caching needs a repeated prefix of at least 1,024 tokens. The engine assumes it stays cached for 30 minutes.
- Cache write is the 30-minute write rate, the cheaper of the two published.
- Requests above 272,000 input tokens pay the long-context rate on every token.
- No cached batch rate is listed for GPT-4o, GPT-4o mini or GPT-4.1, so the engine applies none.
- OpenAI now marks GPT-4o, GPT-4o mini and GPT-4.1 as deprecated. You can still enter them as your current model, and the engine never recommends them.
- Also checked: https://developers.openai.com/api/docs/guides/prompt-caching

## Anthropic

- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Fable 5.2, prompt caching: write $10 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Fable 5.2 (batch): input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Fable 5.2 (batch), prompt caching: write $5 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Opus 5.5: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Opus 5.5, prompt caching: write $5 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Opus 5.5 (batch): input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Opus 5.5 (batch), prompt caching: write $2.5 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Sonnet 5.5, prompt caching: write $2.5 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Sonnet 5.5 (batch): input $1 / output $5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Sonnet 5.5 (batch), prompt caching: write $1.25 / read $0.05 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Haiku 5.5: input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Haiku 5.5, prompt caching: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Haiku 5.5 (batch): input $0.05 / output $0.25 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Haiku 5.5 (batch), prompt caching: write $0.0625 / read $0.005 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Haiku 5.5 (over 100,000 input tokens): input $0.5 / output $2.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Haiku 5.5 (over 100,000 input tokens), prompt caching: write $0.625 / read $0.05 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Haiku 5.5 (batch, over 100,000 input tokens): input $0.25 / output $1.25 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Haiku 5.5 (batch, over 100,000 input tokens), prompt caching: write $0.3125 / read $0.025 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Sonnet 4.6: input $3 / output $15 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Sonnet 4.6, prompt caching: write $3.75 / read $0.3 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Sonnet 4.6 (batch): input $1.5 / output $7.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Sonnet 4.6 (batch), prompt caching: write $1.875 / read $0.15 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Haiku 4.5: input $1 / output $5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Haiku 4.5, prompt caching: write $1.25 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Haiku 4.5 (batch): input $0.5 / output $2.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Haiku 4.5 (batch), prompt caching: write $0.625 / read $0.05 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22

Notes:

- Caching needs a repeated prefix of at least 1,024 tokens. The engine assumes it stays cached for 5 minutes.
- Cache write is the 5-minute write rate.
- Batch is 50% off and stacks with caching, so batch cache prices are half the standard ones.
- Claude Haiku 5.5 costs more for prompts over 100,000 tokens.
- The newest models can cache prefixes from 512 tokens. The engine uses 1,024, and 4,096 for Haiku 4.5.
- Claude Opus 5.6 and Sonnet 5.6 are listed at the same prices as Opus 5.5 and Sonnet 5.5. The engine keeps the 5.5 models because they have benchmark scores, so the savings are the same.
- Also checked: https://platform.claude.com/docs/en/build-with-claude/batch-processing
- Also checked: https://platform.claude.com/docs/en/build-with-claude/prompt-caching

## Google Gemini

- Gemini Carbon: input $4 / output $20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini Carbon, prompt caching: write $4 / read $0.2 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini Carbon (batch): input $2 / output $10 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini Carbon (batch), prompt caching: write $2 / read $0.1 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini Neon: input $3 / output $15 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini Neon, prompt caching: write $3 / read $0.15 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini Neon (batch): input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini Neon (batch), prompt caching: write $1.5 / read $0.075 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini Helium: input $1.5 / output $7.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini Helium, prompt caching: write $1.5 / read $0.075 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini Helium (batch): input $0.75 / output $3.75 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini Helium (batch), prompt caching: write $0.75 / read $0.0375 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini 3.5 Flash-Lite: input $0.3 / output $2.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini 3.5 Flash-Lite, prompt caching: write $0.3 / read $0.03 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini 3.5 Flash-Lite (batch): input $0.15 / output $1.25 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini 3.5 Flash-Lite (batch), prompt caching: write $0.15 / read $0.015 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini 2.5 Flash-Lite: input $0.1 / output $0.4 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini 2.5 Flash-Lite, prompt caching: write $0.1 / read $0.01 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini 2.5 Flash-Lite (batch): input $0.05 / output $0.2 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini 2.5 Flash-Lite (batch), prompt caching: write $0.05 / read $0.01 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22

Notes:

- Caching needs a repeated prefix of at least 4,096 tokens. The engine assumes it stays cached for 5 minutes.
- From 2027-01-12, cache writes on Gemini 4 models will cost 1.25x the input price. Until then they cost the normal input price.
- Gemini 2.5 Flash-Lite cached reads cost the same in batch as in standard.
- Hourly cache storage fees on the Flash-Lite models are not modelled.
- Gemini 3.6 and 3.8 Flash are left out because their prices double on 2027-01-01.
- Gemini Hydrogen is listed at the same prices as Gemini Helium and is not in the engine yet.
- Also checked: https://aistudio.google.com/docs/caching

## Mistral

- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Mistral Large 4, prompt caching: write $0.7 / read $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Mistral Large 4 (batch): input $0.35 / output $1.05 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Mistral Large 4 (batch), prompt caching: write $0.35 / read $0.035 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Mistral 5 Flash: input $0.21 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Mistral 5 Flash, prompt caching: write $0.21 / read $0.025 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Mistral 5 Flash (batch): input $0.105 / output $0.3 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Mistral 5 Flash (batch), prompt caching: write $0.105 / read $0.0125 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Mistral 5 Nano: input $0.105 / output $0.3 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Mistral 5 Nano, prompt caching: write $0.105 / read $0.0125 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Mistral 5 Nano (batch): input $0.0525 / output $0.15 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Mistral 5 Nano (batch), prompt caching: write $0.0525 / read $0.00625 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22

Notes:

- Caching needs a repeated prefix of at least 64 tokens. The engine assumes it stays cached for 5 minutes.
- These are global endpoint prices. Regional inference costs 10% more.
- No cache lifetime is published. The engine assumes five minutes.
- Also checked: https://docs.mistral.ai/inference/batch-processing
- Also checked: https://docs.mistral.ai/inference/conversations/advanced/prompt-caching

## DeepSeek

- DeepSeek V4 Pro: input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-22
- DeepSeek V4 Pro, prompt caching: write $1.32 / read $0.044 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-22
- DeepSeek V4 Pro (off-peak): input $0.66 / output $1.98 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-22
- DeepSeek V4 Pro (off-peak), prompt caching: write $0.66 / read $0.022 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-22
- DeepSeek V4.1 Flash: input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-22
- DeepSeek V4.1 Flash, prompt caching: write $0.3 / read $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-22
- DeepSeek V4.1 Flash (off-peak): input $0.15 / output $0.6 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-22
- DeepSeek V4.1 Flash (off-peak), prompt caching: write $0.15 / read $0.003 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-22

Notes:

- Caching needs a repeated prefix of at least 1,024 tokens. The engine assumes it stays cached for 60 minutes.
- DeepSeek lists two chat models, so there is no mid-tier entry.
- The main price is the peak rate. Off-peak is half of it.
- No batch discount is published.
- No minimum prefix or exact cache lifetime is published, only 'a few hours to a few days'. The engine assumes 1,024 tokens and one hour.
- Also checked: https://api-docs.deepseek.com/guides/kv_cache

## Groq (open-weight models)

- GPT-OSS 120B: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-22
- GPT-OSS 120B, prompt caching: write $0.33 / read $0.165 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-22
- GPT-OSS 120B (batch): input $0.165 / output $0.355 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-22
- GPT-OSS 20B: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-22
- GPT-OSS 20B, prompt caching: write $0.17 / read $0.085 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-22
- GPT-OSS 20B (batch): input $0.085 / output $0.18 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-22

Notes:

- Caching needs a repeated prefix of at least 1,024 tokens. The engine assumes it stays cached for 120 minutes.
- Cached input is 50% off, and batch is 50% off.
- The two do not stack: batch tokens are billed at the batch rate even on a cache hit.
- Only two general-purpose production models have public prices, so there is no mid-tier entry. Qwen3.8-27B is a preview model and Llama is contact-sales.
- Also checked: https://console.groq.com/docs/prompt-caching
- Also checked: https://console.groq.com/docs/batch
