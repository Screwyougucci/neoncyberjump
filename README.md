# GC — Retro Web Proxy

A sleek, single-page GC portal with Games, Chat, and a browser workspace.

## Features
- Home dashboard and responsive navigation
- Searchable GC Arcade with 127 Hypackel entries and 107 individually listed games from `somecoolgames`
- GC Chat connected to the existing chat API, with EventSource and polling fallback
- Browser workspace with URL/search bar, tabs, and a proxied-browser service-worker bootstrap
- No build step; static files

## Game assets

Hypackel game files continue loading from `hypackellite.github.io`. The full 127-game asset set is about 2.9 GB and is not copied into this repository. The `somecoolgames` repository contains a games directory page, not standalone game files; its 107 game cards are listed individually and open their original hosted URLs.

## Run
Open `index.html` from a local static server or deploy the repository to Vercel. To host the full Hypackel game files from this Windows PC, run `run-local.ps1`; it will sparse-clone the Hypackel `files/` directory under `%LOCALAPPDATA%\hypackellite.github.io` (about 2.9 GB, outside the synced repo) and serve this site on `http://127.0.0.1:8787` while serving game files on a separate local port. The Vercel chat and proxy services remain remote.

## Browser notes
The browser uses Ultraviolet and BareMux from their public package CDN and the configured Wisp relay. Some destinations may still block proxying or embedding. Do not use this to bypass paywalls, account controls, or access restrictions.

## Chat endpoints
- `https://gc-hub-nah-53e3.vercel.app/api/chat`
- `https://gc-hub-nah-53e3.vercel.app/api/events`

## Games
- `https://hypackellite.github.io/library.html`
