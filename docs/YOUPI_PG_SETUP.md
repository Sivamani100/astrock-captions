# Zero-Click Razorpay-Style Direct UPI Setup (`https://kapncut.vercel.app`)

KapnCut does **not** force customers into typing manual UTR numbers—unless you leave automation unconfigured. Below is how to get **real-time automatic payment confirmation** (`Waiting for payment...` -> `Payment Received! Account Unlocked`) just like Razorpay, while settling 100% of funds straight to your bank account (`0%` fees).

---

## Why an Observer / Alert Webhook Is Needed
Standard NPCI UPI QR codes pay straight into your bank account; banks do not push public webhooks directly to Next.js apps. To automatically flip an order from **Pending** -> **Paid** inside KapnCut (`DirectUpiPayClient`), either **A** or **B** watches your real bank alerts:

---

## Option A (Fastest on `kapncut.vercel.app` — Zero Extra Server Needed)

1. Set these variables in Vercel (`Settings -> Environment Variables`) and `.env.local`:
   - `NEXT_PUBLIC_SITE_URL=https://kapncut.vercel.app`
   - `SUPABASE_SECRET_KEY=<service_role secret from Supabase>`
   - `BANK_ALERT_WEBHOOK_SECRET=<generate 64 random hex chars>`
2. Add your receiving bank's **UPI ID** in **`https://kapncut.vercel.app/admin` -> Settlement Bank & Receiving UPI Accounts**.
3. Forward your real bank credit alert notifications (`Rs 1.00 credited...`) to KapnCut:
   - **Endpoint:** `POST https://kapncut.vercel.app/api/billing/bank-alert`
   - **Headers:** `Content-Type: application/json` and `x-bank-alert-secret: <BANK_ALERT_WEBHOOK_SECRET>`
   - **Body:** `{"message": "<SMS or Gmail alert body text>"}`
   - You can use any trusted Android SMS Forwarder app (e.g. MacroDroid / Tasker / HTTP SMS Forwarder on the phone holding your bank SIM), set `GMAIL_IMAP_USER` + `GMAIL_IMAP_APP_PASSWORD` (works on `http://localhost:3000` without forwarding webhooks!), **or** a Google Apps Script trigger reading incoming HDFC/SBI/ICICI bank credit emails in Gmail every 1 minute.
4. KapnCut verifies the secret, rejects debits (`debited`/`spent`), strips balance amounts (`Avl Bal`), extracts `amountPaise` + 12-digit UTR, matches your active 5-minute pending checkout order, unlocks the user's plan + GST invoice in Supabase, and the customer's checkout window automatically flips to **Payment Received & Plan Unlocked** within ~2.5 seconds!

---

## Option B: Full Self-Hosted YouPI-PG Server (`youpi-pg/YouPI-PG`)

If you host YouPI-PG (`Node >= 22.13`) on a dedicated VPS:
1. Configure your YouPI-PG Android Observer APK (`http://localhost:6001` pairing QR) or Gmail OAuth2 (`:6003`).
2. Point Merchant Webhook URL in YouPI-PG to `https://kapncut.vercel.app/api/billing/webhook`.
3. Set in KapnCut Vercel Env / `.env.local`:
   ```env
   YOUPI_API_URL=https://pay.yourdomain.com
   YOUPI_MERCHANT_ID=<uuid from YouPI Merchant Admin>
   YOUPI_MERCHANT_API_KEY=<mk_live_... rotated key>
   YOUPI_WEBHOOK_SECRET=<whsec_... secret>
   YOUPI_PAYMENT_METHOD=UPI
   YOUPI_AUTO_ACTIVATE_ON_OBSERVED=true
   ```
   *(With `YOUPI_AUTO_ACTIVATE_ON_OBSERVED=true`, bank SMS/Gmail alerts detected by YouPI-PG automatically unlock the customer's plan with zero manual approval.)*
