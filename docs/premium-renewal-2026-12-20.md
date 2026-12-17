# Premium renewal branch — notes for colleague (20 Dec 2026)

Branch: `premium-renewal-2026-12-20` (from `main` @ e0e2ad9). **Do not deploy
without Suddha's approval and a full backup (files + MySQL dump) first.**

This branch implements the colleague deployment package
(`colleague-deployment-package-2026-12-20.zip`, patch verified identical to
the local working tree) plus:

- Originals-only media: AI-flagged photos removed from `public/`
  (meet/cream-window set, side-angle, lunge, forward-fold, meditation-clean);
  Renuka testimonial + meet-reel files gitignored so they can never be
  committed accidentally. Homepage shows 2 student testimonial videos.
- Testimonials as local MP4s with posters/controls/Instagram attribution;
  Google reviews trust element (4.9, 75+).
- Certificates straightened/individually cropped; featured order updated;
  weak participation certificates unpublished in code defaults.
- Trial defaults: all 7 days, 12:30–17:00 IST, 60 min, 15 min buffer.
- Hydration crash fix on `/wellness-coaching` (React #418).
- Name spelling "Suddha Agarwaal" throughout; UK flagship £499 intentional.
- Premium cinematic polish: existing Lenis/GSAP/Framer Motion system kept;
  added balanced headline typography, gold focus-visible rings, smooth
  scrolling, and pointer-fine card lift/media micro-interactions in
  `globals.css` (all neutralised under `prefers-reduced-motion`).

## Still required in admin/DB (code alone will not change live values)

1. Trial availability: set every weekday enabled, 12:30–17:00 IST, 60 min,
   15 min buffer (DB `AvailabilityRule` rows override code defaults).
2. Meet Suddha images: update/clear DB values so old AI photos do not return.
3. Credentials: point DB imageUrl rows at the new straight/original files,
   add Yog Namaste Academy 100-hour, unpublish Fan Club + Hypnosis League.
4. Verify Razorpay live mode + international currencies USD/GBP/AUD/AED;
   one small test payment + refund only with Suddha's explicit approval.
5. Confirm Hostinger deploy method (README Vercel notes appear outdated),
   env vars, and that ~35 MB of new testimonial videos are fine on disk.
6. Post-deploy: check homepage/Meet/Testimonials/Wellness Coaching on
   mobile + desktop, trial booking end-to-end, WhatsApp fallback.
