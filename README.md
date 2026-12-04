# NaijaBite — Modern Nigerian & Afro-Fusion Kitchen

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![No build step](https://img.shields.io/badge/build-none-0a3b2a)

A responsive, multi-page website for **NaijaBite**, a restaurant in Ado Ekiti, Ekiti State, Nigeria. Guests can read the story, browse the menu, build an order in a cart, request a table through WhatsApp, and sign in or create an account.

Built with plain **HTML, CSS and vanilla JavaScript**. It is a **fully front-end project**: there is no server, no database and no backend of any kind. There are also no frameworks, no build tools and no dependencies to install.

<!-- Add a screenshot or GIF here once you have one:
![NaijaBite home page](docs/screenshots/home.png)
-->

**Live demo:** _add your link here (GitHub Pages, Netlify, etc.)_

---

## Table of contents

- [Features](#features)
- [Pages](#pages)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Customising the site](#customising-the-site)
- [Accessibility and performance](#accessibility-and-performance)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Features

- **Branded preloader** with an animated pot, a letter-by-letter wordmark and a progress bar.
- **Fully responsive** layouts for phones, tablets and desktops, with a collapsing mobile navigation menu.
- **Scroll-reveal animations** that fade content in as it enters the screen.
- **Menu page** with categories and add-to-cart buttons.
- **Shopping cart drawer** that slides in from the right. It shows a live item count and subtotal in naira (₦), and it remembers the cart between pages and visits using `localStorage`. Checkout has no backend, so it does not place a real order.
- **Table reservations** with a live booking summary. When the form is valid, a pre-filled **WhatsApp** message with the booking details is generated, so the request reaches the restaurant through WhatsApp. Nothing is stored anywhere.
- **About page** with the brand story, a looping staff photo gallery that pauses on hover, and an embedded Google Map with opening hours.
- **Login and registration pages** (interface only) with client-side validation, a show/hide password toggle and clear error feedback. No accounts are created or stored, because there is no backend.
- **Footer** with contact details, quick links, opening hours and a drifting-particles canvas effect.
- **Respects `prefers-reduced-motion`**, so animations are switched off for visitors who ask for less motion.

## Pages

| Page | File | What it does |
| --- | --- | --- |
| Home | `index.html` | Landing page, best-sellers, reservation teaser |
| About us | `about.html` | Story, timeline, staff gallery, map and hours |
| Menu | `menu.html` | Dishes by category with add-to-cart |
| Reservations | `reservation.html` | Booking form, live summary, WhatsApp confirmation |
| Login | `login.html` | Sign-in form |
| Register | `register.html` | Account creation form |

## Tech stack

- **HTML5**: semantic landmarks, ARIA labels and live regions
- **CSS3**: custom properties, Grid, Flexbox, `clamp()` fluid sizing, keyframe animations
- **Vanilla JavaScript (ES5/ES6)**: IntersectionObserver reveals, canvas particles, `localStorage` cart
- **Google Fonts**: Fraunces, Bricolage Grotesque, Figtree and Caveat

## Project structure

```text
naijabite/
├── index.html
├── about.html
├── menu.html
├── reservation.html
├── login.html
├── register.html
├── main.css            # All site styles in one file
├── app.js              # Shared: preloader, nav, scroll reveal, cart, footer particles
├── about.js            # About page: staff gallery loop
├── menu.js             # Menu page: dish list and rendering
├── reservation.js      # Reservations: live summary, validation, WhatsApp handoff
├── auth.js             # Login and register: validation and password toggle
├── images/             # Photos used across the site (.webp)
├── favicon/            # favicon.svg, favicon.ico, favicon-32.png, apple-touch-icon.png
└── README.md
```

`main.css` is organised in clearly marked sections: global styles first (variables, preloader, navbar, buttons, cart, footer), then the Menu, About, Reservations and Auth pages. Page-specific rules are scoped to a class on `<body>` (`.mn-page`, `.ab-page`, `.rs-page`, `.auth-page`), so they do not clash.

## Getting started

No installation is needed. Clone the repo and serve the folder with any static server:

```bash
git clone https://github.com/YOUR-USERNAME/naijabite.git
cd naijabite

# Option 1: Python
python3 -m http.server 8000

# Option 2: Node
npx serve .
```

Then open <http://localhost:8000>.

You can also use the **Live Server** extension in VS Code. Serving over `http://` is recommended over opening files directly, because the Google Maps embed and fonts behave more reliably that way.

## Customising the site

**Brand colours** are CSS variables at the top of `main.css`:

```css
:root {
  --nb-green: #0a3b2a;   /* deep forest green */
  --nb-gold:  #f0a81c;   /* gold accent */
  --nb-base:  #101512;   /* page background */
  --nb-chalk: #f4f8f2;   /* light text */
}
```

The light cream used on the About, Menu, Reservations and Auth pages is `#fdf3cf`.

**Business details to update** (they appear in each page's footer, and on About and Reservations):

- Address, phone numbers and email
- Opening hours
- Social links: replace the `YOUR-HANDLE` and `YOUR-PAGE` placeholders for Instagram, Facebook, X and TikTok
- WhatsApp number: used in the footer and in `reservation.js` (digits only, with country code, e.g. `234...`)

**Menu items** live in the `MENU` list in `menu.js`. Add, remove or edit dishes there.

**Photos**: the images are placeholders (see [Image credits](#image-credits)). Replace them with your own or properly licensed photos by dropping optimised `.webp` files into `images/` with the filenames the pages expect, or by changing the `src` attributes. Pages hide any image that fails to load, so a missing photo never leaves a broken-image icon.

**Checkout**: there is no backend, so the cart's Checkout button does not place an order. It dispatches a `cart:checkout` event containing the items and total, which you can listen for if you later connect your own ordering flow:

```js
document.addEventListener('cart:checkout', (e) => {
  console.log(e.detail.items, e.detail.total);
});
```

## Accessibility and performance

- Semantic HTML with one `<h1>` per page, labelled navigation, form labels and `aria-live` status messages
- Visible focus styles and keyboard-operable controls
- Reduced-motion support for all major animations
- Images use `loading="lazy"` where appropriate, and `.webp` is recommended for photos
- No external JavaScript libraries, so pages load quickly

## Roadmap

The project is front-end only for now. Possible future work:

- [ ] Replace the placeholder images with original or licensed photos
- [ ] A backend for login and registration (the forms currently validate in the browser only)
- [ ] Real checkout and order handling behind the cart's `cart:checkout` event
- [ ] Reservation storage and confirmation emails (bookings currently go via WhatsApp)
- [ ] Working password reset
- [ ] Meta descriptions and social-sharing (Open Graph) tags

## Contributing

This is a personal project, but suggestions are welcome. Open an issue to discuss a change, or fork the repo and submit a pull request.

## Image credits

The photos used on the pages were collected from the internet as **placeholders for demonstration only**. I do not own them and do not claim any rights to them, and they are **not covered by this project's licence**. If you are the owner of an image and want it removed, please open an issue and I will take it down. Anyone reusing this project should replace them with their own or properly licensed images (for example from Unsplash, Pexels or Pixabay).

---

Made by **Akinyele Ritchie**
