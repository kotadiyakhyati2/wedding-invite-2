# Wedding invitation (static, no build)

Files: index.html, styles.css, script.js, config.js, assets/ (fonts, photos).

## Run locally
    npx http-server invitation -p 3200 -c-1
Open http://localhost:3200 (or just deploy this folder to any static host / Vercel).

## Edit everything in config.js
- theme: "ruby" or "starlight"
- couple, events (day, time, duration), venue (name, address, mapUrl, embedUrl)
- letter text, families, closing, ui strings (English + Gujarati)
- Optional (hidden until filled): gallery, dressCode, wishes, faq, media.heroImage / openingVideo / openingPoster / music
- Personal links: ?k=<key from config.guests> or ?to=Name ; language: ?lang=gu
- Guest replies are off (replies.enabled: false).
