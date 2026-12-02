# Yoga with Suddha — International Coaching Website

Built with Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, Prisma ORM, MySQL, and Razorpay Checkout.

---

## 1. Updating Your Content (Programs, Pricing, Testimonials, Contact)

All editable website content lives in one central file:
- `src/data/site-content.ts`

Look for items marked `isPlaceholder: true`:
1. **Programs & Pricing (`PROGRAMS`)**: Replace program names, durations, schedules, features, and prices (in minor units — e.g., `9900` = `$99.00`). Set `isRecommended: true` only on the plan you want highlighted.
2. **Testimonials (`TESTIMONIALS`)**: Replace placeholders with verified client quotes, photos, or video files (`public/videos/...`).
3. **Contact & Socials (`BRAND_CONTACT`)**: Update `email`, `instagramUrl`, and `youtubeUrl`.

---

## 2. Running Locally

```bash
npm install
npx prisma generate
npm run dev
```

Open `http://localhost:3000`.

> Note: Without MySQL and Razorpay credentials configured in `.env`, the booking flow runs in **Preview Checkout Mode** so you can test all 5 booking steps safely.

---

## 3. Setting Up MySQL & Prisma

1. Create a MySQL 8 database (locally, or hosted on PlanetScale / Railway / Aiven / AWS RDS / DigitalOcean Managed MySQL).
2. Update `.env`:
   ```env
   DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/yoga_with_suddha"
   ```
3. Push the schema and seed initial data:
   ```bash
   npx prisma db push
   npm run db:seed
   ```

---

## 4. Configuring Razorpay for International Payments

1. In your **Razorpay Dashboard**, go to **Account & Settings → API Keys** and generate your Key ID and Key Secret.
2. **Enable International Payments**: Go to **Account & Settings → Payment Methods / International Payments** and confirm that **USD, GBP, and AUD** (and **AED** when expanding to Dubai) are activated and eligible on your Razorpay account.
3. Add keys to `.env` (and Vercel Environment Variables):
   ```env
   RAZORPAY_KEY_ID="rzp_live_..."
   RAZORPAY_KEY_SECRET="your_server_secret"
   NEXT_PUBLIC_RAZORPAY_KEY_ID="rzp_live_..."
   ```
   > Never expose `RAZORPAY_KEY_SECRET` with a `NEXT_PUBLIC_` prefix.

---

## 5. Deploying to Vercel & Connecting `yogawithsuddha.com`

1. Push this project to a private GitHub repository.
2. Import the project in **Vercel** (`vercel.com/new`).
3. In Vercel **Project Settings → Environment Variables**, add:
   - `DATABASE_URL`
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID`
   - `NEXT_PUBLIC_SITE_URL="https://yogawithsuddha.com"`
4. Deploy.
5. Go to **Project Settings → Domains**, add `yogawithsuddha.com` and `www.yogawithsuddha.com`, and copy the DNS `A` / `CNAME` records into your domain registrar. Vercel automatically provisions SSL.
