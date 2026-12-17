# Build notes — Enablly new site

Built 17 Dec 2026, local files only. Nothing pushed, deployed or DNS-touched;
the parent lane handles GitHub and launch.

## Pages built
- `index.html` — hero, how it works (3 steps), who it's for, missed-call cost
  calculator, pricing with US/AU toggle, FAQ (6 questions), contact + form.
- `services.html` — ads audits, lead-gen systems, lead lists, review engine.
- `fde.html` — forward-deployed AI automation, kept short and demoted.
- `about.html` — Adam Lau / Enablly. Facts only as briefed (17 years
  marketing/growth APAC, Malaysia-based); no invented clients or results.
- Shared: `assets/css/style.css`, `assets/js/main.js`, `robots.txt`,
  `sitemap.xml` (placeholder enablly.com URLs), `README.md`.

## Animations included (all inline SVG + CSS keyframes, no libraries)
- Hero: 8s looping sequence in four staged windows — phone rings (shake +
  pulsing waves) → missed-call badge → text-back bubble with typing dots →
  calendar check draws itself. Captions under the SVG mirror the stages.
- How-it-works steps: pulsing call waves, typing dots, calendar check.
- Services icons: growing chart bars, flowing dashed connector lines,
  floating star / checklist badge.
- FDE page: rotating gear in a process diagram with flowing dashed lines.
- About page: flowing dashed timeline (Marketing → Growth → Automation).
- Scroll-reveal on cards via IntersectionObserver; FAQ accordion, pricing
  toggle and calculator in vanilla JS.
- `prefers-reduced-motion` support: loops off, all hero stages visible.

## Honesty constraints honoured
- No invented industry statistics and no testimonials anywhere. The
  "cost of a missed call" section is an interactive calculator running on
  the visitor's own numbers, with the formula stated on the page.
- Contact form is labelled honestly: it opens the visitor's email app
  (mailto, prefilled) because a static site cannot receive forms.

## Verification (all passed)
- `node --check assets/js/main.js` — OK.
- CSS braces balanced (156 / 156).
- Every page: exactly one H1, title and meta description present,
  inline `<svg>` open/close tags balanced (index 6, services 4, fde 1, about 1).
- All internal href/src targets resolve to files in the folder.
- `sitemap.xml` parses as valid XML.
- Local smoke test (`python3 -m http.server`): all 8 routes returned 200.
- Total site weight: ~52 KB of text across all files.

## Could not do / not done
- No live preview URL — local-only per instructions; parent lane to push
  and arrange preview.
- No real form backend (impossible on a static site) — mailto route used
  and documented in README.md.
- No logo/image assets — wordmark is styled text and all imagery is inline
  SVG, per the no-binaries constraint.
