# Design kit: brochure pictures, ad creatives and films

Everything used to make the brochure pages (`index.html` = Gallery, `labs.html` = Labs), so the pictures can be re-done or edited.
SVG files are the editable originals; PNG files are renders of them.

## `ad-creatives/`: the demo advertiser (Fjord & Pine, fictional) with the woman

These are the ads shown inside every unit in the films.

- `creative/`: one creative in every ad size, `fp-<size>.svg` + `.png` (2x).
  - Standard sizes: 300x250, 728x90, 300x600, 970x250, 160x600, 320x50, 320x100 and 320x480.
  - Skin pair: left = the woman, right = logo + headline + button, 400x1200 each.
  - Full screen: portrait 390x844 and landscape 1280x720.
  - Native: image 1200x628 and card 300x262.
  - Video end card: 1280x720.
  - Look: background `#080d1a`, cyan glow `#0aa5c3` top right, green glow `#8acb46` bottom left.
  - Headline "Soft layers for long walks" (Outfit 700, `#f1f5f9`); button "Shop now" (Noto Sans 600 on `#0aa5c3`).
  - The SVGs carry the photo and fonts inside them, so each file opens on its own.
- `photos/`: the source photos, `presenter-woman.webp` (the ad model) and `presenter-man.webp`.
- `brand/`: Fjord & Pine logo, both alone and with the name, for dark and light backgrounds.
- `products/`: product pictures for the shopping units (jacket, top, necklace, phone case). Names and prices are in `products.json`; `*-crop` = photo crops of the woman.
- `topics/`: article illustrations (1600x900, no text), used on the older Northline page.
- `northline/`: the fictional news site "Northline" (CSS, reference pages, `NORTHLINE-SPEC.md`), which the films are recorded on.
- `fonts/`: Inter, Playfair Display, Outfit and Noto Sans (SIL OFL licences included).

## `stills/`: the card pictures in the neuwo.ai wireframe style

- `svg/gallery/`: 26 Gallery units, editable.
- `svg/labs/`: 30 Labs units, editable.
  - Each drawing shows desktop + tablet + phone.
  - Lines use `currentColor`, so they take the text colour of the page they are placed on.
- `png-4x/`: the same at 4x (3600x1440; desktop-only formats 3056x1360) on the neuwo.ai page colour `#080d1a`, lines `#f1f5f9`.
- `neuwo-ai-originals/`: the 8 placement mockups as published on neuwo.ai/solutions/monetisation-platform/. The other drawings start from their frame, page and logo.
- The web versions used on the page are in `../img/wf/*.webp`.

## `wireframe-page/` and the films

- The films record the Northline page re-drawn in the neuwo.ai wireframe look:
  - Dark screen `#080d1a` with a teal dot grid.
  - Text shown as light bars, `#f1f5f9` at 22 % (body) / 60 % (headlines).
  - Lead picture: teal → green gradient with a white play mark. Other pictures are grey tiles (`#1b2431`).
  - The ads are untouched, so the woman stays in them.
- `gallery-d-t-m.jpg` / `labs-d-t-m.jpg`: sample frames (desktop, tablet, phone).
- The films themselves are in `../video/`, named `wf-<unit>-<d|t|m>.mp4` / `.webm`, with a poster image `.jpg`.
  - Sizes (2x retina): desktop 2732x1800, tablet 1640x2360, phone 1170x2532.
