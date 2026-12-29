# Hirely — Find work that works for you

An Indian job marketplace demo built with Next.js, React, TypeScript, and Tailwind CSS.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No third-party keys are needed for the demo.

## Try the demo

- Browse and filter sample jobs by role, skill, company, city, job type, category, and salary.
- Open job details, save jobs, and apply.
- Switch to the employer view to add job listings and update application statuses.
- Switch to the admin view to explore sample marketplace analytics and moderation controls.
- Your saved jobs, applications, profile name, and listings are stored in your browser on this device.

The three portals are interactive demos, not authenticated production accounts. Sample dashboard metrics and moderation examples are illustrative.

## Production integrations still required

Before handling real candidate or employer data, connect a managed PostgreSQL/Supabase database, add server-side authentication and role/ownership checks, and configure the required providers:

- Supabase Auth and Storage for verified accounts, resumes, and company documents.
- Razorpay for subscription checkout and verified payment webhooks.
- Email/SMS/WhatsApp providers for OTPs, alerts, and notifications.
- Durable messaging, interview scheduling, moderation, audit logging, rate limiting, and operational monitoring.

Never put service-role, payment, or messaging credentials in client-side environment variables.

## Scripts

```bash
npm run dev
npm run lint
npx tsc --noEmit
npm run build
```
