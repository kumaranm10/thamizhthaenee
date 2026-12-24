# தமிழ் தேனீ · thamizhthaenee.com

Tamil letters learned through play: drag-and-drop games for children aged about 3 to 8. Same brand as the Thamizh Thaenee YouTube channel and Android app.

## Games

| Game | Path | What the child does |
|---|---|---|
| தேனீக்கு உணவு (Feed the bee) | `/games/feed-the-bee/` | Hears a vowel and drags the right letter into the honey jar |
| இரண்டு கூடுகள் (Two hives) | `/games/two-hives/` | Sorts letters into the உயிர் hive and the மெய் hive |
| எழுத்து சேர் (Make a letter) | `/games/make-a-letter/` | Drags a மெய் and an உயிர் into the bowl to make the உயிர்மெய் shown |

Every game works by dragging (finger or mouse) or by tapping a tile and then a target.

## Stack

- Astro (static pages) with plain TypeScript for the games. No framework, no tracking.
- Hosted on Cloudflare Workers static assets (`wrangler.jsonc`), custom domain thamizhthaenee.com.
- Letter data, voice clips and the Noto Sans Tamil font (OFL) come from the Flutter app repo `tamil-letter-tracing`.

## Run it

```
npm install
npm run dev      # http://localhost:4321
npm test         # letter data and உயிர்மெய் logic
npm run build    # static site in dist/
```

## Ads

Ads are off until Google AdSense approves the site. To switch them on, set these at build time:

| Variable | Value |
|---|---|
| `PUBLIC_ADSENSE_CLIENT` | `ca-pub-…` |
| `PUBLIC_AD_SLOT_TOP` | ad unit id for the top slot |
| `PUBLIC_AD_SLOT_BOTTOM` | ad unit id for the bottom slot |

Ads only ever appear at the top and bottom of a page, never inside a game, and are tagged as child-directed (see `src/components/AdSlot.astro`).

## Known gaps

- Voice clips exist for the 12 vowels and ஃ only. The 18 consonant clips are still to be recorded.
- No uyirmei (syllable) audio yet.
