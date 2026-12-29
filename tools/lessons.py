"""Makes the card pictures of the 3D lessons: public/images/watch/<id>.webp (480 x 360), one step of the real board.
Build the sites first, then: python3 tools/lessons.py [science|maths|english]      needs playwright and pillow
"""
import asyncio, http.server, io, json, sys, threading, functools
from PIL import Image
from playwright.async_api import async_playwright
SITES = sys.argv[1:] or ["science", "maths", "english"]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for n, site in enumerate(SITES):
            srv = http.server.ThreadingHTTPServer(("127.0.0.1", 4600 + n), functools.partial(Quiet, directory=f"sites/{site}/dist")); threading.Thread(target=srv.serve_forever, daemon=True).start()
            for x in json.load(open(f"sites/{site}/src/data/shows.json")):
                g = await b.new_page(viewport=dict(width=1100, height=1000), device_scale_factor=1)
                await g.goto(f"http://127.0.0.1:{4600 + n}/watch/{x['id']}/"); await g.wait_for_timeout(500)
                await g.evaluate("document.querySelectorAll('header, .site-header, .back-link').forEach((x) => x.remove())")
                await g.locator("#dots button").nth(max(0, x["face"] - 1)).click(); await g.wait_for_timeout(1500)
                await g.locator("#dots button").nth(x["face"]).click(); await g.wait_for_timeout(5000)
                im = Image.open(io.BytesIO(await g.locator("#screen").screenshot())).convert("RGB"); w, h = im.size
                k = min(w / 4, h / 3); im = im.crop((int((w - 4 * k) / 2), int((h - 3 * k) / 2), int((w + 4 * k) / 2), int((h + 3 * k) / 2))).resize((480, 360), Image.LANCZOS)
                im.save(f"sites/{site}/public/images/watch/{x['id']}.webp", quality=80, method=6); await g.close()
            srv.shutdown()
        await b.close()
asyncio.run(main())
