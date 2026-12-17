# Activating Gemini (M6): exact steps

State today: the Gemini provider is **written and tested with a faked network, and OFF**. It has never called Google (no key existed). Default and tests use `MockProvider`.

Code: `lib/ai-gen/gemini.ts` (request, parse), `lib/ai-gen/providerFactory.ts` (switches, hourly cap), `lib/ai-gen/rateLimit.ts` + `app/api/ai-gen/combine/route.ts` (per-visitor limit, default 20 per minute, `AI_GEN_RATE_PER_MIN`). Gemini returns metadata only (name, family, colour, class); the server draws the 2D art and builds the 2.5D model, as for the mock.

## Steps (owner)
1. **Supabase**: create a NEW project (D1). In the SQL editor run, in order, `supabase/migrations/20261216000001_ai_items.sql` then `20261217000001_ai_item_class.sql`. [Chưa kiểm tra] on real Supabase; only PGlite was used.
2. **Connection string**: Supabase → Project Settings → Database → connection string (use the pooled one for Vercel). It is `AI_GEN_DATABASE_URL`. Never the service-role key in the frontend.
3. **Google key**: create an API key in Google AI Studio. Set a **spend cap / budget alert** in Google Cloud billing: this is the real ceiling; the in-app limits are per server instance only.
4. **Choose the model** on <https://ai.google.dev/gemini-api/docs/pricing> and put its id in `AI_GEN_GEMINI_MODEL`. No default: price differs a lot. Prices read from that page during the sprint (page copy, retrieval date unknown) [đợi xác minh trước khi tin]: `gemini-2.5-flash-lite` $0.10 in / $0.40 out per 1M tokens, `gemini-3.1-flash-lite` $0.25 / $1.50, `gemini-2.5-flash` $0.30 / $2.50, all with a free tier.
5. **Vercel → Environment Variables** (Production, or Preview first):
   | Variable | Value |
   |---|---|
   | `AI_GEN_ENABLED` | `true` |
   | `NEXT_PUBLIC_AI_GEN_ENABLED` | `true` (turns on the browser side) |
   | `AI_GEN_PROVIDER` | `gemini` |
   | `AI_GEN_GEMINI_ENABLED` | `true` (second, separate switch) |
   | `AI_GEN_GEMINI_API_KEY` | the key (server only) |
   | `AI_GEN_GEMINI_MODEL` | the model id from step 4 |
   | `AI_GEN_DATABASE_URL` | step 2 |
   | optional `AI_GEN_GEMINI_MAX_CALLS_PER_HOUR` | default 200 per instance |
   | optional `AI_GEN_GEMINI_JSON_MODE` | `schema` after you confirm it works with your model |
   Then redeploy (`NEXT_PUBLIC_*` is fixed at build time).
6. **Test on a Preview deploy first**: combine two things that have no recipe. Expect a new item; the second player asking the same pair must get the same item without a new Google call (check Supabase `ai_gen.jobs`).
7. **Roll back**: set `AI_GEN_GEMINI_ENABLED=false` (or `AI_GEN_ENABLED=false`) and redeploy. The game keeps working on static items; stored AI items stay.

Missing or wrong variables do not break the game: the route answers 503 and logs a Vietnamese message with the fix (`ConfigError`).

## Cost estimate [Ước tính]
One call is about 400 input and 100 output tokens (prompt carries the 40 family names). At $0.25 / $1.50 per 1M that is about $0.00025 per new item, so $10 would cover roughly 40.000 items; at $0.10 / $0.40 about 125.000. Thinking tokens or retries can raise this. The owner's figure of about 10.000 items per $10 is a safe, higher-cost assumption. Only NEW pairs cost money; repeats are served from the database.

## Not verified
The request shape follows Google's public docs; the first real call may need a field adjusted (the docs list `generationConfig.responseFormat` for structured output; the default mode avoids it by asking for JSON in the prompt). Any bad answer is rejected by the strict validator and stores nothing.
