# CRAV burger landing page (clone)

A plain HTML/CSS/JS rebuild of the cravburgers.shop home page, made for practice.

- `index.html`: all markup (Tailwind classes, same structure as the original)
- `css/tailwind.src.css`: design tokens, type scale, sticker and cursor styles (edit this)
- `css/tailwind.css`: compiled output (don't edit by hand)
- `js/main.js`: loader, pop-in text, peel stickers, jelly edges, eyes, plane route, juggling footer, custom cursor, page transition
- `assets/img/`: images. `burgerH.webp` and `cheese.webp` were cut out from the black-background JPGs.

GSAP 3.15, ScrollTrigger, MotionPathPlugin and Lenis load from jsDelivr, and the fonts load from Google Fonts. Both need an internet connection.

## Run

```bash
npm run serve
```

Or open `index.html` directly in a browser.

## Change styles

```bash
npm install
npm run watch:css
```

Only the home page was cloned. Links to the original's other pages (Burgers, Spices, Contact, Order Now) play the "Craving..." transition and then scroll to a matching section on this page.
