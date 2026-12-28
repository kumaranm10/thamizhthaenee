# தமிழ் தேனீ · Thamizh Thaenee

Free learning sites for young children. See [AGENTS.md](AGENTS.md) for the layout and the rules.

```
npm install
npm run dev:home     # thamizhthaenee.com
npm run dev:tamil    # tamil.thamizhthaenee.com
npm run check        # tests, builds and checks everything
```

Each site is plain static files, hosted on Cloudflare Workers (`wrangler.jsonc` in its folder connects its domain).

| Site | Build command | Deploy command |
|---|---|---|
| home | `npm run build:home` | `npx wrangler deploy -c sites/home/wrangler.jsonc` |
| tamil | `npm run build:tamil` | `npx wrangler deploy -c sites/tamil/wrangler.jsonc` |

## Under construction page

`soon/` is one plain page on Cloudflare Workers (`thaenee-soon`) that shows "under construction" on all five addresses and `www`. Change the texts in `soon/build.mjs`, then run `node soon/build.mjs`. When a real site is published, its address moves from this Worker to the site's own Worker. It was uploaded by hand in the Cloudflare dashboard on 28 December 2026 (Workers & Pages, `thaenee-soon`), so a push does not change it. Never run `wrangler deploy` for `soon/` after a real site is published without first removing that address from `soon/wrangler.jsonc`: it would take the address back.
