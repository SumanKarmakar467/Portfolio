# LUNAR

Suman Karmakar’s full-stack developer portfolio. LUNAR uses React, Vite, Tailwind CSS, and CSS custom properties for the Lunar Emerald design.

## Run locally

```sh
npm ci
npm run dev
```

`npm run dev` serves the React app and the local versions of the API endpoints. Use `npm run lint` and `npm run build` to check the project. The production build pre-renders the public portfolio into `dist/index.html` and React hydrates the interactive elements. `npm run preview` serves that production bundle.

## Configure integrations

Copy `.env.example` to `.env.local` for development or set the following as private environment variables on Vercel.

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Enables web contact delivery through Resend |
| `CONTACT_FROM_EMAIL` | Resend sender address on a verified domain |
| `CONTACT_TO_EMAIL` | Recipient for contact messages |
| `ANTHROPIC_API_KEY` | Enables online follow-up answers in the assistant |
| `DISCORD_WEBHOOK_URL` | Enables generic visit notifications |
| `UPSTASH_REDIS_REST_URL` | Shared rate-limit storage across Vercel instances |
| `UPSTASH_REDIS_REST_TOKEN` | Private token for the shared rate-limit store |

The contact form can open an email draft without Resend. Featured assistant questions are answered locally from portfolio data. Redis is optional for local development. Without Redis, rate limiting is scoped to each running instance. Configure both Redis settings together for a shared production limit. [Resend send email](https://resend.com/docs/api-reference/emails/send-email) · [Upstash Redis REST API](https://upstash.com/docs/redis/features/restapi)

Visit notifications, when enabled, carry a generic event. The browser sends no location lookup, device fingerprint, or referrer to the notification endpoint. Contact details go to the configured email delivery service when a visitor submits a message. The assistant can send recent conversation messages to Anthropic for online answers. Voice input uses the browser’s speech recognition service only after the visitor starts it.

## Deploy on Vercel

Use the existing Vercel project with the Vite framework preset, `npm run build` as the build command, and `dist` as the output directory. Set the private variables for the integrations you enable. The functions under `api/` use the existing Edge runtime. The current canonical URL and sitemap use `https://suman-karmakar.vercel.app/`. [Vercel Edge Runtime](https://vercel.com/docs/functions/runtimes/edge)

## Source map

- `src/index.css` and `src/Showcase.css` define the Lunar Emerald tokens, layout, and shared motion.
- `src/sections/Hero.jsx`, `src/components/MoonSurface.jsx`, and `src/components/moonScene.js` render the lunar scene and fallback.
- `src/constants/` contains the portfolio’s projects, experience, education, credentials, and technologies.
- `src/components/EngineeringPanel.jsx`, `src/hooks/useEngineeringActivity.js`, and `src/sections/activityData.js` support the activity dashboard.
- `src/components/AssistantLauncher.jsx` loads the assistant on demand. `api/` and `server/http.js` hold the integration endpoints and request safeguards.
- `public/fonts/` contains Geist and IBM Plex Mono with their open font licenses. The lunar texture source is credited in the footer. [NASA CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/)
- `scripts/prerender.js` generates the production HTML from the same React components used by the browser.
