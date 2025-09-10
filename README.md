
# Paisa_Bnao.com (frontend) — A/B test build

## Features added
- Manual numeric inputs + sliders for principal, rate, tenure.
- A/B test button: Variant A = "Calculate Now", Variant B = "Estimate Now" (applies to both EMI and FD).
- Variant is assigned once per session and persisted using sessionStorage.
- Optional PostHog integration: set VITE_POSTHOG_KEY to your PostHog project key before running.

## Run locally
1. npm install
2. With PostHog enabled:
   - Linux/macOS: `VITE_POSTHOG_KEY=ph_test_... npm run dev`
   - Windows PowerShell: `$env:VITE_POSTHOG_KEY='ph_test_...'; npm run dev`
3. Or without PostHog: `npm run dev`

## Deploy to Vercel
- Push to GitHub
- Import into Vercel (select Vite)
- Add Environment Variable `VITE_POSTHOG_KEY` in Vercel Dashboard (if using PostHog)
