# Release: 1 January 2027

Kumaran's decision of 30 December 2026: Maths, Science, English and the front page go first; Tamil shows "Coming soon" until he says "publish Tamil". Then set its status to "open" in `packages/catalog/index.ts` and import `thaenee-tamil` in Cloudflare.

## Before
- [ ] Kumaran: listen to the 18 மெய் voices (ந்/ண்/ன், ல்/ள்/ழ், ர்/ற் above all)
- [ ] Kumaran: play all the games (6 Tamil, 32 English, 28 Maths) on a real iPhone and a real Android phone
- [x] Kumaran: create github.com/kumaranm10/thamizhthaenee (Public, empty)
- [ ] Kumaran: listen to the English and Maths voices; a computer voice made them
- [ ] Kumaran: read the three `/parents/` articles; they speak in his site's name
- [ ] Kumaran: read the new English content (`sites/english/src/data/*.json`) and the AEIS page `/aeis/`
- [ ] Kumaran: read the new Maths words: topic pages, the 16 word problems (`sites/maths/src/data/stories.json`) and the P2 path; the Tamil words தேடு, பகிர், மேலே செல், முழுத் திரை, எல்லாப் பக்கங்களும்
- [ ] Push `main`; CI (tests and build) is green
- [ ] Kumaran: Cloudflare > Workers & Pages > Create > import the repo, four times (settings in README.md):
      `thaenee-tamil`, `thaenee-english`, `thaenee-maths`, `thaenee-science`, and `thaenee-home` last, because it links to the others. Each connects its own domain.
- [ ] Cloudflare > the domain > check that "Block AI bots" is off, or AI assistants can't read the sites

## On the live site
- [ ] https://thamizhthaenee.com and https://tamil.thamizhthaenee.com open with a padlock; a wrong address shows the lost bee
- [ ] The Tamil cell on the front page opens the Tamil site; "எல்லாப் பாடங்களும்" comes back
- [ ] Each game starts, speaks and finishes; the pantry keeps its jars after a reload
- [ ] A WhatsApp share shows the picture
- [ ] Google Search Console and Bing Webmaster Tools: add the site, submit the five /sitemap.xml files (tamil., english., maths., science. and the front page), request indexing of the five home pages
- [ ] Cloudflare > Caching > Configuration > Crawler Hints on: it tells Bing about new and changed pages (IndexNow)
- [ ] Put the site link in the @thamizhthaenee channel profile and video descriptions

## After
- No ads on any page. A "Support us" link comes only after Kumaran has a support page.
- To undo a bad release: Cloudflare > the Worker > Deployments > roll back.

## Still open

- [x] Contact email: Kumaran's choice of 30 Dec 2026, in `CONTACT_EMAIL` in `packages/catalog/index.ts`
- [ ] On the live site: the email on /contact/ shows and opens a new mail (Cloudflare may hide addresses with its own script)
- [ ] Kumaran: read and approve About, Contact, Terms and Privacy (`sites/home/src/pages/`)
- [ ] Kumaran: read and approve the Science words (`sites/science/src/data/shows.json`, `quiz.json`, `topics.ts`)
- [ ] Kumaran: approve the workbook texts (free to use, no credit needed)
- [ ] Cloudflare: "Always Use HTTPS" on for the domain
