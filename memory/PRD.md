# Zero to Consistency — PRD

## Original problem statement
Single-page high-converting landing page for "Zero to Consistency" (1-on-1 Trading Psychology Coaching for Indian traders). 13 sections in fixed order with exact copy, diagnostic call booking modal (→ diagnostic_leads), webinar registration modal (→ webinar_registrations), /admin protected page with tables + CSV export, sticky navbar, mobile sticky CTA bar, floating WhatsApp (WHATSAPP_NUMBER), CALENDLY_URL success button, GA4/Meta pixel placeholders, SEO meta + FAQPage JSON-LD, SEBI disclaimer.

## User choices
- Use uploaded brand kit colours/fonts (Safety Yellow #FCD800, Jet Black, Cream, Copper; Outfit/Anton/Manrope) instead of prompt palette
- Webinar is NOT free → eyebrow "WEBINAR"
- No email notifications; leads viewed in /admin
- Admin ID + password via env; WhatsApp/Calendly to be provided later

## Architecture
- FastAPI (server.py): POST /api/diagnostic-leads, POST /api/webinar-registrations, GET /api/config, POST /api/admin/login (session token in admin_sessions w/ TTL), GET /api/admin/{collection}, GET /api/admin/{collection}/export (CSV), POST /api/admin/logout
- Env: ADMIN_USERNAME, ADMIN_PASSWORD, CALENDLY_URL, WHATSAPP_NUMBER (backend); REACT_APP_GA4_ID, REACT_APP_META_PIXEL_ID (frontend)
- React: pages/Landing.jsx, pages/Admin.jsx, components/landing/*, components/modals/*, data/content.js (all copy), self-hosted fonts via @fontsource

## Implemented (2026-12-18)
- All 13 sections, exact copy, animations, reduced-motion support
- Both modal forms with validation, Mongo persistence, success states
- Admin login/dashboard/CSV export/logout
- SEO meta, OG/Twitter, FAQ JSON-LD
- Tested: backend 100%, frontend 95% → phone paste fix + CSV export error handling applied

## Backlog
- P1: Real Privacy Policy & Terms pages (currently placeholder links)
- P1: Set WHATSAPP_NUMBER, CALENDLY_URL, GA4/Meta IDs
- P2: Rate limiting on public forms & admin login; CSV formula-injection escaping; admin pagination
- P2: Live-clear field errors as user types

## Update (2026-12-18, iteration 2–3)
- Added motion: scroll progress bar, word reveals, marquee band, floating dots, hero line tracer, rotating arcs, card spotlight, spring icons
- Logo switched to Outfit bold ("Consistency" in yellow)
- Built 6-step Diagnostic funnel (date/time slot → experience → capital → style → challenge → contact) with /api/booking-slots, unique slot index (no double booking) — currently NOT shown on home page
- Per user: home page is now WEBINAR-ONLY (26 Dec 2026): hero, marquee, "What Will You Discover?", closing register band, footer disclaimer. Other sections removed from Landing (component files kept).
- Title/meta updated to webinar; FAQ JSON-LD removed

## Backlog
- Webinar time, price & joining link details
- Track which CTA led to each webinar signup (currently all 'webinar')
- Real Privacy/Terms pages; WhatsApp number
