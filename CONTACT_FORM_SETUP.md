# BioQuest contact form configuration

The Contact page submits enquiries to `POST /api/contact`. The route validates the submitted fields, checks a honeypot field, applies a basic per-instance IP rate limit and sends the enquiry through Resend.

Configure these environment variables in the deployment platform before enabling the form:

```env
RESEND_API_KEY=re_your_resend_api_key
RESEND_FROM_EMAIL=BioQuest Website <website@your-verified-domain.example>
BIOQUEST_CONTACT_TO=bioquestdiagnosticscenter@gmail.com
```

- Verify the sending domain in Resend and use an address on that verified domain for `RESEND_FROM_EMAIL`.
- Keep `RESEND_API_KEY` server-side only. Never prefix it with `NEXT_PUBLIC_`.
- `BIOQUEST_CONTACT_TO` is optional; it defaults to the BioQuest contact email above.
- The form only displays a success state after Resend accepts the email request. If the environment is missing or delivery fails, it shows an error and offers phone/WhatsApp as alternatives.
- The in-memory rate limit is best-effort and resets when a server instance restarts. For production deployments with multiple instances, add a shared rate limiter such as Redis/Upstash and consider Cloudflare Turnstile for stronger bot protection.
- Do not ask patients to include reports, diagnoses, or other sensitive medical information in the public enquiry form.
