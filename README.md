# Meckman Lab

**Experimental Engineering Studio**

A clean, minimalist portfolio website showcasing engineering projects that combine hardware, software, and AI technologies.

## 🚀 Live Site

Visit [meckman.org](https://meckman.org)

## 🔬 Projects Featured

The homepage is a list of project tiles, each linking to its own site (most live on a meckman.org subdomain). See `index.html` for the current list.

## 🛠 Tech Stack

- **HTML5**: semantic structure
- **CSS3**: responsive design with a clean dark aesthetic
- **Vanilla JavaScript**: interactive project expansions
- **Cloudflare Workers (static assets)**: hosting and deployment for meckman.org

## 📱 Features

- Fully responsive vertical layout
- Click-to-expand project details
- Minimalist black design with white, orange and red brand accents
- Installable as a home-screen web app (manifest plus app icons)
- Social link previews via Open Graph image
- Fast loading and mobile-optimized
- No frameworks, just pure web technologies

## 🚀 Deployment

The site is a Cloudflare Worker named `meckman-landing-page` that serves this folder as static assets (see `wrangler.toml`).

1. Make your changes and commit them to `main` on GitHub.
2. Deploy from this folder:

   ```
   npx wrangler deploy
   ```

Pushing to GitHub does not deploy on its own; run the command above.

Files listed in `.assetsignore` (internal docs, git and wrangler files) are never published. Add any new internal file there when you create it.

## 🎨 Logos

Source files are the three Meckman Lab logos (ML mark, stacked logo, horizontal wordmark). They are used as:

| File | Source | Used for |
| --- | --- | --- |
| `logo-wordmark.png` | Horizontal wordmark | Page header |
| `favicon.ico`, `favicon-32.png` | ML mark | Browser tab icon |
| `apple-touch-icon.png` (180px) | ML mark | iPhone home-screen icon |
| `app-icon.png` (512px) | ML mark | Web app manifest icon |
| `og-image.png` (1200x630) | Stacked logo | Link preview when shared |

## 📂 Project Structure

```
/
├── index.html           # Main page structure and project tiles
├── styles.css           # All styles and responsive design
├── script.js            # Interactive functionality
├── manifest.json        # Web app manifest
├── *.png, favicon.ico   # Logos and icons (see Logos above)
├── Remi.jpeg            # Remi project tile image
├── wrangler.toml        # Cloudflare Worker config
├── .assetsignore        # Files excluded from deploy
└── README.md            # This file
```

## 🎨 Design Philosophy

- **Minimalism**: content over decoration
- **Accessibility**: high contrast and readable typography
- **Performance**: lightweight and fast loading
- **Simplicity**: easy to maintain and extend

## 📄 License

© 2024 Meckman Lab. All rights reserved.
