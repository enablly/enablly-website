// Single source of truth for CTA destinations and form settings.

// WhatsApp link. Now used ONLY as the secondary "or message us on WhatsApp"
// link in the homepage's final CTA section.
window.CTA_URL = "https://wa.me/60123458846?text=Hi%20Enablly%2C%20I%27d%20like%20to%20book%20a%20scoping%20call%20about%20automating%20a%20workflow%20in%20my%20team.";

// Booking link used by EVERY "Book a scoping call" button (nav, hero, final CTA,
// how-it-works page).
// PLACEHOLDER: replace with the real Cal.com (or other) booking link before launch.
// While it still contains "REPLACE-WITH", the buttons fall back to the homepage
// contact section (#contact) so visitors never land on a broken link.
window.CALENDAR_URL = "https://cal.com/REPLACE-WITH-BOOKING-LINK";

// Endpoint the intake form POSTs to (e.g. a Formspree / Tally / Basin form URL).
// EMPTY = not yet connected: the form opens a prefilled email to
// chris@sales.enablly.com instead.
window.FORM_ENDPOINT = "";
