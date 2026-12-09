# Dharma Setu — UI design audit

Audit date: 9 Dec 2026. Scope: every live MVP view (`routes.ts` `MVP_LIVE_VIEWS`) and the global chrome. Method: code inventory of `frontend/src` (line numbers are from `main` at `06f7614`) plus a pass over https://dharmasetu-prod-website.vercel.app (first-visit flow with storage cleared, then each live page with the onboarding keys set). The browser pane was hidden, so screenshots were not available. Findings come from code plus the live DOM text and computed styles. The mobile emulation reported a 620px viewport rather than 375px, so a manual 375px pass is still required (see R14).

Priorities: **P1** = embarrassing, off-brand, inaccurate or amateur-looking to a first-time visitor (release blocker). **P2** = inconsistent. **P3** = polish.

---

## Professional bar (release gate)

Every page must pass every line before release. The current violations are listed under each rule. Every violation of R1–R10 counts as P1.

| # | Rule | Current status |
|---|------|----------------|
| R1 | **No emoji anywhere in the UI or copy.** This includes toasts, buttons, labels, data files, AI-chat chips and flags. Use SacredIcon in an IconMedallion, or nothing. | **FAIL.** About 330 emoji in 45 files. Live pages with emoji: Home (≈70), Meditation Zone (≈60), Dharma Gurukul (26 in course data, 4 tabs), Dharma Mart (6), Temple detail (13), Header (5, on every page), Cookie banner, Login, Panchang, AI Guru, Chanting Zone kids mode (25). Vedic Scriptures and Daily Sadhana pages are emoji-free, apart from the global Header 🔔🪔 and Daily Sadhana toasts. |
| R2 | **No off-brand colours, gradients or glows.** Purple, violet, indigo, blue, teal, cyan, emerald, neon green, hot pink, rose and traffic-light colours are all out. No `shadow-[0_0_…]` glows, no `blur-[120px]` colour blobs, no glassmorphism. | **FAIL.** Root cause G1: the default chakra theme turns `--color-primary` purple site-wide. There are also hard-coded `#7C4DFF`, `#00C853` and `#FF6B35` pillar colours, emerald/teal dashboards, rose "live" badges and 78 custom glow shadows. |
| R3 | **One card style, one button style per role, one badge style.** Primary = maroon fill. Secondary = outline. Tertiary = text link. | **FAIL.** There are at least 9 card recipes (`card-spiritual`, `bg-white/95 … rounded-3xl`, `bg-[#FFFDF9] rounded-2xl`, `rounded-[2rem]` gradient, `rounded-[2.5rem]` glass, and others), 5 primary-button recipes (`btn-primary` with shine sweep, flat maroon, maroon gradient, purple gradient, red YouTube), and badges in 8+ colour schemes. |
| R4 | **Consistent type scale.** Cormorant Garamond for display and headings, one body face, Noto Serif/Sans Devanagari for Sanskrit, no ALL-CAPS paragraphs. | **FAIL.** Six families load: Playfair, Cinzel, Cormorant, Inter, Baloo 2 and Yatra One. Page H1s: Playfair on Paroksha Seva, Mart, Gurukul and Meditation; Cormorant on Home, Sadhana, Chanting and Vedas; Cinzel (`font-heading`) on Temple detail. Body copy is `font-serif` (Playfair) 594 times and Inter elsewhere. `uppercase` appears 281 times, including whole stat labels and descriptions. |
| R5 | **Spacing rhythm and alignment.** Use a 4/8px scale. Section padding is one of two values. Cards in a row are equal height. No ragged grids. | **FAIL.** Section padding varies: `py-8`, `py-10`, `py-12`, `py-16`, `py-20`, `py-24`, `py-28` and `py-32` (Home). WhatWeOffer shows 5 items in a `lg:grid-cols-5` grid but only 3 carry a badge, so titles sit at uneven heights. The "God-wise library" has 12 tiles in 4 columns, but the festival grid has 6 tiles in 3 columns on desktop and 2 on mobile. Corner radii: `rounded-lg`, `xl`, `2xl`, `3xl`, `[2rem]` and `[2.5rem]` are all used for cards. |
| R6 | **No placeholder, demo or fake data.** No fake counts, ratings, testimonials, streaks, XP, urgency or unverifiable claims. | **FAIL.** Daily Sadhana gives every new visitor a 3-day streak, 240 XP, 120 coins and 4 earned badges. Pandits show ⭐ 4.7–4.9 ratings and "30 years of Vedic experience" for seed people. "Lab Tested", "100% Satvik Certified", "Verified Pandits", "Geotagged video proof", "₹0 middlemen", "100% of seva fee" and "Official Temple Partner / Certificate Ref" are all unverified. "0.2 km away from your location" is fake. "Om Chant 432 Hz – Deep Healing" is a pseudo-science claim. "Next: 2025 at Prayagraj" is stale. |
| R7 | **Correct grammar and pluralisation, Indian English.** Consistent Sanskrit transliteration and capitalisation (pick IAST or simplified, not both). | **FAIL.** "1 tracks", "1 sacred tracks", "1 texts", "1 Pandits", "Aaratisa", "Kathaas", "Vedic Formulaes", "Taitariya". Spellings mix Puja/Pooja, Gītā/Gita, Rāmāyaṇa/Ramayana and Shivratri/Shivaratri. Case mixes Title Case and sentence case on the same page. Hindi text appears inside the English UI (Somnath card). |
| R8 | **Real, matching images only.** No stock photos, no broken, stretched or desaturated images. | **FAIL (partial).** The Mart hero is an Unsplash stock photo at 8% opacity with `alt="Background"` (DharmaMart.tsx:220). The Temple-detail hero is desaturated with `mix-blend-luminosity` (TempleDetail.tsx:258). The Meditation player spins the deity image like a vinyl record (MeditationZone.tsx:454). No broken images were found on Home (48 images). |
| R9 | **Designed empty, loading and error states.** | **FAIL (partial).** DivyaMarga empty states use `text-emerald-100/40` on parchment, which is almost invisible (DivyaMarga.tsx:364, 684). The Temple-detail error is a raw red `<h2>` (TempleDetail.tsx:249). Loaders show hype copy ("Unrolling Celestial Scrolls…", "Connecting to the Sacred…") and a deity name the user never picked. |
| R10 | **No admin or developer controls visible to the public.** | **FAIL.** "Change Photo" appears twice on Temple detail for anonymous visitors (TempleDetail.tsx:266-277, 292-304). The "Temple Pandit" dashboard tab is public on Paroksha Seva (DivyaMarga.tsx:256). |
| R11 | **No dead ends.** Every CTA on a live page leads to a live page. | **FAIL.** The hero "Explore Now" goes to `/poojas` (Coming Soon). About 9 Home sections and 13 footer links point to Coming-Soon modules. The Gurukul "Launch 3D Explorer" goes to `/cosmos` (Coming Soon). |
| R12 | **No console errors.** | PASS for the session observed; no errors were captured. Re-check after the redesign. |
| R13 | **Visible focus states on every interactive element.** | **FAIL (partial).** Many `<div onClick>` controls have no focus ring and no keyboard access: TempleHero.tsx:281, 314, 505, 523 and 539, and WhatWeOffer.tsx:113 (`motion.div` with onClick). VedasView and ComingSoon do it correctly. |
| R14 | **Clean at 375px.** No horizontal scroll, tap targets ≥ 44px. | **UNVERIFIED.** No overflow was found at the emulated width. Home has 125 links or buttons under 32px tall. Manual check required. |

---

## Design direction

"Dharmic, beautiful, professional" should look like a well-printed temple publication, not a game or a SaaS landing page. It should be calm, symmetrical, ornamented with restraint, and exact in its facts.

- **Palette rules.** Parchment `#FAF5ED` is the page and white `#FFFFFF` is the card. Ink is `#3B0F0F` for headings and `#5C4A3A` for body. Maroon `#6B1717` is the only action colour (filled primary buttons, links, active tabs). Brand gold `#E7C056` is for ornament only: rules, medallion rings, dividers and the active underline. It is never used for text on light backgrounds, and for gold text use `#8C6D35`. Dark pink `#440523` and mocha `#422B1C` are reserved for the dark bands (hero overlays, the HowItWorks band, the shloka finale, the footer). Borders are `#E8DFC9`. Status colours are allowed only in forms and errors, and use muted brand-adjacent tones: success `#4F6B3A`, error `#8B1E1E`. There are no other hues. There is no per-deity, per-chakra or per-pillar colour coding, and no gradients except a two-stop maroon or dark-pink tint behind photography.
- **Type scale.** Display and H1–H3 use Cormorant Garamond 600/700 at 56/40/28/22px desktop and 40/30/24/20px mobile. Body and UI use one face (recommendation: Inter 400/500) at 16/14/13px with 1.6 line height. Eyebrows are 12px uppercase with 0.2em tracking, used once per section. Sanskrit uses Noto Serif Devanagari, never Yatra One for running verse. Drop Playfair, Cinzel and Baloo 2.
- **Icons.** Use only custom line-art `SacredIcon`s inside an `IconMedallion` (gold ring on parchment). Use one stroke weight, one size per context (20px inline, 32px in a medallion), and gold or maroon line only. No emoji, no filled clip-art, no country flags.
- **Ornament.** Mandala, lotus and temple linework appear as static SVG `OrnamentDivider` between sections and as faint watermarks at no more than 6% opacity. No spinning dashed rings on content, and no rotating deity imagery.
- **Imagery.** Use real photography of real temples, murtis and objects, consistently colour-graded and warm. Show it at full colour (no luminosity blend) with a maroon scrim only where text overlays it. Every image needs meaningful alt text. No stock photos that don't match the subject.
- **Motion.** Use 200–300ms ease-out fades and 8px rises on first view, and nothing else. No `animate-pulse` or `animate-ping` on content, no particle canvas, no cursor-following aura, no shine sweeps, no hover scaling above 1.02, and no looping glows. Honour `prefers-reduced-motion`.
- **Copy tone.** Calm, reverent and precise: plain sentences, sentence case for headings, no exclamation marks, no superlatives ("most authentic", "paramount", "powerful"), and no claims we cannot prove. Use Sanskrit terms correctly, with one transliteration scheme (simplified, no diacritics in UI; IAST only in scripture pages) and one spelling list (Pooja, Shivaratri, Gita, Ramayana, Sankalpa).

---

## Global chrome and tokens

**G — global tokens and theme**
1. P1 — `contexts/ThemeContext.tsx:12` defaults to the **Sahasrara** chakra theme. `index.css:881-885` then sets `--color-primary:#9333ea` and `--color-secondary:#6b21a8` on the app root (`App.tsx:468`). Every `bg-primary`, `text-primary` and `from-primary` element (34 files, about 300 usages) is **purple** on live. This is why the Welcome "Next" button and the Mart "Divine Marketplace" badge are purple. Fix: default to a neutral brand theme, and stop mapping chakra themes onto `--color-primary`, or delete the chakra themes.
2. P1 — `index.css:9-17` tokens are off-brand: `--color-accent:#7B2D8E` (purple), `--color-lotus:#E06B8F` (pink), `--color-saffron:#E8751A`, and `--color-primary:#D4A853` instead of brand gold. Fix: replace them with the brand tokens (`--ds-parchment`, `--ds-white`, `--ds-gold #E7C056`, `--ds-gold-ink #8C6D35`, `--ds-maroon #6B1717`, `--ds-ink #3B0F0F`, `--ds-body #5C4A3A`, `--ds-rule #E8DFC9`, `--ds-pink #440523`, `--ds-mocha #422B1C`).
3. P1 — Brand gold `#E7C056` is used twice. `#D4AF37` is used 337 times, alongside 6 other golds (`#B8860B`, `#D49A36`, `#E8C56A`, `#F2C94C`, `#D4A853`). There are 81 distinct `text-[#hex]` colours in components. Fix: tokenise and lint against raw hex.
4. P2 — `frontend/index.html:40` loads 6 families (Playfair, Cinzel, Cormorant, Inter, Baloo 2, Yatra One). `index.css:4-6` sets `--font-serif` to Playfair, which makes `font-serif` (594 uses) render Playfair body text. Fix: load Cormorant, Inter and Noto Serif Devanagari only, and remap `font-serif` to the body face or remove it.
5. P2 — `index.css:60-98` `.btn-primary` has a shine sweep, a glow shadow and a hover scale. `.card-spiritual` (index.css:60) uses `backdrop-blur-[20px]` and a glow on hover. Fix: flat maroon button with no glow; card is white with a `#E8DFC9` border and a 1px shadow.
6. P2 — `index.css:1290-1296` defines `.font-cinzel` (unused) and `.font-cormorant`. `index.css:1534` defines `.font-kid-friendly` with Comic Sans as a fallback. Fix: delete both.
7. P3 — `index.css:1677` `.font-scripture` uses Yatra One for running shlokas (SlokaOfTheDay.tsx:383, PanchangModal.tsx:118 and 176, FestivalCalendar.tsx:448). Yatra One is a display face and hurts legibility of conjuncts. Fix: use Noto Serif Devanagari.

**Header (`Header.tsx`), visible on every non-home page**
8. P1 — Lines 136 and 148: 🔔 and 🪔 emoji are the bell and diya buttons in the top bar. Fix: SacredIcon `bell` and `diya` (20px, gold line), or remove them from the header entirely. A temple bell in a nav bar reads as a gimmick.
9. P1 — Lines 62 and 69: the toasts "Sacred Ashtadhatu Temple Bell resonant chime sounded! May divine vibrations purify the ether." are overwritten and contain emoji. Fix: no toast, or a single short line.
10. P2 — Line 104: the mantra pill uses an `from-amber-500/15 via-orange-500/10` gradient and the 🕉️ emoji (line 106). Fix: plain outline pill with the SacredIcon `om`.
11. P2 — Line 158: avatar fallback `ui-avatars.com …&background=random` gives a random rainbow avatar background. Fix: `background=6B1717&color=FAF5ED`, or a local monogram.
12. P3 — Line 163: an emerald "online" dot on the avatar is meaningless on a single-user site. Remove it.
13. P2 — Home uses a different navbar (`TempleNavbar.tsx`) on desktop, and Header is `md:hidden` there (line 82). This gives two nav designs. Fix: one header component, with an overlay variant on the hero.

**TempleNavbar (`TempleNavbar.tsx`)**
14. P1 — Lines 87, 100 and 110: 🔔, 🔇/🔊 and 🪷 emoji. Lines 24 and 31 have emoji toasts. Fix: SacredIcons. The mute toggle should be the standard speaker icon.

**Sidebar (`Sidebar.tsx`)**
15. P2 — Line 297: Logout button is `text-rose-700 bg-rose-50`. Fix: tertiary text button in maroon.
16. P3 — Line 358: 🪷 decoration on the active item. Fix: a gold 2px left rule.
17. P2 — Lines 101-111: 11 of 19 menu items are Coming Soon modules. Fix: group them under a collapsed "Coming soon" heading, or hide them until launch.

**Footer (`Footer.tsx`), rendered only inside Home (`Home.tsx:539`)**
18. P2 — The footer appears only on Home, so every other page has no footer. Fix: render it in the `App.tsx` layout for all pages.
19. P1 — The footer lists 13 links to Coming-Soon modules (Divya Darshan, Pooja Services, Pilgrimage Yatras, Chakra Sanctuary, Cosmic Alignment, Temple Restoration, Satsang, State Sanctuary and others) with no "soon" marker. Fix: list live pages only.
20. P2 — It carries two different taglines: "Bridging Faith & Technology" and "Bridging Devotion and the Divine". Keep one.

**FloatingDock (`FloatingDock.tsx`)**
21. P2 — It uses `blur-2xl` and `backdrop-blur` glass. Fix: a solid parchment bar with a `#E8DFC9` top rule.
22. P3 — The desktop floating "Today's Panchang / Ask AI Guru" stack duplicates header and sidebar entries. Consider removing it on desktop.

**WelcomeFlow (`WelcomeFlow.tsx`), first visit**
23. P1 — Lines 18-46: each step has a different rainbow gradient header. On live these are purple (`from-primary`, see G1), amber→orange, **red→rose** (line 32), **emerald→teal** (line 39) and **indigo→purple** (line 46). Fix: one dark-pink `#440523` header with a gold mandala line ornament for every step.
24. P1 — Line 123: the "Next" button is `bg-gradient-to-r from-primary to-secondary`, which renders **purple** on live. Fix: flat maroon primary button.
25. P1 — Lines 23, 31, 37 and 45: the copy sells non-live features and makes unverifiable claims: "150+ sacred temples… live crowd levels… 360° virtual tours", "verified pandits… geotagged video proof", "AI-powered pilgrimage planner", "190+ spiritual texts". Fix: rewrite around the 4 live pillars with no numbers.
26. P2 — Line 86: inline Playfair `fontFamily`, plus `stone-*` greys, `rounded-xl` buttons and `bg-black/60 backdrop-blur-md`. None of these match the system.
27. P2 — First-visit overlay stack: Splash, then Welcome (z-100), then Cookie banner (z-100, overlapping), then Ishta Devata modal. That is four interruptions before any content. Fix: Splash at most once, a single 3-step welcome, and a cookie banner that does not overlap.

**SplashScreen (`SplashScreen.tsx`)**
28. P1 — Line 534: 🪔 emoji on the "Enter Sanctuary" button.
29. P1 — Line 519: the Sanskrit "तव च ईश्वरस्य च मध्ये दूरी शून्या जाता" uses Hindi "दूरी". It is not idiomatic Sanskrit and needs scholar review. One option is "त्वयि ईश्वरे च अन्तरं शून्यम्", subject to review.
30. P2 — Line 502: "Sanatana Digital Sanctuary", and the 3 custom glows (`shadow-[0_0_…]`). Fix: a calm logo reveal, no glow, and auto-dismiss after one second or so.

**CookieConsent (`CookieConsent.tsx`)**
31. P1 — Lines 32-50: there is no Decline or "Essential only" option, only Accept and Learn More. This fails privacy expectations. Fix: add "Decline non-essential".
32. P1 — Line 32: the copy has the 🪷 emoji and says "sacred platform… daily sankalpas, and authentic experience". Fix: "We use essential cookies to remember your language and preferences. Optional analytics cookies help us improve the site."

**SubscreenLoader / IshtaDevataModal (`SubscreenLoader.tsx`)**
33. P2 — Lines 18-43: the loader shows a pulsing aura, two counter-rotating rings, `backdrop-blur`, "Connecting to the Sacred…" and a deity name the visitor never chose (it defaults to index 0, Venkateswara). Fix: a quiet static lotus or medallion with "Loading…" and no deity name unless one was chosen.
34. P2 — Line 63: the picker shows only the first 9 deities with mixed photo crops, `rounded-xl` and a `backdrop-blur-sm` overlay. Fix: an IconMedallion or circular crop with equal framing, plus a "Skip" text button styled as tertiary.

**DharmaLoader (`DharmaLoader.tsx`)**
35. P2 — Lines 47-60: blur aura, two rotating rings and a glow. Callers pass hype text such as "Unrolling Celestial Scrolls…" (KnowledgeView.tsx:455) and "Connecting to Sacred Temple…" (TempleDetail.tsx:243). Fix: one static loader with plain "Loading".

**LoginModal (`LoginModal.tsx`)**
36. P1 — Line 122: 🪷 emoji in the header. Fix: SacredIcon `lotus` in an IconMedallion.
37. P2 — Line 115: a 3-stop maroon gradient header with a dot pattern; line 151 uses a `red-50` error. Fix: dark-pink flat header; error in `#8B1E1E` on `#FBF1EE`.

**PanchangModal (`PanchangModal.tsx`)**
38. P1 — Lines 67, 82 and 192 have emoji (🕉️, 🪔, and 🙏 in "Understood • Pranam 🙏"). Fix: SacredIcons. The button should say "Close".
39. P2 — Lines 148-161 use emerald, green and red text for muhurtas, and line 63 uses an amber→orange gradient medallion. Fix: brand ink with a small "favourable / avoid" tag in the badge style.

**AIGuruModal / AIGuru / DharmaGuruPanel**
40. P1 — AIGuruModal.tsx:71 and AIGuru.tsx:231 have 🪷. AIGuru.tsx:38 and 51 add "🙏" to greetings. DharmaGuruPanel.tsx:6-15 puts emoji on all 10 suggestion chips (🕉️ Vedas, 📖 Gita, 🔥 Karma, 🎆 Festivals…), and lines 169 and 180 have "Pranams! 🙏" and "✨ Try asking". Fix: text-only chips.
41. P2 — DharmaGuruPanel.tsx:136 uses an inline `Georgia` font, line 127 uses orange and line 151 uses green. AIGuru.tsx:274 has a rose badge. Fix: use system type and colours.

**DonationModal, PoojaBookingModal, DarshanBookingModal, BookingConfirmationModal**
42. P1 — DonationModal.tsx:86-148 is themed entirely in Tailwind **orange** (19 uses: `text-orange-900` title, orange buttons and orange focus). Fix: maroon and ink.
43. P2 — DarshanBookingModal.tsx:22-36 uses traffic-light green, yellow, orange and red crowd dots and heatmap. Fix: a single maroon intensity scale (4 opacities) with a text label.
44. P2 — PoojaBookingModal.tsx:252, 258, 363 and 465 use orange; line 359 uses `#4ADE80` green; line 370 has "🌐 Online (Video Call)". Fix: brand tokens and SacredIcon `globe`.

**Toast / NotificationBell**
45. P2 — Toast.tsx:14-16 uses green, red and blue toast colours. NotificationBell.tsx:15-18 uses blue, orange and green type dots. Fix: parchment toast with a maroon left rule; the error variant uses `#8B1E1E`.
46. P1 — Across the codebase, about 40 toasts start with an emoji (e.g. TempleHero.tsx:130-144, MeditationZone.tsx:222, 257 and 631, DailySadhana.tsx:74 and 91, SlokaWidget.tsx:492 and 872). Fix: strip all of them, and keep toasts to 8 words or fewer.

**SettingsView (`SettingsView.tsx`)**
47. P2 — Lines 166-168: "Danger Zone" uses `red-600`. Lines 198-199 use blue and red admin links, and line 247 uses `bg-blue-100`. Fix: brand error tone and maroon text links.
48. P2 — Logged out, `/settings` silently renders the Home page (observed on live). Fix: show a "Sign in to see your profile" state.

**ComingSoon (`ComingSoon.tsx`)**
49. P3 — It is clean and on-brand. Use it as a reference together with VedasView. Add an `OrnamentDivider` and the SacredIcon of the module.

---

## Home (`Home.tsx` and its sections)

**Structure**
50. P1 — The pillars are presented **three times**: in the hero strip (TempleHero.tsx:502-555, 3 items with "Core / Organic / Free Access"), in WhatWeOffer (5 items, 3 with "Core Pillar 3 / 1 / 2" in that order), and in TriPillarShowcase (3 large cards, each "Core Pillar"). Fix: keep **one** section, "Four ways to begin" (Paroksha Seva, Dharma Mart, Dharma Gurukul, Meditation Zone), as 4 equal SacredCards with IconMedallions and no numbering badges. Delete WhatWeOffer, or repurpose it as that section, and fold TriPillar detail into each pillar's own page.
51. P1 — About 9 of 18 Home sections promote modules that are **not live**: Featured Temples (`Home.tsx:214`, "Explore All" goes to `/temples`), Explore Poojas (255, goes to `/poojas`, with "BOOK NOW" and prices), the Yatra hub (291-355), Featured Pandits (358), Live Darshan and VR (420-432), Major Events (435), Jeernodharana upload (459), and Seva donation (512). The Daily Quest "Light Diya" (179) goes to `/chakraSanctuary`, which is Coming Soon. Fix: remove them from Home until each module is live, or gate them with `isLive()`.
52. P1 — Line 296 has "🏔️ TEERTHA YATRA PORTAL", with an emoji and ALL CAPS.
53. P2 — Line 170: the "Day N" streak pill is `emerald-50 / emerald-800`. Line 165 has an amber glow `drop-shadow-[0_0_8px…]` and line 164 a spinning dashed ring. Fix: gold badge style, static medallion.
54. P2 — Lines 160, 392 and 461 use `blur-3xl` amber blobs, and line 480 uses `bg-black/30 backdrop-blur-md` glass. Remove them.
55. P2 — Line 368: the pandit skeleton is `bg-stone-200` grey, which does not match the cream card skeletons.
56. P3 — Line 291 uses a `bg-gradient-to-b` band. Line 460 uses a 3-stop maroon gradient. Fix: flat `#440523` band.
57. P1 — Line 397: alt text "Smiling Ganesha" on a deity image is flippant. Use "Sri Ganesha". Line 406: "Kids Chanting Zone" and "Chant Now!" (i18n.ts:241, 248) have an exclamation mark. Line 402: "Bal-Vihar Interactive Portal" is jargon.

**TempleHero (`TempleHero.tsx`)**
58. P1 — Line 484: the primary CTA "Explore Now" goes to `/poojas`, which shows the **Coming Soon** page. Fix: `/paroksha-seva`, labelled "Book a seva".
59. P1 — Lines 28-66 and 371: the time-of-day switcher uses 🌅 ☀️ 🌇 🌙 emoji. The taglines (lines 33, 44, 55, 66) also start with emoji. Fix: remove the "Temple Vista" switcher entirely (it is a toy). If kept, use SacredIcons.
60. P1 — Lines 309, 339, 408, 435, 446 and 496: 🔔, 🪔, 🪷 and 🕉️ emoji in the bell and diya chips, the lotus divider and "Ask AI Guru 🕉️".
61. P1 — Lines 504-553: the pillar strip uses **#FF6B35 orange, #00C853 neon green and #7C4DFF violet**. Line 510 uses 🪔, 527 🌾 and 544 📚, with badges "Core / Organic / Free Access" in three colours. Fix: delete the strip (see 50).
62. P1 — Line 534: "Direct from farmers • Lab tested" is an unverifiable claim.
63. P2 — Lines 281-342: a CSS-drawn bell and diya with sway, ring and bloom animations, plus a gradient chain. These read as decoration toys. Fix: remove them, or replace with a single static line-art bell in the corner ornament.
64. P2 — Line 65: an `indigo-950` radial tint. Lines 287, 299, 327 and 332: multi-stop gold, orange and yellow gradients.
65. P2 — Line 352: the "Temple Vista:" pill has an "● Auto Clock" toggle (line 386). This is developer UI.
66. P3 — Line 461: "The distance between you and the Divine is now zero" is a strong theological claim. Consider "Your bridge to temples, teachers and practice, wherever you are."

**SlokaOfTheDay (`SlokaOfTheDay.tsx`)**
67. P1 — Lines 19-21: language flags 🇬🇧 and 🇮🇳, and 🔱 (Shiva's trishula) used as the "flag" for **Telugu**. A deity symbol as a language marker is inaccurate. Fix: text labels "English · हिन्दी · తెలుగు".
68. P1 — Lines 355, 360, 450, 491, 618 and 639: 🌺 deity, 📜 source, 🪕 Tanpura, 🪷 "Listen Divine Chant", ✨, 🔍 "More Renditions". Line 441 has the toast "Temple Tanpura Activated 🪕".
69. P1 — Lines 364, 508, 567, 606 and 627: **red and rose** "Master Voice (YouTube)" buttons, `from-red-600 to-rose-700`. Line 483 has `animate-pulse` with a red shadow. Fix: secondary outline button "Listen on YouTube".
70. P2 — "Supreme Consciousness" is shown as the deity for Asato Mā. Use "Upanishadic prayer". The text appends "Om Shanti Shanti Shanti" to Bṛhadāraṇyaka 1.3.28, which is not part of that verse. Note this in the source line.
71. P2 — Lines 341 and 543 use amber→orange gradient pills. "Tempo: Slow (Learn) / Normal / Fast" and "Tanpura Drone: ON" are dense controls for a Home teaser. Fix: move them to the Chanting Zone and keep the Home card to verse, meaning, source and one "Listen" button.

**WhatWeOffer (`WhatWeOffer.tsx`)**
71a. P1 — Lines 25, 35, 45, 52 and 59: 📖 🛕 🧭 👥 🌱 emoji in the medallions. Fix: SacredIcons `book`, `temple`, `compass-lotus`, `sangha` and `kalasha-sprout` in IconMedallion.
72. P1 — Lines 28, 38 and 62: "Core Pillar 3", "Core Pillar 1" and "Core Pillar 2" appear in display order 3, 1, 2, and only 3 of 5 items have badges. Badge colours are **violet #7C4DFF**, **orange #FF6B35** and **neon green #00C853** (lines 29, 39, 63). Fix: no badges (see 50).
73. P1 — Lines 52-53: "Community" goes to `/satsang` (Coming Soon). Lines 41-46 and 120: "Personal Guidance" says `/daily-sadhana` but actually opens the AI Guru modal. Fix: point it at the page it describes.
74. P2 — Line 113: a `motion.div` with onClick has no button role and no focus ring. Line 140 has a hover glow `shadow-[0_0_20px…]`. Line 141 uses `scale-115`.
75. P2 — The headline "Everything You Need for Your Spiritual Journey" is in Title Case, and the subtitle is marketing filler. Fix: sentence case, specific copy.

**TriPillarShowcase (`TriPillarShowcase.tsx`)**
76. P1 — Lines 46, 73 and 100: gradients `#FF6B35→#FFD700`, `#00C853→#1B5E20` and **`#7C4DFF→#536DFE→#448AFF` (violet to blue)**. Lines 119-121 add coloured 150px blur blobs. Line 173 has coloured glows, and lines 312 and 331-333 have coloured accent lines.
77. P1 — Lines 35-38, 50, 62-65, 77, 89-92, 104, 295 and 330-334: emoji in every feature row, card medallion and CTA (🛕📜📦🪔🌾🧪💰🎓📚🧑‍🏫📖).
78. P1 — Unverifiable claims: "100% seva proceeds support rural pujari families" (33, 38, 44), "Lab-Tested & Verified… 0% chemicals… 100% pure" (63, 69), "₹0 Middlemen" (65, 71), "verified Indian farmers… certified labs" (60), "Book verified Acharyas for college campus workshops" (87), "100% Free" (98), and "QR origin traceability" (64). Fix: remove the claims, or state them only once they are true and documented.
79. P1 — Lines 86-107: "Knowledge" pillar copy sells college sessions, live masterclasses and physical book bundles, none of which exist. Line 107 ("Book a College Session") is a dead CTA.
80. P2 — Line 227: inline Cinzel. Line 134: `animate-pulse` dots with `shadow-[0_0_8px…]`. Line 199: a spinning dashed ring.
81. P2 — Line 31 "परोक्ष सेवा" and line 58 "धर्म मार्ट (कृषक-सेतु)" transliterate "Mart" into Devanagari. Keep the Devanagari line only where it is a real Sanskrit term.

**HowItWorks (`HowItWorks.tsx`)**
82. P1 — Lines 22, 29, 36 and 43: 👤 🧭 🔖 🪷 emoji. Fix: SacredIcons in IconMedallion on the dark band.
83. P2 — Lines 33-36: the "Save & Follow" description ("Revive ancient rural temples, book campus sessions, and order…") doesn't match its title. Line 21 asks for "kuladevata", but the profile does not collect it.
84. P3 — Line 121 has a hover glow. Line 92 uses `drop-shadow-sm` on text.

**SacredShlokaBanner (`SacredShlokaBanner.tsx`)**
85. P1 — Lines 31 and 59: 🪷 emoji.
86. P2 — Line 29: glow medallion. Line 40: `drop-shadow-[0_2px_15px…]` on text, `font-serif` (Playfair) for the Devanagari.

**Section (`Section.tsx`)**
87. P1 — Line 35: the shared section header puts a 🪷 emoji next to every Home section title, so it repeats about 8 times on one page. Fix: an `OrnamentDivider` or `SectionHeading` from `sacred/`.

**FestivalCalendar (`FestivalCalendar.tsx`)**
88. P1 — Lines 57-63: weekday emoji ☀️🌙🔥🌿🔱🪷⚖️, plus lines 192, 369, 388, 424, 440 and 611 (🕉️🪔✨🔱🪔🪷). Line 504 has "Offer Pooja Today 🙏".
89. P1 — Accuracy: on 9 Dec 2026 (Amavasya) the dossier reads "Purva Bhadrapada Nakshatra". On a new moon the Moon is conjunct the Sun (Jyeshtha/Mula region in December), so this looks wrong. Verify `utils/vedicCalendar.ts` before showing nakshatra. Day 8 is labelled "MASA" (truncated). Fix the label.
90. P2 — Lines 328, 477 and 485-486 use yellow, emerald and red. There are 4 `animate-pulse`.
91. P2 — "Feed green grass or spinach to sacred cows… business prosperity" is prescriptive and outcome-promising. Soften it to "Traditionally…".

**Cards used on Home: TempleCard, PoojaCard, PanditCard, EventCard, YatraCard, LiveDarshanCard, VRDarshan, DonationCard, FeaturedYatra**
92. P1 — PanditCard shows ratings 4.7-4.9 and "30 years of Vedic experience" for seed pandits (the data comes from the API seed). This is fabricated social proof. Fix: remove the ratings, and show only verified fields once pandits are onboarded.
93. P1 — LiveDarshanCard.tsx:21-24: a **rose** "Live Aarti & Darshan" badge with `animate-ping`. The "WATCH LIVE" claim is not live. Fix: remove it from Home.
94. P2 — TempleCard.tsx:140, PoojaCard.tsx:79, YatraCard.tsx:101, PanditCard.tsx:40 and EventCard.tsx:76 have red delete or admin buttons in `red-*`. These are hidden for non-admins, but should still use brand tones.
95. P2 — Crowd labels "Medium / Very High" appear without a heading or legend on temple cards.
96. P2 — The Featured Temples carousel mixes a Hindi-only card ("श्री सोमनाथ ज्योतिर्लिंग मंदिर", "प्रभास पाटन…") with English cards in the English UI. Fix: the data needs `name_en`.
97. P2 — FeaturedYatra.tsx:29-30: "Pilgrimage of the Month" appears as both eyebrow and heading, with `animate-ping`.
98. P1 — Events data (`frontend/public/data/events.json`, `backend/database/events.json`): "Kumbh Mela — Next: 2025 at Prayagraj" is in the past (today is Dec 2026). Fix: date-driven, or remove.
99. P3 — PoojaCard "SET TASK" action is unclear. "Ask Guru" duplicates the global AI Guru.

---

## Paroksha Seva (`DivyaMarga.tsx`)

100. P1 — **"RURAL TEMPLE" badge** (line 428-430) on Kashi Vishwanath, Somnath, Kedarnath, Badrinath, Srisailam, Omkareshwar, Trimbakeshwar and Kamakhya (`public/data/remote_sevas.json`). These are among India's most famous temples. This contradicts the "forgotten rural shrines" story and is factually wrong. Fix: correct the `isRuralTemple` data, and don't show the badge until real rural partners exist.
101. P1 — Lines 244, 316 and 320-327 make claims without partnerships behind them: "Geotagged video proof", "Every booking includes… consecrated prasad", "Verified Pandits". The seed copy says "performed at the sacred Kashi Vishwanath Jyotirlinga", "The most authentic… performed only at Trimbakeshwar", and "Powerful fire ritual". Fix: describe what is actually offered, with "Temple partnership pending" where true. No superlatives.
102. P1 — Line 458: "⭐ {rating}" emoji star and seed ratings. Pandit initials avatars (line 453) for named people imply real people. Fix: remove the rating, and use a SacredIcon placeholder.
103. P1 — **My Sankalpas and the Pandit dashboard** (lines 680-900) use an old **dark emerald/teal glass theme** on the parchment page: `bg-emerald-950/40 backdrop-blur-md` (703), `text-emerald-100/50` (707), `text-teal-400` icons (695, 802), and blue, yellow and teal status chips (715-717, 805-821, 840, 899-900). The empty-state text is `text-emerald-100/40` (364, 684), which is **near-invisible**. Fix: restyle to parchment cards and a maroon progress stepper, and design the empty state.
104. P1 — Line 256: the "Temple Pandit" tab exposes the operations dashboard to the public. Line 877 reads "Upload geotagged video". Fix: hide it unless role = pandit.
105. P2 — Line 225 uses `font-sans` for the page while the cards use `font-serif`. Line 240 renders the H1 in Playfair.
106. P2 — Line 238: the eyebrow "Digital Sanctuary • Remote & Ancient Temples" is jargon. Line 236 uses `#8B2500`, which is a ninth maroon variant.
107. P2 — Line 429: the "Rural Temple" badge is green `#E8F3E8 / #2D4739`, a different style from the category badge (line 427). Use one badge style.
108. P2 — Lines 228-229 and 307 use `blur-[120px]` and `blur-[80px]` blobs.
109. P2 — Line 466: price `₹2,100` sits next to "90 MIN" in ALL CAPS. Use "90 minutes" in sentence case.
110. P3 — Line 471 uses `btn-primary` with a shine sweep. Fix: flat primary.

---

## Dharma Mart (`DharmaMart.tsx`, AIShopper, product cards)

111. P1 — Lines 238, 258-261 and 280: 🌾 🔬 🧪 🚚 emoji on the USP strip and badge.
112. P1 — Lines 246-248: the H1 "Setu Mart" uses a **neon green gradient** `from-[#00C853] via-[#2E7D32] to-primary`, where primary is purple on live, and a green underline. Line 265 colours the USP labels green (`#00C853`). Fix: ink H1 with an italic maroon second line, and a gold rule.
113. P1 — Line 240: the "Divine Marketplace" badge is `text-primary`, which renders **purple** `rgb(147,51,234)` on live (verified).
114. P1 — Lines 259-261, 281 and 346: "Lab Tested", "Satvik Certified", "100% Satvik Certified Purity", "₹0 Middleman", "Every element… is certified, lab-tested, and verified". No certification exists. Fix: remove the claims.
115. P1 — Lines 206-213 and 102-185: a particle canvas and a cursor-following blurred aura on every Mart page. This is gimmicky and costs performance. Remove both.
116. P1 — Line 220: an Unsplash stock hero at `opacity-[0.08]` with `alt="Background"`. Fix: a real product or artisan photograph, or none.
117. P2 — Product categories mix raw types ("KIT, ESSENTIAL, ACCESSORY, ECO") with curated ones ("POOJA KITS, HOMA KITS, POOJA MATERIALS"). Kit appears three ways. Fix: one taxonomy in sentence case (category source: products data and line 292).
118. P2 — Lines 388-389 show prices as "₹ 501" and "1200" without `toLocaleString('en-IN')`. Line 460 does the same.
119. P2 — Line 493: the checkout CTA "Proceed to Sankalpa" is wrong (a purchase is not a sankalpa). Use "Proceed to checkout".
120. P2 — Product copy: "Smart Puja Kit… Auto-suggested samagri" is tech jargon. "Antique Brass Ganesha Murthi" claims antiquity. Puja and Pooja are mixed.
121. P2 — Lines 426-482: the cart drawer uses `stone-*` greys, `text-primary` (purple), `hover:text-red-500` and `text-emerald-600` "Free". Fix: brand tokens.
122. P2 — Line 244: H1 at `lg:text-[9vw]` in Playfair with `leading-[0.9]`, which is oversized. Use the type scale.
123. P1 — **AIShopper.tsx** (opened from AI Guru product cards): lines 25-35 and 266 show **mojibake "??"** where emoji were corrupted (category labels, sort options and the tag prefix render as literal "??"). Lines 37-42 have gamer "rarity" labels **DIVINE / REVERED / SACRED / BLESSED** on puja items, which is disrespectful. Lines 125-136 use a dark `#0f0a05` theme with orange and purple blur blobs and a grid. Lines 26-29 use purple, indigo, teal and cyan category gradients. Lines 349-351 have 🔒🚚↩️. Fix: delete AIShopper and route to the Mart, or rebuild it as a parchment product list.
124. P2 — ProductRecommendationCard.tsx:67 and 77 use orange. SatvikTraceModal.tsx:40-93 uses 19 emerald classes plus a glow, and implies "farm traceability" that doesn't exist. Hide it.

---

## Dharma Gurukul (`KnowledgeView.tsx`)

125. P1 — Line 310: the eyebrow **"The Akashic Records"**. This is a Theosophical/New-Age term, not Sanatana Dharma. Fix: "Shastra · Itihasa · Darshana" or "Learn".
126. P1 — Lines 331-334: tab emoji 📚 🎓 🏛️ 💡. Lines 309 and 311 have 🪷.
127. P1 — Lines 137-156: course icons are emoji, some of them wrong. 🔱 (Shiva's trishula) is used for Upanishads, ⚔️ for the Mahabharata, 🏰 (a European castle) for Ancient Bharata, 👑, 🎯 for the Purusharthas, 🧠 for the Darshanas, and 🔤🔢. Fix: SacredIcons such as `palm-leaf-manuscript`, `chariot-wheel`, `temple-gopuram`, `lamp` and `lotus`, in IconMedallion.
128. P1 — Lines 137-156: course colour bars include **#1565C0 blue, #4A148C purple, #311B92 indigo, #006064/#00695C/#00838F teal, #1A237E navy and #AD1457 pink** (lines 142-163). `DIFFICULTY_COLORS` fills white text on coloured pills. Fix: one gold rule, and the difficulty shown as a text tag.
129. P1 — Lines 364-395: the "Parampara Cosmos — 3D Lineage Explorer" banner links to `/cosmos` (**Coming Soon**). It has a spinning Sudarshana chakra (line 377), a glow and a gradient-clipped title (line 380). Remove it until live.
130. P1 — Copy errors in the data: "The biggest epic ever written" (50), "Taitariya" for Taittiriya (54), "Vaimanika Shastra" (63, a 20th-century text, not a shastra alongside the Arthashastra), "Vedic Studies (अन्य वेदांग)" (78, Ayurveda, astrology and history are not Vedangas), "Vedic Formulaes" (86), "Aaratisa" (92), "Kathaas" (96), and "Swami Vivekananda to Chanakya" (156, reversed chronology).
131. P1 — Line 524: "1 texts". Pluralise.
132. P1 — Lines 340-355: "Daily Wisdom" shows a paraphrase with no verse and no source, followed by a placeholder "— Sacred Verses —" attribution (line 353). Fix: show the verse, its meaning and an exact citation (e.g. "Bhagavad Gita 2.47").
133. P2 — About 30 category rows read "Coming soon" (dead rows). Fix: collapse the unavailable categories into one "More texts are being prepared" line per section.
134. P2 — Diacritics are inconsistent: "Gītā / Rāmāyaṇa / Upaniṣad" (IAST) sit next to "Ramayana / Shiv Puran / Brihadaranyaka". Pick one scheme per surface.
135. P2 — Lines 299-301 and 370-371 use coloured blur blobs, including `bg-yellow-500/8`. Line 343 uses a gold→maroon gradient frame. Line 346 has an `animate-pulse` lotus. Line 344 has a rotating Om watermark.
136. P2 — Line 466: "Get AI Overview for Śāstra" is repeated per section, with the `cosmic-logo` icon. Fix: "Summarise this section", tertiary text button.
137. P2 — The "Spiritual Teachers" section lists Gaudiya acharyas first with 10 texts, and all other sampradayas as Coming soon. This reads as sectarian. Fix: order by tradition age, or hide until balanced.
138. P3 — Line 593: the floating DharmaGuruPanel is a second chat entry point on this page (see 40-41).

---

## Meditation Zone (`MeditationZone.tsx`)

139. P1 — Lines 66-78, the **God-wise meditation library**, use irrelevant or cartoonish emoji: 🦁 for Durga/"Shakti Mantras", 🐘 for Ganesha, 🚩 for Hanuman, 🪐 (Saturn with rings) for Shani, 🌸 for Lakshmi, 🪈 for Krishna, 🏹 for Rama, 🪕 (a banjo, not a veena) for Saraswati, 🐚, ☀️ and 🕉️. Fix: SacredIcons `trishula-crescent` (Shiva), `venu-peacock-feather` (Krishna), `kodanda` (Rama), `trishula-lotus`/`sword-lotus` (Durga), `modaka-ankusha` (Ganesha), `shankha-chakra` (Vishnu), `gada` (Hanuman), `lotus-kalasha` (Lakshmi), `surya-disc` (Surya), `veena` (Saraswati), `navagraha-shani-crow` (Shani) and `om` (universal), each in an IconMedallion in gold.
140. P1 — Line 884: "**1 tracks**" (shown 9 times on live). Line 922: "**1 sacred tracks**". Fix: `${n} ${n === 1 ? 'track' : 'tracks'}`.
141. P1 — Lines 55-64, **Purpose-based meditation**, use 🕊️ 🌙 🌅 🎯 🌿 🧘 💖 ✨, a mix of emoji styles. Fix: SacredIcons `dove-lotus` (calm), `crescent` (sleep), `sunrise-over-gopuram` (morning), `dipa-focus` (focus), `leaf` (stress), `dhyana-mudra` (inner peace), `heart-lotus` (heart) and `rays` (energy). Rename "Heart Healing" to "Emotional balance" and "Positive Energy" to "Uplift".
142. P1 — Lines 46-52 and 863: day-wise symbols 🔱🚩🐘🐚🌸🪐☀️, repeated in "Today's Divine Energy" (845, 847) and the sub-view titles (1007-1010). Lines 82-87 are festival emoji (🦁 Navratri, 🪈, 🏹, 🐘). Lines 91-96 are ambient emoji (🌊💨🌧️🐦). Lines 606-608 and 654 are timer emoji (⏹️, ▶️). Lines 668-711 are personal-space emoji (❤️🧘🔥⏳📜🎵). Section labels at lines 752, 804, 823, 837, 854, 873, 892, 911 and 931 all start with an emoji.
143. P1 — The track data (`frontend/public/data/meditation.json`) includes "Om Chant 432 Hz – Deep Healing" (pseudo-science health claim), "Hanuman Chalisa – Power Chant" (gym tone), and invented artist names ("Temple Chant Collective", "Sacred Frequencies", "Vrindavan Bhajan Group"). Fix: real attribution or "Dharma Setu recording", and no healing claims.
144. P1 — Lines 454-459: the player spins the deity image continuously, like a record. That is disrespectful to the murti. Fix: a static framed image with a slowly breathing gold ring (or nothing).
145. P2 — Line 989 makes the whole page `font-serif` (Playfair), so every label and body line is Playfair. Line 754 renders the H1 in Playfair.
146. P2 — Lines 366, 389, 513 and 652 use `text-rose-600/400` favourite hearts and `hover:bg-rose-50`. Fix: maroon filled heart.
147. P2 — Lines 455, 493 and 563 use `shadow-[0_0_50px…]` and a maroon glow, plus an animated box-shadow glow on the timer. Line 470 has an amber→`#F59E0B` progress gradient. Line 843 has a maroon gradient card with a giant emoji watermark (845).
148. P2 — Line 992-993: `BreathingOrb` plus 5 `FloatingLotus` behind the content. Remove them, or keep one static watermark.
149. P2 — Lines 46-87: unused `gradient` fields hold navy, teal, purple and pink hexes (e.g. `#1A237E`, `#4A148C`, `#880E4F`, `#2D1B4E`) and the label "Shani — Dark & Deep". This is dead data that invites misuse. Delete it.
150. P2 — Line 755: the quoted tagline "Find Peace Through Divine Sound" in Title Case inside quotation marks. Line 873: "God-Wise Meditation Library" should be "Meditation by deity".
151. P3 — Lines 938 and 952: the show-all toggle uses "↓ / ↑" arrows in the copy. Use an icon. There is also an "Evening Recommendation" eyebrow with a 🌙 emoji (804).

---

## Chanting Zone (`ChantingZone.tsx`, `SlokaWidget.tsx`, `config.ts`)

152. P1 — `config.ts:16`: the "Hanuman Mantra" card shows Devanagari "जय हनुमान" but the text "Om Hanumate Namaha". Its lines merge a nama-mantra with the first line of the Hanuman Chalisa ("Jai Hanuman Gyan Gun Sagar"). These are two different texts. Fix: separate entries with a correct Devanagari title for each.
153. P1 — Kids mode (`SlokaWidget.tsx`): lines 80, 94, 129, 253, 292, 298, 304, 1020-1033, 1049-1051, 1242, 1250 and 1267 have ⭐🏆🔥💡🔊🎉🎊✅❌✏️🔄🎵 emoji. Line 1024 has "✨ Awaken Your Inner Voice", and line 1026 has "⚡ 3-Day Streak — Keep Going!". Fix: SacredIcons. Kids copy can be warm without emoji.
154. P1 — ChantingZone.tsx:22: 🪷 in the eyebrow.
155. P2 — SlokaWidget.tsx:55, 116, 238, 271, 285, 305, 1084, 1209, 1230 and 1251 use green `#2F6B3A` / `#2F5A2A` for correct answers. That is acceptable as a muted success tone, but it should be tokenised.
156. P2 — Lines 492 and 872 have the toasts "✨ Japa Mala Completed! Earned +N Punya" and "🎉 Amazing! … +25 XP". Gamifying punya trivialises it. Fix: "Mala complete — 108 repetitions", with no points.
157. P2 — Difficulty labels Easy, Medium and Hard on mantras (e.g. "Gayatri — Hard"). Use "Short / Longer", or remove them.
158. P3 — `config.ts:13` spells "Vareniyam". The standard transliteration is "Varenyam"; the sung form can be noted separately.

---

## Daily Sadhana (`DailySadhana.tsx`)

159. P1 — **Fabricated progress for new visitors.** Line 58 has `user?.xp || 240`, line 59 `user?.currentStreak || 3`, and line 287 `dharmaCoins || 120`. Lines 154-158 mark 4 badges `earned: true` by default. On live, an anonymous first visit shows "3-day streak", "240 / 500 XP", "120 Dharma Coins" and badges "Earned". Fix: zeros and an empty state ("Start today").
160. P1 — Lines 133-145: "Divine Temple Darshan — View live morning Aarti or 360° virtual tour… Explore temples" links to Coming-Soon temples. "Proof-of-Sankalpa Remote Seva" uses an invented trademark name. Fix: link only to live pages, and use plain names.
161. P2 — Lines 25-30: rank ladder "Novice Seeker → Dharma Guardian → Enlightened Master (आत्मज्ञानी) Lv 21–50". Awarding "self-realised" by XP is inappropriate. Fix: drop the levels, or use neutral names ("Week 1, Week 2…").
162. P2 — Lines 74 and 91 have emoji toasts. Lines 77 and 94 have the copy "Vedic resonance active in your consciousness". Make it plain.
163. P3 — The layout is otherwise close to the target (Cormorant headings, parchment cards). Keep it as a reference.

---

## Vedic Scriptures (`VedasView.tsx`)

164. P3 — The page is clean: no emoji, brand palette, Cormorant headings, a proper table and mobile list, and an honest "being reviewed by a Vedic scholar" note. The emoji the owner saw here are the global Header 🔔🪔 (item 8). **Use VedasView as the reference implementation** for SectionHeading, stat grid and card.
165. P3 — Line 138: transliteration is inline after the name ("Rigveda Ṛgveda"), which screen readers and text-copy run together. Wrap it in parentheses or put it on its own line.
166. P3 — Line 15 comment uses gold `#D4AF37`. Switch to the `#E7C056` token when the tokens land.
167. P2 — The "Spiritual Trivia" aside (lines 177-180) is generic. Use a cited fact about the Vedas, or drop it.

---

## Temple detail (`TempleDetail.tsx`)

168. P1 — Lines 266-277 and 292-304: **"Change Photo" appears twice for every anonymous visitor**. This is an admin control. Fix: render it only for `role === 'admin'`.
169. P1 — Lines 214, 222, 228-229, 410, 422 and 431: 🔔, 🪔 and 🪷 emoji in the "Garbhagriha ritual" buttons, a flower emoji shower (🪷🌺🌸🌼🌹🌿), and Devanagari-heavy toasts. Line 427 has an amber→orange→amber gradient button. Fix: drop the virtual-offering toy, or restyle it as three quiet outline buttons with SacredIcons and no toasts.
170. P1 — Lines 320-345: "Official Temple Partner — Authorized by… Certificate Ref" and "🙏 N bookings completed securely" are shown from seed data. Fix: hide until real.
171. P1 — "0.2 km away from your location" (nearby list, computed at lines 119-131 and rendered via TempleCard.tsx:234). The distance is measured from *this temple*, not the user. Fix: "0.2 km from Mahakaleshwar".
172. P1 — "Back to Temples" (line 287) and "Book Darshan" on nearby cards lead to Coming-Soon pages. Line 249: the error state is a raw `text-red-600 <h2>`.
173. P1 — The pooja cards on this page show "1 PANDITS" (PoojaCard.tsx:112). Pluralise. "Rudrabhishek with Laghu Rudra… can alter the cosmic energy" and "Kaal Sarp… this pooja is essential" are fear and hype copy.
174. P2 — Line 258: the hero image is `opacity-60 mix-blend-luminosity` (desaturated). Lines 281-282 add "light ray" blur lines, and line 285 uses `bg-white/90 backdrop-blur-xl rounded-[2.5rem]` glass. Fix: a full-colour image with a dark-pink bottom scrim, and a plain white card.
175. P2 — Line 307: H1 in `font-heading` (Cinzel, all-caps style). Lines 287 and 313-314 use `text-primary`, which is purple on live. Line 306 has a **blue** admin "Edit" button.
176. P2 — Lines 328-345 use an emerald verified box with `animate-pulse`.
177. P2 — Ranakpur (a Jain temple) appears in "Nearby Sacred Sites" with the raw tag "#OTHER_MAJOR". Fix: humanise the tags and label the tradition.
178. P3 — Mahakaleshwar copy: "the only 'dakshinamurti' (south-facing) idol". The accepted phrasing is "the only south-facing (Dakshinamukhi) Jyotirlinga".

---

## Cross-cutting

**Global tokens (owner: WP1)**
- A brand token set in `@theme`: `--ds-parchment #FAF5ED`, `--ds-white #FFF`, `--ds-gold #E7C056`, `--ds-gold-ink #8C6D35`, `--ds-maroon #6B1717`, `--ds-maroon-hover #561212`, `--ds-ink #3B0F0F`, `--ds-body #5C4A3A`, `--ds-rule #E8DFC9`, `--ds-pink #440523`, `--ds-mocha #422B1C`, `--ds-success #4F6B3A`, `--ds-error #8B1E1E`. Map `primary` to maroon and `secondary` to gold-ink so that the 300 existing `*-primary` usages become correct in one change.
- Remove the chakra themes from the app root. Remove the `accent`, `lotus` and `saffron` tokens.
- Type: `--font-display: Cormorant Garamond`, `--font-body: Inter`, `--font-deva: Noto Serif Devanagari`. Delete Playfair, Cinzel, Baloo 2 and Yatra One.
- Radii: card 16px, pill 999px, input 12px. Shadows: `--ds-shadow-1: 0 1px 2px rgba(66,43,28,.06)` and `--ds-shadow-2: 0 8px 24px rgba(66,43,28,.08)`. Nothing else.
- Spacing: section `py-16` mobile / `py-24` desktop, container `max-w-6xl px-4 sm:px-6`.
- Motion: one `fade-rise` (250ms). Delete `animate-sacred-mandala`, `animate-mandala-slow/reverse`, `animate-diya-*`, `animate-bell-*`, `sacred-aura-pulse` and `btn-cyber`.
- An ESLint or Stylelint rule that bans emoji in `.tsx`/`.json` UI strings, raw `#hex` in className, and the Tailwind colour families purple, violet, indigo, blue, sky, cyan, teal, emerald, green, lime, pink, rose and fuchsia.

**Components to unify (the `sacred/` set from the icon agent)**
- `SacredIcon` + `IconMedallion` replace every emoji icon. The 12 deity icons, 8 purpose icons, 7 weekday icons, the 4-pillar icons and the utility icons (bell, diya, lotus, om, book, temple, compass, sangha, sprout, conch, shankha-chakra, gada, kodanda, venu, veena, trishula, surya, crescent) are the minimum set. That list comes from this audit.
- `SectionHeading` (eyebrow, Cormorant H2, gold `OrnamentDivider`) replaces `Section.tsx`'s 🪷 header, the 9 ad-hoc eyebrow pills and the "— WHAT WE OFFER —" rules.
- `SacredCard` (white, rule border, 16px radius, shadow-1, optional medallion) replaces `card-spiritual`, the `rounded-[2rem]`/`[2.5rem]` gradient cards, `bg-[#FFFDF9]` cards and the dark glass cards.
- `Badge` (one style: gold-ink text, parchment fill, rule border; plus a muted "error" variant) replaces the "Core Pillar", rarity, difficulty, crowd, rural, featured, "Live" and streak pills.
- `Button` (primary maroon fill, secondary maroon outline, tertiary maroon text) replaces `btn-primary` (with shine), the gradient buttons, the YouTube red, the orange donation buttons and the purple welcome button.
- `EmptyState`, `LoadingState` and `ErrorState`, one each, replace DharmaLoader's hype text, the emerald empty states and the raw red `<h2>`.
- A `pluralize(n, 'track')` helper in `utils/`.

**Copy rules**
- Sentence case for headings and buttons. Use ALL CAPS only for 12px eyebrows.
- No emoji, no exclamation marks, no "Divine/Sacred/Powerful/Ultimate/Paramount" stacked adjectives, no "100%", no "₹0 middlemen", no certifications, ratings, "verified", "geotagged" or "official partner" until each is documented, and no health or outcome promises (432 Hz, "cleanses all sins" as fact, "essential to remove obstacles").
- Pluralise every count. Format prices with `toLocaleString('en-IN')`. Use Indian English.
- One spelling list: Pooja, Paroksha Seva, Sankalpa, Shivaratri, Gita, Ramayana, Mahabharata, Upanishad, Taittiriya. Use simplified transliteration in the UI and IAST on scripture pages only. Every verse carries a source citation.
- No Hindi-only strings in the English UI. Data needs `name_en`.
- No live CTA may point to a Coming-Soon view. Add a test that fails if `onNavigate`/`href` targets a view not in `MVP_LIVE_VIEWS`.

---

## Work packages (5 parallel agents, no file in two packages)

All packages consume `frontend/src/components/sacred/*`, which belongs to the icon agent and none of these packages. WP1 lands the tokens first, but the other packages can start at the same time using token names agreed from the cross-cutting list.

**WP1 — Foundation and global chrome**
`frontend/index.html`, `src/index.css`, `src/contexts/ThemeContext.tsx`, `src/App.tsx`, `Header.tsx`, `TempleNavbar.tsx`, `Sidebar.tsx`, `FloatingDock.tsx`, `Footer.tsx`, `WelcomeFlow.tsx`, `SplashScreen.tsx`, `CookieConsent.tsx`, `SubscreenLoader.tsx`, `DharmaLoader.tsx`, `Toast.tsx`, `NotificationBell.tsx`, `LanguageSwitcher.tsx`, `LoginModal.tsx`, `ComingSoon.tsx`, `SettingsView.tsx`, `ErrorBoundary.tsx`, `src/utils/pluralize.ts` (new), and the lint config.
Items: G1–G7, 8–37, 45–49, R12–R14.

**WP2 — Home page**
`Home.tsx`, `TempleHero.tsx`, `WhatWeOffer.tsx`, `TriPillarShowcase.tsx`, `HowItWorks.tsx`, `SacredShlokaBanner.tsx`, `SlokaOfTheDay.tsx`, `Section.tsx`, `FestivalCalendar.tsx`, `PersonalizedFeed.tsx`, `LiveDarshanCard.tsx`, `VRDarshan.tsx`, `DonationCard.tsx`, `FeaturedYatra.tsx`, `CustomYatraCard.tsx`, `YatraCard.tsx`, `EventCard.tsx`, `TestimonialCard.tsx`, `CarouselSlider.tsx`, `CardAnimator.tsx`, `frontend/public/data/events.json` and `backend/database/events.json`.
Items: 50–99 (except 92, 94 and 96, which are card files in WP3).

**WP3 — Paroksha Seva, temples, poojas and bookings**
`DivyaMarga.tsx`, `TempleDetail.tsx`, `TempleCard.tsx`, `PoojaCard.tsx`, `PanditCard.tsx`, `VerifiedBadge.tsx`, `CrowdLevelIndicator.tsx`, `PoojaBookingModal.tsx`, `DarshanBookingModal.tsx`, `PanditBookingModal.tsx`, `DonationModal.tsx`, `BookingConfirmationModal.tsx`, `frontend/public/data/remote_sevas.json`, `backend/database/remote_sevas.json`, `frontend/public/data/temples.json` / pandits seed (name_en, tags, ratings), and the matching `backend/database/*` seeds.
Items: 42–44, 92, 94–96, 100–110, 168–178.

**WP4 — Practice: Meditation, Chanting, Sadhana, Panchang**
`MeditationZone.tsx`, `MeditationModal.tsx`, `ChantingZone.tsx`, `SlokaWidget.tsx`, `DailySadhana.tsx`, `PanchangModal.tsx`, `src/config.ts`, `src/utils/vedicCalendar.ts`, `frontend/public/data/meditation.json` (and its backend copy if any).
Items: 38–39, 89 (engine side; WP2 owns the FestivalCalendar display), 139–163.

**WP5 — Mart, Gurukul, Scriptures and AI Guru**
`DharmaMart.tsx`, `AIShopper.tsx`, `ProductRecommendationCard.tsx`, `SatvikTraceModal.tsx`, `KnowledgeView.tsx`, `VedasView.tsx`, `BookReader.tsx`, `BookCard.tsx`, `AIGuruModal.tsx`, `AIGuru.tsx`, `DharmaGuruPanel.tsx`, `src/data/vedas.ts`, and the products/books seed JSON in `frontend/public/data` and `backend/database`.
Items: 40–41, 111–138, 164–167.

---

### Issue counts

P1: 83 · P2: 78 · P3: 18 (179 numbered items, plus 14 release-gate rules: 11 fail, 1 passes, 2 are partial or unverified).
