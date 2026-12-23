# YouPI-PG Direct UPI Payment Setup Guide for KapnCut (`https://kapncut.vercel.app`)

KapnCut supports **two ways** to receive real INR UPI payments directly into your bank account with zero aggregator percentage fees (`0%`):

---

## Where Does Customer Money Go?

There is **no middleman holding account** (unlike Razorpay). Every rupee paid by a customer goes **100% directly over NPCI UPI rails into whichever Bank Account is linked to the Active Receiving UPI ID (`upi_id`) you configure.**

---

## Mode 1: Works Immediately on `https://kapncut.vercel.app/` (Built-in Direct UPI QR + Admin Bank Panel)

Use this right away without running an extra backend server:

1. **Set Vercel Environment Variables (`https://vercel.com` -> KapnCut Project -> Settings -> Environment Variables):**
   - `NEXT_PUBLIC_SITE_URL=https://kapncut.vercel.app`
   - `SUPABASE_SECRET_KEY=<service_role / secret key from Supabase Project lbfhhgxljmarypgxzqhp>` *(required so `/admin` can unlock plans, credit `+120 min` packs, and generate GST invoices)*
   - Also in **Supabase Dashboard -> Authentication -> URL Configuration**, set **Site URL** to `https://kapncut.vercel.app` and add `https://kapncut.vercel.app/auth/callback` to **Redirect URLs**.
2. **Add Your Bank / Receiving UPI ID in KapnCut Admin (`/admin`):**
   - Sign in as `kapncut@gmail.com` -> open **`https://kapncut.vercel.app/admin`**.
   - Under **Settlement Bank & Receiving UPI Accounts**, enter:
     - **Bank Name** (e.g. HDFC Bank, SBI, ICICI)
     - **Receiving UPI ID / VPA** (e.g. `yourname@okicici`, `yourbusiness@ybl`) — **this is the exact bank account receiving the funds**
     - **Payee Display Name**, optional **Last 4 digits**, and optional **IFSC**
   - Check **"Set as Active Receiving UPI Account right now"** and click **Add Receiving Bank / UPI**.
3. **Live Payment Flow:**
   - Customer picks a plan (`₹15`, `₹69`, `₹299`, `₹469`, `₹969`, or `₹49`) -> KapnCut generates an official NPCI UPI QR & `upi://pay?...` mobile app button at `/app/billing/pay/<orderId>`.
   - Customer scans & pays straight to your UPI VPA and submits their **12-digit UPI UTR**.
   - You open **`https://kapncut.vercel.app/admin`**, confirm credit inside your own bank / UPI app using that UTR, and click **Verify & Activate** (unlocking the plan & GST invoice instantly).

---

## Mode 2 (Optional): Self-Hosted External YouPI-PG Server for Automated Android/Gmail Alerts

If you want automated Android SMS / Gmail credit observers (`https://github.com/youpi-pg/YouPI-PG.git`):

1. Host YouPI-PG (`Node >= 22.13`) on a persistent VPS/server behind HTTPS (e.g. `https://pay.yourdomain.com`).
2. In `youpi-pg/.env`, configure:
   ```env
   YOUPI_ALLOWED_ORIGINS=https://kapncut.vercel.app
   YOUPI_ALLOWED_RETURN_ORIGINS=https://kapncut.vercel.app
   CHECKOUT_FRAME_ANCESTORS=https://kapncut.vercel.app
   ```
   *(For local localhost webhook testing only, also set `YOUPI_ALLOW_PRIVATE_WEBHOOKS=true`.)*
3. In YouPI-PG Merchant Admin (`:6001`), add your receiving UPI VPA, copy your Merchant ID, API Key, & Webhook Secret, and point Webhook URL to `https://kapncut.vercel.app/api/billing/webhook`.
4. Add to Vercel & `.env.local`:
   ```env
   YOUPI_API_URL=https://pay.yourdomain.com
   YOUPI_MERCHANT_ID=<uuid>
   YOUPI_MERCHANT_API_KEY=<secret>
   YOUPI_WEBHOOK_SECRET=<whsec_...>
   YOUPI_PAYMENT_METHOD=UPI
   YOUPI_AUTO_ACTIVATE_ON_OBSERVED=false
   ```

> [!IMPORTANT]
> YouPI-PG is an experimental project (recommended <= 20 test attempts/day per receiving UPI account). Never mark UPI orders paid solely from client redirects; always rely on `/admin` bank statement verification or `RECONCILED` webhooks.
