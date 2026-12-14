# Northstar Digital — Bitcoin account portal prototype

This is a starter website with a real Supabase email/password authentication integration once configured. It is deliberately a **prototype**, not a live investment or cryptocurrency custody service.

## What works
- Responsive public landing page.
- Sign-up form with full name, email and password.
- Sign-in form.
- Session-aware private dashboard after successful authentication.
- Sign-out.
- Dashboard navigation for overview, deposits, withdrawals and activity.
- No live deposit address or transfer function is provided.

## 1. Install
You need Node.js 20 or newer.

```bash
npm install
```

## 2. Create a Supabase project
1. Create a project at https://supabase.com/.
2. In Project Settings → API, copy the Project URL and the publishable/anon key.
3. Copy `.env.example` to `.env`.
4. Add your values:

```env
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Never put a Supabase service-role key in a browser app. Never commit `.env` to GitHub.

## 3. Configure authentication
In Supabase → Authentication → URL Configuration:
- Set the Site URL to your local development URL while testing (for example `http://localhost:5173`).
- Add your production website URL to Redirect URLs when deployed.
- For production, enable email confirmation and configure a trusted email provider.

## 4. Run locally
```bash
npm run dev
```
Open the local URL Vite prints. Test registration with an email address you control. If email confirmation is enabled, confirm the email before signing in.

## 5. Build for hosting
```bash
npm run build
```
Deploy the generated `dist` folder to Netlify or another static host. Set the two environment variables in the hosting provider's environment-variable settings too.

## Important production requirements
Before accepting customer funds or advertising investment returns, obtain legal advice on the exact business model and the jurisdictions where customers will be solicited. Establish required registrations/licences, AML/KYC controls, custody and key-management arrangements, cybersecurity controls, risk disclosures, complaints handling, accounting and independent audits.

Do not use another company's name, logo, trade dress or wording in a way that suggests affiliation without written authorization. “Northstar Digital” is a temporary working name and must be cleared before public launch.

Do not enable real deposits or withdrawals until a regulated custody provider and a reviewed backend have been integrated. A production wallet system must never keep private keys or signing secrets in frontend code. Do not promise returns that are not supported by actual, lawful investment activity and clear customer agreements.
