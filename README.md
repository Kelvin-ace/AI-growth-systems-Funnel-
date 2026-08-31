# Spa AI Growth Systems

A conversion-focused Next.js landing page for Kelvin Ace’s AI growth systems for med spas and medical-aesthetic practices.

## Stack

- Next.js App Router, React, TypeScript
- Tailwind CSS plus a custom responsive design system
- Server-rendered marketing sections with small client components for the mobile menu and audit form
- A validated, same-origin audit API that delivers business-only requests through Resend

## Development

Run `npm install`, then `npm run dev`. Production checks are `npm run lint` and `npm run build`.

The Vercel project is linked to a Marketplace Resend resource. Verify `kelvinace.online` in Resend, then run `vercel env pull .env.local --yes`. Set `AUDIT_RECIPIENT_EMAIL` to the monitored inbox. Never commit `.env.local` or API keys.

The audit form collects business contact and workflow details only. Never submit patient information, treatment details or protected health information.

## Content and assets

Main section copy is in `src/app/page.tsx`. The site uses process evidence and specific deliverables instead of unverified testimonials or performance claims.

The landing page uses the supplied Kelvin Ace portrait, brand assets, favicon, and spa AI-growth hero image. No fake client logos, awards, testimonials, or outcomes are included.

## Compliance and launch

Privacy and terms pages describe the current browser → Vercel → Resend → Kelvin Ace data flow. They still require qualified legal review for the markets served. Before launch, verify domain DNS, the recipient inbox, retention practices, consent language and any healthcare privacy requirements for future client implementations.

For Vercel, install the CLI with `npm i -g vercel`, then use `vercel env pull`, `vercel deploy`, and `vercel logs`.
