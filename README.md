# Gentu Laundry

A Next.js starter website for Gentu Laundry, designed with a black-and-white identity.

## Run locally
1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Replace `NEXT_PUBLIC_WHATSAPP_NUMBER` with your WhatsApp number in international format, digits only (for Nigeria, start with 234; do not include `+`).
5. Run `npm run dev` and open http://localhost:3000.

## Deploy to Vercel
1. Create a GitHub repository and upload this project.
2. In Vercel, choose Add New → Project and import the repository.
3. Add `NEXT_PUBLIC_WHATSAPP_NUMBER` in Project Settings → Environment Variables.
4. Deploy.

## Before accepting real orders
- Replace the sample item prices with your approved price list.
- Add the real business phone number and WhatsApp number.
- Connect a database and admin authentication for permanent order storage and order tracking.
- Add a privacy notice and confirm your pickup/delivery coverage.

## Gentu's Dry Cleaners business details
- Business phone: +234 812 875 0911
- Service area: Amuloko, Ifedapo, Ibadan and environs
- Currency: Nigerian Naira (NGN)
- Starter prices remain sample estimates pending confirmation.
- Supplied brand flyer is included at `public/gentus-brand-flyer.jpeg`.

Set `NEXT_PUBLIC_WHATSAPP_NUMBER` to the confirmed WhatsApp number in international format (digits only).

## Admin dashboard (prototype)
Open `/admin` to view orders created from the website in the same browser. You can filter orders, change their status, contact customers, and delete records. This first admin version uses browser localStorage; it is not a secure multi-user production backend. For live use, connect Supabase (or another database) and add server-side admin authentication.

## Supabase setup
1. Copy `.env.example` to `.env.local` and enter your Supabase project URL and publishable key.
2. Run all SQL in `supabase/schema.sql` in Supabase Dashboard → SQL Editor.
3. In Supabase Authentication settings, turn off public sign-ups. Create the owner account manually under Authentication → Users → Add user.
4. Set `NEXT_PUBLIC_WHATSAPP_NUMBER` to the business WhatsApp number in international digits-only format.
5. Run `npm install` then `npm run dev`.
6. Open `/admin` and sign in using the admin user created in Supabase.

The publishable key is intended for browser use. Never expose a secret/service-role key. RLS allows public order inserts; authenticated users can read/update/delete. Keep admin user creation restricted to the business owner.
