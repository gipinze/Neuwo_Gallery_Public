# Northline: the demo publisher, exactly as the covers draw it

Northline is fictional. Every cover in `brochure-public/web/` draws it with `kit/northline/northline.css`
(the covers load that file last, so it wins). Rebuild the films' site from the same file and the same pictures.

Reference renders: `northline/article-desktop.png` (1280x800), `northline/article-mobile.png` (390x844),
`northline/home-desktop.png` (1280x800). Their `.html` files open from disk and use only kit files.

## Fonts (all in `kit/fonts/`, no web fonts at render time)

| Role | Family in CSS | Files | Note |
|---|---|---|---|
| Logo (800), headlines (700), teaser titles, "Most read" numbers (800) | `Playfair Display` | `playfair-display-latin-700/800-normal.woff2` | @fontsource/playfair-display@5.3.0 |
| Nav (500), body, byline, labels (600), buttons (600), section headings (800) | `Inter` | `inter-latin-400/500/600/700/800-normal.woff2` | @fontsource/inter@5.3.0 |
| The ad only (Fjord & Pine, ad UI) | `Outfit` 600/700, `Noto Sans` 400/600 | `outfit-latin-*.woff2`, `noto-sans-latin-*.woff2` | Neuwo Design System fonts |

v2 (4 Dec): Northline is back on Inter + Playfair Display, as in the covers before the rework, now from local files
(npm pack, `SOURCE-northline-fonts.txt`, licences `OFL-inter.txt`, `OFL-playfair-display.txt`). `northline.css` also
keeps `Northline Serif` / `Northline Sans` as aliases pointing to the same files. Playfair Display draws old-style figures
("2030" with descending digits), an easy check that the right font loaded.

## Colours

| Token | Hex | Use |
|---|---|---|
| `--nl-bg` | `#FFFFFF` | page |
| `--nl-ink` | `#0F1720` | logo |
| `--nl-text` | `#111111` | headlines, active nav, Subscribe button bg |
| `--nl-slate` | `#5B6B7A` | logo dot, section tag (TRAVEL), "Most read" numbers, active-nav underline |
| `--nl-grey` | `#555555` | nav links |
| `--nl-muted` | `#666666` | byline, captions |
| `--nl-line` | `#E6E9ED` | body-text bars |
| `--nl-border` | `#ECEEF1` | header bottom border |
| `--nl-chrome` | `#EEF1F4` | browser bar |
| `--nl-label-bg` / `--nl-label` | `#F1F3F5` / `#6B7280` | "ADVERTISEMENT" label above every slot |

No brand cyan anywhere on Northline: cyan (`#0aa5c3`) is the ad highlight ring only.

## Header

- Logo: text `Northline.` — "Northline" in `Playfair Display` 800, 30px desktop / 24px phone, letter-spacing -0.5px,
  `#0F1720`; the final full stop in `#5B6B7A`. No image logo.
- Desktop: 66px high, padding 0 90px, gap 44px, white, 1px bottom border `#ECEEF1`.
  Nav: World · Business · Travel · Culture · Sport · Opinion (the section of the article replaces the 3rd item),
  15px Inter 500, gap 26px, `#555`; active item bold `#111` with a 2px `#5B6B7A` underline. Right: black pill "Subscribe"
  (14px Inter 600 white, padding 9px 18px, radius 20px).
- Phone: 54px high: burger (3 bars 22x2.5px) · centred logo 24px · black pill "Subscribe" 12px.

## Article layout (desktop 1280 wide)

- Columns: padding 30px 90px; article 720px; gap 60px; sidebar 320px ("Most read" list 1–5 + a picture card).
- Section tag: 12px bold uppercase, letter-spacing 1.5px, `#5B6B7A`.
- H1: `Playfair Display` 700, 38px / 1.15, letter-spacing -0.3px. Phone: 27px / 1.18.
- Byline: 26px round avatar (gradient `#F2C6A8 → #B9846A`), **Emma Lindqvist** · 3 Dec 2026 · 6 min read, 13px.
- Hero picture: a topic illustration from `kit/topics/` with `object-fit:cover`, radius 6px (phone: full bleed, radius 0).
- Body text: grey bars 11px high, radius 6px, 12px apart, `#E6E9ED` (phone and small lists: 9px bars).
- Ad slots: grey label "ADVERTISEMENT" (20px high, 9.5px bold uppercase, tracking .08em) directly above the creative;
  the creative carries a 3px `#0aa5c3` ring + soft cyan glow (that ring is the brochure's highlight, keep it in films).

## Teaser cards (homepage "Latest", "Recommended for you", feeds)

- Grid: 4 columns, gap 22px 20px (homepage); 3 columns gap 18px (recommendations); phone 2 columns gap 12px.
- Card: topic picture (150px high on the homepage, radius 6px) + title in `Playfair Display` 700 16–17px / 1.25, `#222`.
- Section heading: Inter 800 17px, 3px black rule under it.
- Phone list row: 120px picture left + serif title 16px, 1px `#EEF0F2` divider.
- Native card (Fjord & Pine): same card, picture = `creative/fp-native-image-1200x628.svg`,
  title "Soft layers for long walks: the new autumn edit", then **Sponsored** · Fjord & Pine (12px).

## Headlines used on the covers (reuse them in films)

| Section | Headline | Topic picture | URL shown |
|---|---|---|---|
| TRAVEL | Finland's lake district: a slow guide for first-timers | `lake-district` | northline.news/travel/lake-district-guide |
| CITY | Inside the plan to make the city car-free by 2030 | `car-free-street` | northline.news/city/car-free-2030 |
| CITY | City council backs the new tram line | `tram` | northline.news/city/new-tram-line |
| TRAVEL | A weekend guide to the old harbour | `harbour` | northline.news/travel/old-harbour |
| CULTURE | The street-food stalls everyone is queuing for | `food` | northline.news/culture/street-food |
| CITY | Weekend weather: rain first, then sunshine | `weather` | northline.news/city/weekend-weather |
| SPORT | Derby preview: five things to watch on Sunday | `sport` | northline.news/sport/derby-preview |
| BUSINESS | Markets rally as tech earnings beat expectations | `business` | northline.news/business/markets-rally |

## CSS

`kit/northline/northline.css` is the complete publisher style (fonts, header, article, teasers, ad label).
Minimal page skeleton:

```html
<link rel="stylesheet" href="kit/northline/northline.css">
<div class="dpage">
  <div class="dhead"><div class="logo">Northline<span>.</span></div>
    <nav><a>World</a><a>Business</a><a class="on">Travel</a><a>Culture</a><a>Sport</a><a>Opinion</a></nav>
    <div class="sub-btn">Subscribe</div></div>
  <div class="dwrap"><div class="dart"><div class="tag">TRAVEL</div>
    <h1>Finland's lake district: a slow guide for first-timers</h1>
    <div class="by"><span class="av"></span><b>Emma Lindqvist</b> · 3 Dec 2026 · 6 min read</div>
    <div class="nl-pic" style="height:300px"><img src="kit/topics/lake-district.svg"></div>
    <div class="lines"><div class="ln"></div><div class="ln" style="width:96%"></div></div></div>
  <aside><div class="side-h">Most read</div>…</aside></div></div>
```

For a full-height scrolling film page, drop the fixed `height:800px` / `844px` on `.dpage` / `.mpage`.
