#!/usr/bin/env python3
"""Phase 0 real-browser playtest v2.
Patchright's evaluate runs in an isolated world, so Game API calls go through
injected <script> probes that run in the page's main world and write JSON into
a DOM node. DOM reads use evaluate directly (DOM is shared across worlds)."""
import json, os
from patchright.sync_api import sync_playwright

URL = "http://127.0.0.1:8902/index.html"
OUT = "/home/hatch/workspace/john-titor-restart/playtest-shots"
os.makedirs(OUT, exist_ok=True)
report = {"console_errors": [], "page_errors": [], "steps": []}

def step(name, **kw):
    report["steps"].append({"step": name, **kw})
    print(name, kw, flush=True)

def js(page, expr):
    """Run expr in the page main world; expr must be an expression returning a JSON-able value."""
    page.add_script_tag(content=(
        "try { var __r = (" + expr + ")(); "
        "var __el = document.getElementById('__probe') || document.body.appendChild(document.createElement('div')); "
        "__el.id = '__probe'; __el.textContent = JSON.stringify(__r); } "
        "catch(e) { var __el2 = document.getElementById('__probe') || document.body.appendChild(document.createElement('div')); "
        "__el2.id='__probe'; __el2.textContent = JSON.stringify({__error: String(e)}); }"
    ))
    raw = page.text_content("#__probe")
    return json.loads(raw)

with sync_playwright() as p:
    browser = p.chromium.launch(args=["--no-proxy-server", "--autoplay-policy=no-user-gesture-required"])
    page = browser.new_page(viewport={"width": 1280, "height": 800})
    page.on("console", lambda m: report["console_errors"].append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: report["page_errors"].append(str(e)))
    page.on("response", lambda r: report["console_errors"].append(f"HTTP {r.status} {r.url}") if r.status >= 400 else None)

    page.goto(URL)
    page.wait_for_timeout(2500)
    step("boot", game_type=js(page, "() => typeof window.Game"),
         dialog=page.inner_text("#dialogBox")[:80])
    vis0 = page.evaluate("() => Array.from(document.querySelectorAll('#shop .shopItem')).filter(e => e.style.display !== 'none').length")
    tot0 = page.evaluate("() => document.querySelectorAll('#shop .shopItem').length")
    ttl0 = page.evaluate("() => document.querySelector('.overlay').className + '/' + document.querySelector('.overlay').style.display")
    step("reveal_at_start", items_total=tot0, items_visible=vis0, only_starter_visible=(vis0 == 1), title_card=ttl0)
    page.screenshot(path=f"{OUT}/01-title.png")

    page.click(".overlay")  # title card: click to begin (starts the intro)
    page.wait_for_timeout(500)
    texts = []
    for i in range(16):
        t = page.inner_text("#dialogText").strip()
        if t and (not texts or texts[-1] != t):
            texts.append(t[:90])
        page.click("#dialogBox")
        page.wait_for_timeout(420)
    step("intro_dialog", lines_captured=len(texts), last=texts[-1] if texts else None)
    page.screenshot(path=f"{OUT}/02-after-intro.png")

    before = js(page, "() => ({rp: Game.state.rp, rate: Game.state.ratePerSec})")
    js(page, "() => { for (let i=0;i<5;i++) Game.clickComputer(); return true; }")
    page.wait_for_timeout(2200)
    after = js(page, "() => ({rp: Game.state.rp, rate: Game.state.ratePerSec, started: Game.state.computerStarted})")
    step("click_and_passive", before=before, after=after,
         passive_ok=isinstance(after.get("rp"), (int, float)) and after["rp"] > before["rp"] + 5)

    js(page, "() => { Game.state.rp = 5000; Game.saveGame(); return true; }")
    page.wait_for_timeout(600)
    icons_len = page.evaluate("() => document.getElementById('shop').innerHTML.length")
    step("shop_icons", icons_html_len=icons_len)
    page.screenshot(path=f"{OUT}/03-shop.png")

    bought = js(page, "() => Game.buyFacility('lab')")
    st = js(page, "() => ({rp: Game.state.rp, rate: Game.state.ratePerSec, owned: Game.state.facilitiesOwned, bg: Game.state.currentBgId})")
    step("buy_lab", returned=bought, state=st)
    page.wait_for_timeout(800)
    page.screenshot(path=f"{OUT}/04-after-lab.png")

    t1 = js(page, "() => Game.buyTech('tech1')")
    dup = js(page, "() => Game.buyTech('tech1')")
    poor = js(page, "() => { var r = Game.state.rp; Game.state.rp = 0; var res = Game.buyFacility('cern'); Game.state.rp = r; return res; }")
    st2 = js(page, "() => ({techs: Game.state.techsResearched, rate: Game.state.ratePerSec})")
    step("tech_and_guards", tech_buy=t1, duplicate_rejected=(dup is False), unaffordable_rejected=(poor is False), state=st2)

    page.click("#menuBtn"); page.wait_for_timeout(200)
    page.click("#saveCodeBtn")
    page.wait_for_timeout(700)
    code = page.evaluate("() => { const ta = document.querySelector('textarea'); return ta ? ta.value : null; }")
    step("save_code_ui", has_code=bool(code), prefix=(code or "")[:4], length=len(code or ""))
    page.screenshot(path=f"{OUT}/06-save-code.png")
    page.evaluate("() => { document.querySelectorAll('button').forEach(b => { if (/close|ok|done/i.test(b.textContent)) b.click(); }); }")
    page.wait_for_timeout(400)

    saved_rp = js(page, "() => Game.state.rp")
    js(page, "() => { Game.state.rp = 1; Game.saveGame(); return true; }")
    ok_import = js(page, "(code) => Game.importSaveCode(code)", ) if False else None
    # importSaveCode needs the code argument inside the main world: stash it on window via DOM dataset
    page.evaluate("(c) => { document.body.dataset.jtcode = c; }", code)
    ok_import = js(page, "() => Game.importSaveCode(document.body.dataset.jtcode)")
    restored = js(page, "() => Game.state.rp")
    step("save_code_roundtrip", import_ok=ok_import, rp_before=round(saved_rp, 2), rp_restored=restored)

    page.reload()
    page.wait_for_timeout(2200)
    persisted = js(page, "() => ({rp: Game.state.rp, owned: Game.state.facilitiesOwned, techs: Game.state.techsResearched})")
    step("reload_persistence", state=persisted,
         rp_close=isinstance(persisted.get("rp"), (int, float)) and abs(persisted["rp"] - saved_rp) < 60)
    page.screenshot(path=f"{OUT}/07-after-reload.png")

    # home upgrade line: SPECS opens the panel; two upgrades land (Lv1 -> Lv3)
    js(page, "() => { Game.state.rp = 500; Game.saveGame(); return Game.state.rp; }")
    page.wait_for_timeout(400)
    page.click(".specBtn"); page.wait_for_timeout(500)
    panel = page.evaluate("() => document.querySelector('.overlay').className")
    page.screenshot(path=f"{OUT}/08-home-upgrade.png")
    page.click(".upgradeBtn"); page.wait_for_timeout(400)
    page.click(".upgradeBtn"); page.wait_for_timeout(400)
    home = js(page, "() => ({level: Game.state.homeLevel, rate: Game.state.ratePerSec})")
    step("home_upgrade", panel=panel, state=home,
         ok=(home.get("level") == 3 and home.get("rate", 0) >= 4))
    page.click(".overlay"); page.wait_for_timeout(300)

    # reset regression: Reset save must zero the game and survive the reload
    # (beforeunload used to write the old state back over the cleared save).
    page.click("#menuBtn"); page.wait_for_timeout(200)
    page.click("#resetSave")
    page.wait_for_timeout(2500)
    after_reset = js(page, "() => ({rp: Game.state.rp, rate: Game.state.ratePerSec, owned: Game.state.facilitiesOwned, techs: Game.state.techsResearched, scenes: Game.state.scenesSeen})")
    stored = page.evaluate("() => localStorage.getItem('johnTitorPhase0SaveV1')")
    title_after_reset = page.evaluate("() => document.querySelector('.overlay').className")
    step("reset_save", title_card_back=("titleMode" in str(title_after_reset)), state=after_reset,
         cleared=(after_reset["rp"] < 1 and after_reset["rate"] == 0 and after_reset["techs"] == [] and after_reset["scenes"] == []),
         stored_rp=(json.loads(stored)["rp"] if stored else None))
    browser.close()

step("errors_summary", console_errors=report["console_errors"][:15], page_errors=report["page_errors"])
with open(f"{OUT}/report.json", "w") as f:
    json.dump(report, f, ensure_ascii=False, indent=1)
print("DONE")
