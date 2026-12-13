# Nepbhugol: deployment notes

A static website. No build step and no server. Upload this whole folder to any static host.

## Free hosting (pick one)
- Cloudflare Pages (recommended: free, fast, and its free "Bot Fight Mode" filters bot traffic)
- Netlify, GitHub Pages or Vercel
`_headers` (security headers and CSP) works on Cloudflare Pages and Netlify.

## One-time step for the contact form (important)
The suggestion form sends mail through FormSubmit (free, no account) to the owner address set in js/pages.js (constant EMAIL).
1. Deploy the site and open the Contact page on your live domain.
2. Send one test message.
3. FormSubmit emails an activation link to that inbox. Click it once.
After that, every suggestion arrives in that inbox.
Bot filtering on the form: hidden honeypot field, minimum-time check, typed-input check, a geography
human question, spam-phrase and link filter, and a per-browser rate limit.

## Bot traffic on the site itself
A static site cannot block bots by itself. On Cloudflare (free plan) turn on Security > Bots > Bot Fight Mode.
`robots.txt` is included.

## Trivia
Live questions come from Open Trivia DB (free, no key). If it is unreachable the game falls back to a small built-in set.

## Updating
Edit files in js/ and css/. index.html loads d3, topojson and globe.gl from jsDelivr (pinned versions).
Data (countries, flags, outlines, maps) is in data/.
