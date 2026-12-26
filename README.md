# GC — Retro Web Proxy

A sleek, single-page GC portal with Games, Chat, and a browser workspace.

## Features
- Home dashboard and responsive navigation
- Searchable GC Arcade with 127 Hypackel-hosted entries and the imported Hassan's Arcade page from `somecoolgames`
- GC Chat connected to the existing chat API, with EventSource and polling fallback
- Browser workspace with URL/search bar, tabs, and a proxied-browser service-worker bootstrap
- No build step; static files

## Game assets

Hypackel game files continue loading from `hypackellite.github.io`. The full 127-game asset set is about 2.9 GB and is not copied into this repository. `games/hassan-arcade.html` is copied from this account's `somecoolgames` repository; that page still links to the external game hosts it originally used.

## Run
Open `index.html` from a local static server or deploy the repository to Vercel.

## Browser notes
The browser uses Ultraviolet and BareMux from their public package CDN and the configured Wisp relay. Some destinations may still block proxying or embedding. Do not use this to bypass paywalls, account controls, or access restrictions.

## Chat endpoints
- `https://gc-hub-nah-53e3.vercel.app/api/chat`
- `https://gc-hub-nah-53e3.vercel.app/api/events`

## Games
- `https://hypackellite.github.io/library.html`
