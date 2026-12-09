#!/usr/bin/env python3
"""Screenshot invitation previews served at http://localhost:8765/<name>.html

usage: shoot.py SHOTS_DIR NAME [NAME ...]      e.g. shoot.py shots orig new

Captures: <name>-intro.png, <name>-opening.png, <name>-hero.png, and one image per
section (<name>-sec<N>.png). Clicks the intro gate and any lamp/reveal button found.
Edit GATE / REVEAL selectors for themes that use different class names.
"""
import os, sys
from playwright.sync_api import sync_playwright

GATE = ".gate, .intro-btn, [data-open]"
REVEAL = ".lamp-btn, .reveal-btn, [data-reveal]"

out, names = sys.argv[1], sys.argv[2:]
os.makedirs(out, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    for name in names:
        pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        pg.on("pageerror", lambda e: print("pageerror:", e))
        pg.goto(f"http://localhost:8765/{name}.html"); pg.wait_for_timeout(1500)
        pg.screenshot(path=f"{out}/{name}-intro.png")
        if pg.query_selector(GATE):
            pg.eval_on_selector(GATE, "e => e.click()"); pg.wait_for_timeout(700)
            pg.screenshot(path=f"{out}/{name}-opening.png"); pg.wait_for_timeout(3500)
        pg.evaluate("document.getElementById('intro') && (document.getElementById('intro').innerHTML='')")
        pg.screenshot(path=f"{out}/{name}-hero.png")
        for el in pg.query_selector_all(REVEAL):
            el.evaluate("e => e.click()")
        pg.wait_for_timeout(2500)
        for i, sec in enumerate(pg.query_selector_all("#app > section")):
            sec.screenshot(path=f"{out}/{name}-sec{i}.png")
        pg.close()
    b.close()
print("done")
