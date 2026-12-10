# GC — Retro Web Proxy

A sleek, single-page GC portal with Games, Chat, and a browser workspace.

## Features
- Home dashboard and responsive navigation
- Games library embedded from Hypackel's public library
- GC Chat connected to the existing chat API, with EventSource and polling fallback
- Browser workspace with URL/search bar, tabs, and a proxied-browser service-worker bootstrap
- No build step; static files

## Run
Open `index.html` from a local static server or deploy the repository to Vercel.

## Browser notes
The browser uses Ultraviolet and BareMux from their public package CDN and the configured Wisp relay. Some destinations may still block proxying or embedding. Do not use this to bypass paywalls, account controls, or access restrictions.

## Chat endpoints
- `https://gc-hub-nah-53e3.vercel.app/api/chat`
- `https://gc-hub-nah-53e3.vercel.app/api/events`

## Games
- `https://hypackellite.github.io/library.html`
