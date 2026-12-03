# BioQuest CRM

The CRM is available inside the authenticated administrator dashboard under **CRM**.

## Included

- Customer records keyed by phone number.
- Enquiries with source, subject, message, priority, status, assignment and internal notes.
- Appointment bookings with service, appointment date/time, status, coordination instructions and internal notes.
- Activity log for record creation, status changes, notes and rescheduling.
- Overview metrics, recent activity, search and status filters.
- Public homepage contact and appointment forms that submit directly into CRM.

## Website form workflow

- The appointment form submits to `POST /api/public/crm` with `type: "booking"`.
- The contact form submits to the same endpoint with `type: "enquiry"`.
- A customer record is created or updated using the submitted phone number.
- The booking/enquiry is saved with source `Website` and appears in the admin CRM.
- Website submissions do not receive admin access. CRM read and management endpoints remain protected by the administrator session.

The public endpoint validates contact details and booking date/time, checks the request origin when supplied, limits the request body, and includes a hidden honeypot field. These are baseline protections, not a substitute for durable rate limiting or CAPTCHA. Configure edge/WAF rate limiting or an equivalent production anti-abuse control before launch.

## Data protection

The CRM is for contact and appointment coordination. Do not store diagnoses, test results, prescriptions, reports, Aadhaar numbers, payment card data or other unnecessary sensitive information in CRM fields or notes. The public contact form explicitly asks visitors not to submit medical records. Restrict Atlas access, use strong credentials, keep secrets out of Git, and configure backups/retention before production use.

## API

- `POST /api/public/crm`: public website intake for `booking` and `enquiry` records.
- `GET /api/admin/crm`: fetch recent customers, enquiries, bookings, activity and metrics; administrator session required.
- `POST /api/admin/crm`: create a customer, enquiry or booking; administrator session required.
- `PATCH /api/admin/crm`: update enquiry/booking status, add an internal note, or reschedule a booking; administrator session required.

Records are capped to recent 200 per collection in the dashboard response. Pagination, CSV export, multiple staff roles, automated reminders, durable public endpoint rate limiting and audit-log retention controls remain future enhancements.
