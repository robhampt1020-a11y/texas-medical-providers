# Callback email settings

Configure these server-side Netlify variables for the intended deployment.

| Variable | Purpose |
| --- | --- |
| RESEND_API_KEY | Key for the transactional mail service. Keep it private. |
| FROM_EMAIL | Sender on a verified sending domain. |
| TMP_COPY_EMAIL | Sole recipient for callback requests. Use a monitored TMP address. The existing variable name is retained for compatibility. |
| TMP_SITE_ORIGIN | Exact HTTPS website origin, without a trailing slash. Defaults to https://texasmedicalproviders.com. Use the matching origin for a staging site. |

Staff should verify the TMP recipient before enabling real submissions. Retired routing maps, requester confirmations, accounts, database and payment settings are unused by this build. Keep secrets out of the repository and test with synthetic details only.
