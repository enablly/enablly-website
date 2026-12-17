# Enablly website

Static marketing site for Enablly. The one offer up front: **missed-call
text-back** for home-services firms and clinics. One CTA everywhere:
email **chris@sales.enablly.com**.

No build step, no frameworks, no webfonts, no external assets at all —
plain HTML, one CSS file, one vanilla JS file, inline SVG animations.

## Structure

```
index.html            Homepage: hero (animated SVG sequence), how it works,
                      who it's for, missed-call cost calculator, pricing
                      (US/AU toggle), FAQ, contact
services.html         Ads audits, lead-gen systems, lead lists, review engine
fde.html              Forward-deployed AI automation (kept, demoted)
about.html            About Adam Lau / Enablly
assets/css/style.css  Shared styles + all SVG/CSS animation keyframes
assets/js/main.js     Scroll reveal, pricing toggle, calculator, FAQ
                      accordion, contact-form mailto handler
robots.txt
sitemap.xml           Placeholder URLs on enablly.com — regenerate at launch
```

## Preview locally

```sh
cd enablly-new-site
python3 -m http.server 8000
# open http://localhost:8000
```

## How the contact form works

A static site has no server, so there is nothing to receive a form POST.
The form on the homepage therefore opens the **visitor's own email app**
(mailto:) with the message pre-addressed to chris@sales.enablly.com and the
subject/body prefilled from the form fields. The page says this openly next
to the button. Every page also carries plain `mailto:` buttons for anyone
who prefers to write directly. If a form backend is ever added, the form
handler is isolated in `assets/js/main.js` (the `contact-form` block).

## Animation notes

- Hero: one 8-second CSS loop in four stages — call comes in → missed →
  instant text-back → booked job — pure CSS keyframe windows on inline SVG.
- Smaller animated SVGs throughout (typing dots, pulsing call waves,
  growing bars, flowing dashed lines, a slow gear).
- `prefers-reduced-motion` disables the loops and shows every stage.
- Calculator and counters are the visitor's own numbers — the site makes
  no industry-statistic claims and carries no testimonials.

## Deploy

The site is fully static and deployable from GitHub as-is (GitHub Pages,
Cloudflare Pages, or any static host pointed at the repo root). Deployment
and DNS are handled by the parent lane — nothing in this repo goes live
on its own.
