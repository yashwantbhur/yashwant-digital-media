# Yashwant Digital Media — Website

Agency website built with **Astro 7** and **Tailwind CSS 4**, deployed on **Vercel**.

## Run locally

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # production build into dist/
npm run og         # regenerate public/og.png (share preview image)
npm run icons      # regenerate home-screen / Google icons from the logo mark
```

Node 20 or newer.

## Where things live

| What | Where |
|---|---|
| Business details, services, FAQ, work, about content | `src/data/site.ts` |
| Long service page content | `src/data/service-details.json` |
| Blog posts (one Markdown file each) | `src/content/blog/*.md` |
| Colours, fonts, shared styles | `src/styles/global.css` (`@theme` block) |
| Pages | `src/pages/` |
| Logo (placeholder) | `src/components/Logo.astro`, `public/favicon.svg` (then `npm run icons`) |
| Lead form API (Vercel function) | `api/enquiry.js` |
| Headers, redirects from old `.html` URLs | `vercel.json` |
| Domain used for canonical URLs & sitemap | `astro.config.mjs` (`SITE`), `public/robots.txt` |

### Add a blog post

Create `src/content/blog/my-post.md`:

```md
---
title: 'Post title'
metaTitle: 'Optional shorter title for Google, 60 characters or less'
description: 'One or two sentences, under 160 characters.'
date: 2026-12-20
category: 'SEO'
---

Your article in Markdown…
```

## Environment variables (Vercel → Project → Settings)

See `.env.example`. Never commit real keys: this repository is public.

| Variable | Purpose |
|---|---|
| `RESEND_API_KEY` | Sends lead notification emails |
| `NOTIFICATION_EMAIL`, `RESEND_FROM` | Where leads go / sender address |
| `LEAD_WEBHOOK_URL` | Backup copy of every lead, e.g. Google Sheet (`docs/google-sheet-lead-webhook.gs`) |
| `PUBLIC_GA4_ID`, `PUBLIC_META_PIXEL_ID` | Analytics, loaded only after cookie consent. Leave empty to disable |

Visitor counts also come from **Vercel Web Analytics** (cookie-free, no variable needed): Vercel → project → Analytics.

## Deploy

Vercel detects Astro from `vercel.json`. Pushing to the production branch deploys the site; the `api/` folder is deployed as serverless functions.
