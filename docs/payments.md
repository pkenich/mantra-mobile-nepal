# connectIPS payments

## Status

The integration was written from the published connectIPS e-payment spec and tested end to end against a local mock gateway that checks every RSA signature. doc.connectips.com could not be reached from the build environment, so **every field name, URL, token format and status string below must be checked against the current docs and NCHL's UAT before go-live.** Look for `VERIFY BEFORE GO-LIVE` in `src/lib/connectips/`.

## Flow

1. **Checkout** (`src/app/[lang]/checkout`): the server re-prices the order from the catalogue, holds stock in one transaction and creates the order. Totals above `CONNECTIPS_MAX_TXN_NPR` show a warning that offers "reserve now, pay later" (48 hour hold).
2. **Start** (`POST /api/connectips/pay`): `startPayment` checks for earlier attempts first, then creates a unique 20 character `TXNID`, stores the payment as `initiated`, extends the hold by 30 minutes and signs the form with the `.pfx` private key. The browser gets an auto-submitting form containing MERCHANTID, APPID, APPNAME, TXNID, TXNDATE, TXNCRNCY, TXNAMT (paisa), REFERENCEID, REMARKS, PARTICULARS and TOKEN. The key never leaves the server.
3. **Return** (`/api/connectips/success`, `/api/connectips/failure`, GET or POST): the redirect is treated only as a hint. The server calls the validation API for that TXNID and amount.
4. **Paid**: only when validation returns `SUCCESS` for the same reference and the same amount in paisa. Anything else leaves the order unpaid.

| Case | What happens |
|---|---|
| Success | Order paid, held stock becomes sold. |
| Failure | Attempt marked failed. The customer can retry while the hold lasts. |
| Pending / gateway error / timeout | Marked pending and re-checked after 2, 5, 10, 20, 30, 60… minutes; the hold is extended. After 24 hours it's flagged for staff. |
| Abandoned (customer closed the bank page) | Re-checked; after 30 minutes with no result it becomes abandoned and the hold expires normally. |
| Duplicate (second successful payment for a paid order) | Not applied twice. The order is flagged `duplicate_payment` for a refund. |
| Amount mismatch | Not paid. The payment is marked error and flagged. |
| Paid after the hold expired | Paid, flagged `paid_without_stock` if stock was taken meanwhile. |

## Scheduled jobs

Both need `Authorization: Bearer $CRON_SECRET`. `vercel.json` has the schedules; on another host use cron or a scheduler.

- `GET /api/cron/payments` every 5 minutes: due re-checks and hold expiry.
- `GET /api/cron/reconcile` daily after midnight Nepal time: compares every attempt from the previous day with the transaction detail API, settles missed successes and stores a report (visible at `/admin/payments`). `?day=YYYY-MM-DD` reruns a day.

## Go-live checklist

- [ ] Read doc.connectips.com and confirm: gateway, validation and detail URLs; field order and format of the signed token string; TXNDATE format; validation request/response fields and status strings.
- [ ] Get UAT merchant ID, app ID, app name, app password and the `.pfx` with its password from NCHL. Put them in environment variables only (`.env.local` locally, the host's secret settings in production). Never commit them.
- [ ] Register the success URL `https://<your-domain>/api/connectips/success` and failure URL `https://<your-domain>/api/connectips/failure` with NCHL.
- [ ] Run a full UAT cycle: success, failure, cancel on the bank page, and a closed tab. Check `/admin/payments`.
- [ ] Set `CRON_SECRET` and confirm both jobs run.
- [ ] Confirm the per-transaction limit with your bank and set `CONNECTIPS_MAX_TXN_NPR`.
- [ ] Host on a server with a persistent disk for `DATA_DIR`, and back it up daily.
- [ ] Switch the three URLs to production and swap in production credentials.
