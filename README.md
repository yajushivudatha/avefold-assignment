# Yajushi Vudatha Portfolio

A responsive, single-page engineering profile built with HTML, CSS, and vanilla JavaScript. The design pairs a luminous geometric illustration with an accessible light/dark interface.

## Features

- Personal profile with professional role and three technical skills
- Light/dark toggle that remembers your preference
- Interactive skill cards with descriptions
- Subtle pointer-responsive artwork and reduced-motion support
- Responsive layouts for desktop and mobile
- Self-contained page with no external dependencies

## Run locally

Open `index.html` in any modern browser. No installation or build step is required.

For a local HTTP preview, run the following from the project directory if Python is installed.

```sh
python3 -m http.server 8000
```

Then visit [localhost:8000](http://localhost:8000).

## Test

With Node.js 18 or newer installed, run the JavaScript interaction tests.

```sh
node --test tests/profile.test.cjs
```

The tests cover theme persistence, unavailable browser storage, skill selection, pointer effects, and required page content. They use a simulated DOM. Also check the page in a browser at desktop and mobile widths.

## Customize

All page markup, styles, artwork, and scripts are in `index.html`. Edit the profile text and email link in the header section, and update the skill buttons and `skillDetails` array together. Theme colors are defined in the CSS custom properties under `:root` and `[data-theme="light"]`.

## Publish with GitHub Pages

In the repository settings, open **Pages**, choose **Deploy from a branch**, and select the `main` branch with the `/ (root)` folder. GitHub will display the site URL after deployment.
