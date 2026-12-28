# Sushi Kai · Japanese Dining — Phase 1

Responsive static website for Sushi Kai and The Bamboo Garden, Sri Lanka.

## Run locally

Open `index.html` in a browser, or serve the repository root with a static server:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Project structure

- `index.html` — home, scroll-driven particle dragon intro, menu, services, gallery and contact
- `our-story.html`, `faq.html` — dedicated story and FAQ pages
- `menu-viewer.html` — browser-based menu reader
- `intro.js`, `app.js`, `restaurant-data.js`, `styles.css` — animation, interactions, restaurant information and styling
- `assets/` — images, dragon artwork and both menus

The WhatsApp reservation flow opens a prefilled message for the selected restaurant; it does not confirm reservations. Phase 1 does not include online ordering or payments.

The Sushi Kai PDF was optimized for web transfer, preserving all 20 pages. Menu-reader page images are unchanged.

## Before commercial launch

Confirm restaurant-approved content, pricing, operating hours, image rights and contact details. See `sources.html` for content and photo references. Phase 2 can introduce ordering, payment and order management.
