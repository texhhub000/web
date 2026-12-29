# Hirely — Indian job marketplace demo

> **The app is not the GitHub repository page.** Open the live Hirely website here:
>
> ### [Open Hirely — Find work that works for you](https://texhhub000.github.io/web/)

An animated, responsive job marketplace concept for job seekers, employers, and admins across India.

## Run the app locally

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). No third-party keys are needed.

## What's in the demo

- Browse and filter sample jobs by role, skill, company, city, job type, category, and salary.
- Open job details, save jobs, and apply.
- Switch to the employer view to publish listings, review applicants, and schedule interviews.
- Explore interactive 7/30/90-day hiring and marketplace charts in the employer and admin views.
- Switch to the admin view to approve reviews and download a CSV report.
- Read the interactive career guides and customize a demo candidate profile.
- Saved jobs, applications, profile name, and listings persist in your browser on this device.

These are interactive demos, not authenticated production accounts. Sample dashboard metrics are illustrative.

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
