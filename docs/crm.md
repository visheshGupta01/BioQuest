# BioQuest CRM

The CRM is available inside the authenticated administrator dashboard under **CRM**.

## Included in this first release

- Customer records keyed by phone number.
- Enquiries with source, subject, message, priority, status, assignment and internal notes.
- Appointment bookings with service, appointment date/time, status, coordination instructions and internal notes.
- Activity log for record creation, status changes, notes and rescheduling.
- Overview metrics, recent activity, search and status filters.

## Data protection

The CRM is for contact and appointment coordination. Do not store diagnoses, test results, prescriptions, reports, Aadhaar numbers, payment card data or other unnecessary sensitive information in CRM fields or notes. Restrict Atlas access, use strong credentials, keep secrets out of Git, and configure backups/retention before production use.

## API

All endpoints require the configured administrator session.

- `GET /api/admin/crm`: fetch recent customers, enquiries, bookings, activity and metrics.
- `POST /api/admin/crm`: create a customer, enquiry or booking with `type` set to `customer`, `enquiry` or `booking`.
- `PATCH /api/admin/crm`: update enquiry/booking status, add an internal note, or reschedule a booking.

Records are capped to recent 200 per collection in the dashboard response. Pagination, CSV export, multiple staff roles, automated reminders, inbound website form integration and audit-log retention controls are later enhancements.
