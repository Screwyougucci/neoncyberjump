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


## GC Community setup
The `/community/` preview includes email/password accounts, username profiles, a public discussion forum, one-to-one private messages, blocking, and user reports.

Before enabling accounts:
1. Create or connect the Supabase project for GC.
2. Run `supabase/migrations/001_gc_community.sql` in the Supabase SQL Editor.
3. Put the Supabase project URL and the public anon/publishable key in `supabase-config.js`.
4. In Supabase Auth, configure the allowed redirect URLs to include the GC Arcade preview domain and enable email confirmation.
5. Enable the `messages` table in Supabase Realtime only if realtime delivery is desired; the UI currently uses polling.

Never put a service-role key in browser code. The schema uses Row Level Security so only conversation members can read private messages. Forum posts are visible to signed-in members. Blocking prevents direct-message delivery. Review reports through the Supabase dashboard; do not expose report records publicly.
