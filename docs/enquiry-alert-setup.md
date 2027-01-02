# Enquiry email alert — setup (one-time, on Hostinger)

When a visitor submits the Contact / Training enquiry form or a Discovery
Call request, the website now emails an alert immediately. If the database
save ever fails, that email is the only copy (subject starts with
`[ACTION NEEDED]`); if neither the database nor the email works, the visitor
sees a clear error with the WhatsApp number instead of a false "success".

## What to set on Hostinger (environment variables)

Use a mailbox on the yogawithsuddha.com domain (Hostinger hPanel → Emails →
create e.g. `hello@yogawithsuddha.com` if it does not exist yet), then set
these environment variables for the website app and restart/redeploy:

| Variable | Value |
| --- | --- |
| `SMTP_HOST` | `smtp.hostinger.com` |
| `SMTP_PORT` | `465` |
| `SMTP_USER` | the mailbox address, e.g. `hello@yogawithsuddha.com` |
| `SMTP_PASS` | that mailbox's password |
| `ALERT_EMAIL_TO` | where alerts should arrive (Suddha's inbox) |
| `ALERT_EMAIL_FROM` | optional; defaults to `SMTP_USER` |

No personal Gmail login is connected — the website only *sends* mail from
its own domain mailbox, and alerts land in the chosen inbox.

Until `SMTP_HOST` is set, no alert email is sent. Enquiries still save to
the database/admin as before; a database failure will show the visitor an
honest error instead of silently losing the enquiry.

## Test after setting

Submit the Contact form once with name `TEST — Timtim`. The alert email
should arrive within a minute, and the enquiry should appear in /admin.
