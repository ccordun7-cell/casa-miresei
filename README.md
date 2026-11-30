# Casa Miresei — Bridal Atelier Website

Presentation website for **Casa Miresei**, a bridal dress atelier in Moldova.

**Live:** [casamiresei.com](https://casamiresei.com)

![Casa Miresei homepage](docs/screenshot.png)

## Features

- **Three languages:** Romanian, Russian and English, switched instantly without reloading the page
- **Dress catalog:** 8 models with a detail popup (fabric, lining, skirt, train)
- **Contact form → Telegram:** every request is delivered instantly to the atelier owner on Telegram
- **Responsive design:** tested on phone, tablet and desktop
- **Scroll animations** and a back-to-top button
- **Secure:** the Telegram bot token lives in a server-side environment variable, never in the browser

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | HTML, CSS, vanilla JavaScript (no framework) |
| Fonts | Cormorant Garamond, Jost (Google Fonts) |
| Backend | Netlify Functions (Node.js serverless) |
| Notifications | Telegram Bot API |
| Hosting | Netlify |
| Domain | Porkbun, custom DNS (A record + CNAME) |

## Project structure

```
├── index.html                        # the whole site: markup, styles, scripts
├── images/                           # hero, about and dress photos
├── netlify/functions/send-request.js # contact form → Telegram
├── netlify.toml                      # Netlify configuration
└── .env.example                      # environment variables needed
```

## How the contact form works

1. The visitor fills in the form on the site.
2. The browser sends the data to `/.netlify/functions/send-request`.
3. The function validates the fields, escapes the text and sends it to Telegram.
4. The atelier owner receives the request on her phone within seconds.

## Run locally

```bash
npm install -g netlify-cli
cp .env.example .env      # then fill in your own values
netlify dev
```

## Deploy

Connect the repository to Netlify and add these environment variables in
**Site configuration → Environment variables**:

| Variable | Description |
| --- | --- |
| `TELEGRAM_BOT_TOKEN` | Bot token from @BotFather |
| `TELEGRAM_CHAT_IDS` | Comma-separated chat IDs that receive requests |

---

Designed and developed by **Cordun Cristian** · [GitHub](https://github.com/ccordun7-cell)
