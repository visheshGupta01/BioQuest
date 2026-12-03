# BioQuest CMS

The CMS interface is intentionally isolated in `components/admin/`.

## Current scope
- Admin dashboard shell and navigation
- Overview of editable homepage content
- Structured editors for hero, about, contact and SEO fields
- Responsive desktop/mobile layout

## Important implementation status
This is the UI foundation only. Editor state is currently client-side and is not persisted. Do not treat the save button as a live publish operation. MongoDB persistence, server-side admin authentication, image uploads, revision history and publishing will be added in the backend integration phase after the Atlas environment is configured.

## Route
- `/admin`

## Structure
- `app/admin/page.js`: route entry and metadata
- `components/admin/AdminDashboard.js`: dashboard and editor UI
- `components/admin/admin.css`: all CMS-specific styles
