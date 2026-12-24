# Release: 1 January 2027

## Before
- [ ] Kumaran: listen to the 18 மெய் voices (ந்/ண்/ன், ல்/ள்/ழ், ர்/ற் above all)
- [ ] Kumaran: play all five games on a real iPhone and a real Android phone
- [ ] Kumaran: create github.com/kumaranm10/thamizhthaenee (Public, empty)
- [ ] Push `main`; CI (tests and build) is green
- [ ] Kumaran: Cloudflare > Workers & Pages > Create > import the repo
      (build `npm run build`, deploy `npx wrangler deploy`). `wrangler.jsonc` connects the domain.

## On the live site
- [ ] https://thamizhthaenee.com opens with a padlock; a wrong address shows the lost bee
- [ ] Each game starts, speaks and finishes; the pantry keeps its jars after a reload
- [ ] A WhatsApp share shows the picture
- [ ] Submit /sitemap.xml in Google Search Console

## After
- Ads: apply to AdSense once the site is live. Ad slots stay off until the three `PUBLIC_AD*`
  build variables are set. Home and other content pages only; game and study pages never have them.
- To undo a bad release: Cloudflare > the Worker > Deployments > roll back.
