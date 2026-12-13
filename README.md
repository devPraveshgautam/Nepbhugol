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

## Licence
All rights reserved, see `LICENSE`. Third-party data and libraries keep their own licences: see `THIRD-PARTY-NOTICES.md` and `LICENSES/`.
To change the licence later, replace the `LICENSE` file and the one-line header at the top of each file in `js/` and `css/`.

## Turning on ads (after Google AdSense approves your site)
Ads are off by default and nothing from an ad network loads until you switch them on.
1. Apply for Google AdSense with your own domain. The site already has About, Privacy and Contact pages.
2. After approval, open `js/ads.js` and set `enabled: true` and `client: 'ca-pub-...'` (your publisher id).
3. Create an `ads.txt` file in the site root with the line AdSense shows you.
4. Visitors in the EU/UK need a Google-certified consent message. The simplest route is to turn on "Privacy & messaging" inside AdSense, then set `ownBanner: false` in `js/ads.js`. With `ownBanner: true` the site shows its own notice and loads ads only after "Accept".
5. If you host on Cloudflare Pages or Netlify, edit `_headers` so the Content-Security-Policy also allows Google's ad domains (script-src, frame-src, img-src, connect-src for googlesyndication.com, doubleclick.net and google.com), or ads will be blocked. GitHub Pages ignores `_headers`.
6. Place ads with `NB.adSlot(containerElement, 'SLOT_ID')` from `js/ads.js` using the slot ids from your AdSense account.
The privacy page rewrites itself (adds an Advertising section) as soon as ads are enabled.
