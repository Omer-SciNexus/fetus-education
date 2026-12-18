# Hosted setup (free tiers)

Recheck the provider free-tier pages before provisioning (plan §5.1). **Don't add a payment
method or enable paid add-ons.**

## 1. Supabase (pilot project)

1. Create a Free project in the owner's account. Choose the region deliberately; it must appear
   in the privacy notice.
2. Link and push the schema:
   ```bash
   npx supabase login
   npx supabase link --project-ref <ref>
   npx supabase db push            # applies supabase/migrations
   ```
   Don't run `seed.sql` against the pilot. Seed content through Admin, or run only the content
   part of it after review. Its development pilot admissions must **not** be loaded.
3. **Auth → Providers:** enable **Google** (section 2) and **Email** (section 2a). Keep
   **Confirm email** on.
4. **Auth → URL configuration:**
   - Site URL: `https://<project>.vercel.app`
   - Redirect URLs (exact): `https://<project>.vercel.app/auth/callback`
5. Deploy the deletion function and set its allowed origins:
   ```bash
   npx supabase functions deploy delete-account
   npx supabase secrets set ALLOWED_ORIGINS=https://<project>.vercel.app
   ```
6. Check that **Storage → recordings** is private, with a 2,000,000-byte limit and only audio types.

## 2. Google OAuth

1. In Google Cloud Console, create an OAuth client (Web application).
2. Authorized JavaScript origin: `https://<project>.vercel.app`.
3. Authorized redirect URI: `https://<ref>.supabase.co/auth/v1/callback`.
4. Scopes: `openid`, `email`, `profile` only.
5. Consent screen: complete branding and audience. With basic scopes, publishing to production
   normally doesn't need verification. In "Testing" mode you must list every test user.
6. Paste the client ID and secret into Supabase → Auth → Google.
7. **Validate early (LB-04):** sign in on the hosted address before building further. The
   consent screen will name `<ref>.supabase.co` unless a custom domain is bought. That's a paid
   add-on, so accept this for the pilot.

## 2a. Email sign-in codes

People can also sign in with their email address: the app emails a 6-digit code to type in,
with no password. Supabase's built-in email sender only reaches your own team's addresses and
a couple of emails an hour, so a sender of your own is required. A Gmail account works and is
free (about 500 emails a day).

1. **Gmail app password:** in the Google account that will send the codes, turn on
   **2-Step Verification**, then create an **App password** (Google Account → Security →
   App passwords). Keep it private: it goes only into Supabase.
2. **Supabase → Authentication → Emails → SMTP Settings:** enable custom SMTP.
   - Sender email: that Gmail address. Sender name: `Little Bloom`.
   - Host `smtp.gmail.com`, port `465`, username: the Gmail address, password: the app password.
3. **Authentication → Emails → Templates:** for both **Magic Link** and **Confirm signup**:
   - Subject: `Your Little Bloom sign-in code`
   - Body: the whole of `supabase/templates/sign-in-code.html`. It must contain
     `{{ .Token }}`, or the email arrives without a code.
4. **Authentication → Sign In / Providers → Email:** enabled, **Confirm email** on,
   **Email OTP expiration** `600` seconds, **Email OTP length** `6`.
5. Templates use the logo and header image from `public/email/`, so deploy the site before
   pasting them, or the email shows broken images. Gmail is named in the privacy notice; if
   you switch email service, update `PrivacyPage` in `src/features/public/StaticPages.tsx`.
6. Test it: on the live site, sign in with an address that isn't yours yet (a second Gmail),
   and check the code email arrives, including in the spam folder.

## 3. Vercel

1. Import the repository as a Vercel project. `vercel.json` sets the build (`npm run build`,
   output `dist`), the single-page routing and the security headers, so leave the build
   settings at their defaults. Production branch: `master`.
2. **Settings → Environment Variables** (public values only, for Production):
   - `VITE_SUPABASE_URL=https://<ref>.supabase.co`
   - `VITE_SUPABASE_ANON_KEY=<publishable/anon key>` (an `sb_publishable_…` key works)
   - `VITE_ENABLE_DEV_LOGIN=false`
   - `VITE_SUPPORT_EMAIL=<owner-controlled mailbox>`
   - `VITE_POLICY_VERSION=<version of the published privacy notice>`

   These are compiled into the site, so **redeploy** after adding or changing one
   (Deployments → latest → Redeploy). Until then sign-in shows "App not configured".
3. The site's address is `https://<project>.vercel.app` (Settings → Domains). Use that exact
   address in sections 1 and 2.
4. Test direct visits to `/memories`, `/auth/callback` and `/join#token=…`; each must load the
   app, not a 404. `vercel.json` rewrites every path that isn't a file to `index.html`.
5. `connect-src` in `vercel.json` allows any `https://*.supabase.co`. To lock it to one
   project, replace the wildcard with your exact Supabase URL.
6. Keep preview deployments away from pilot data: leave Vercel's deployment protection on for
   previews (plan §15).
7. The Hobby plan is free but for personal, non-commercial use. Check that the pilot fits
   Vercel's terms, and don't upgrade (plan §9).

## 4. First operator

After the operator signs in once with Google, run this in the Supabase SQL editor:

```sql
insert into public.admin_roles (user_id, role)
select id, 'operator' from auth.users where email = '<operator email>';
```

Grant the other roles from **Admin → Access** afterwards.

**Who can join.** Sign-up is open: anyone with a Google account can start a family until
50 families are active. At that point new people see "Little Bloom is full for now". Each
family may store up to 20 MB of recordings, so 50 fills the free plan's 1 GB of storage.
Watch **Admin → Pilot** and don't raise the limit without more storage (no paid plans).

To require invitations again (only listed emails may start a family; partners still join
by invitation link), run this in the SQL editor and add emails under **Admin → Access →
Pilot admissions**:

```sql
update private.limits set value = 1 where key = 'require_admission';  -- 0 = open again
```

## 5. Before enrolling anyone

Work through the release checklist in plan §23, including:

- [ ] Placeholder and unreviewed content flags cleared (Admin → Content).
- [x] Privacy notice and terms completed (2026-12-18: operator Omer, EU pilot under the GDPR,
      60 days' notice before closing). Any change to them needs a new `VITE_POLICY_VERSION`.
- [ ] `npm run check:bundle` passes on the production build.
- [ ] Real-device recording and playback checked across platforms, including iPhone ↔ Android.
- [ ] Restoration drill done (runbook).
