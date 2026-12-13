/*
 script.js — UI layer.
 Dialog scene player (data-driven, from SCENES in data.js), shop panel
 (facilities + research, always visible with owned / affordable / locked
 states), character portrait layer using the transparent still (.webp,
 RGBA) + talking (.webm, VP9 alpha) heads, DOM token HUD, and the gear
 menu holding the save-code controls. Browsers without VP9-alpha support
 (Safari) fall back to the still head.
*/
"use strict";

var dialogBox = document.getElementById("dialogBox");
var dialogText = document.getElementById("dialogText");
var nameplate = document.getElementById("nameplate");
var overlay = document.querySelector(".overlay");
var facilityList = document.getElementById("facilityList");
var techGrid = document.getElementById("techGrid");
var charLayer = document.getElementById("charLayer");
var charImg = document.getElementById("charImg");
var charVideo = document.getElementById("charVideo");
var johnVoice = document.getElementById("johnVoice");
var hudPill = document.getElementById("hudPill");
var hudRate = document.getElementById("hudRate");
var hudCount = document.getElementById("hudCount");
var menuBtn = document.getElementById("menuBtn");
var menuPop = document.getElementById("menuPop");

var dialog = { sceneId: null, lines: [], index: 0, active: false };
var facilityEls = {}; // id -> item element
var techEls = {};
// Progressive reveal (Joey, 2026-12-12): shop items stay hidden until they
// become available (owned / researched / affordable). Once revealed in a
// session an item stays visible even if the balance later drops below cost.
var revealedFac = {};
var revealedTech = {};
var researchHeader = document.querySelector("#shop h4.shopSecond");
var pendingScene = null;

/***************** PORTRAIT ***************/
function showPortrait(charId, talking) {
  if (!charId || !CHARACTERS[charId]) {
    charLayer.style.display = "none";
    stopJohnVoice();
    return;
  }
  var c = CHARACTERS[charId];
  charLayer.style.display = "block";
  var webmAlphaOK = charVideo.canPlayType('video/webm; codecs="vp9"') !== "";
  if (talking && c.talking && webmAlphaOK) {
    charImg.style.display = "none";
    charVideo.poster = c.head;
    charVideo.style.display = "block";
    if (charVideo.getAttribute("src") !== c.talking) {
      charVideo.setAttribute("src", c.talking);
    }
    charVideo.play().catch(function () { /* autoplay policies: still shows via poster */ });
  } else {
    charVideo.pause();
    charVideo.style.display = "none";
    charImg.src = c.head;
    charImg.style.display = "block";
  }
  if (charId === "john") { startJohnVoice(); } else { stopJohnVoice(); }
}

function startJohnVoice() {
  if (!johnVoice) return;
  johnVoice.volume = 0.4;
  johnVoice.play().catch(function () { /* needs a user gesture first; dialog clicks count */ });
}
function stopJohnVoice() {
  if (!johnVoice) return;
  johnVoice.pause();
}

/***************** DIALOG ***************/
// Scene line texts carry a "Name: " prefix from the 2015 script; the
// nameplate shows the speaker now, so strip the prefix for char lines.
function stripSpeakerPrefix(text, charId) {
  var c = CHARACTERS[charId];
  if (!c) return text;
  var prefixes = [c.name + ": ", c.name.split(" ")[0] + ": "];
  for (var i = 0; i < prefixes.length; i++) {
    if (text.indexOf(prefixes[i]) === 0) return text.slice(prefixes[i].length);
  }
  return text;
}

function setDialog(text, charId) {
  var isNarration = !text || text.charAt(0) === "(";
  dialogText.textContent = text || "";
  // Speech-bubble dialog: tail only when a character is speaking, and the
  // bubble hides entirely when there is nothing to say (post-intro).
  dialogBox.classList.toggle("narration", !charId || isNarration);
  dialogBox.classList.remove("tint-john", "tint-amelia", "tint-you");
  dialogBox.classList.add("tint-" + (charId || "you"));
  var introDone = Game.state.scenesSeen.indexOf("intro") !== -1;
  dialogBox.style.display = (text || !introDone) ? "block" : "none";
  if (charId && CHARACTERS[charId] && !isNarration) {
    nameplate.textContent = CHARACTERS[charId].name.toUpperCase();
    nameplate.style.display = "block";
  } else {
    nameplate.style.display = "none";
  }
}

function playScene(sceneId) {
  var lines = SCENES[sceneId];
  if (!lines) return;
  dialog = { sceneId: sceneId, lines: lines, index: 0, active: true };
  if (Game.state.scenesSeen.indexOf(sceneId) === -1) {
    Game.state.scenesSeen.push(sceneId);
  }
  showLine();
}

function showLine() {
  var line = dialog.lines[dialog.index];
  if (!line) { endScene(); return; }
  setDialog(stripSpeakerPrefix(line.text, line.char), line.char);
  showPortrait(line.char, true);
}

function endScene() {
  var finished = dialog.sceneId;
  dialog = { sceneId: null, lines: [], index: 0, active: false };
  showPortrait(null, false);
  setDialog("", null);
  if (finished === "endingTimeTravel") { showEndingCredits(); }
  Game.saveGame();
}

dialogBox.addEventListener("click", function () {
  pauseOverlayVideos();
  overlay.style.display = "none";
  document.body.classList.remove("titleUp");
  overlay.classList.remove("cardMode", "techMode", "endMode", "homeMode");
  stopOverlayAudio();
  if (pendingScene && !dialog.active) {
    var s = pendingScene; pendingScene = null;
    playScene(s);
    return;
  }
  if (!dialog.active) {
    // First click begins the game (intro plays once per save).
    if (Game.state.scenesSeen.indexOf("intro") === -1) { playScene("intro"); }
    return;
  }
  dialog.index += 1;
  if (dialog.index >= dialog.lines.length) { endScene(); } else { showLine(); }
});

/***************** OVERLAY ***************/
var overlayAudio = null;
function stopOverlayAudio() {
  if (overlayAudio) { overlayAudio.pause(); overlayAudio = null; }
}
/* Every overlay shower goes through here so mode classes never leak from
   one card to the next (the left-docked homeMode once dragged the tech
   card to the left with it). */
function setOverlayMode() {
  pauseOverlayVideos();
  overlay.classList.remove("titleMode", "cardMode", "techMode", "endMode", "homeMode", "stageMode");
  for (var i = 0; i < arguments.length; i++) { overlay.classList.add(arguments[i]); }
}
function pauseOverlayVideos() {
  var vids = overlay.querySelectorAll("video");
  for (var i = 0; i < vids.length; i++) { vids[i].pause(); }
}

/***************** BACKGROUND MUSIC ***************/
/* The game's one music track (openingMenu.wav, ~48s) loops as BGM. Browsers
   block audio before the first user gesture, so it starts on the first
   pointer down \u2014 which is also the title-screen click that begins the game.
   The ending card plays the same track once through its own player, so BGM
   stays out of the way while that card is up. */
var bgm = null;
function startBgm() {
  if (overlay.classList.contains("endMode")) { return; }
  if (!bgm) {
    bgm = new Audio("./voices/openingMenu.wav");
    bgm.loop = true;
    bgm.volume = 0.35;
  }
  if (bgm.paused) { bgm.play().catch(function () { }); }
}
function stopBgm() { if (bgm) { bgm.pause(); } }
document.addEventListener("pointerdown", startBgm);
overlay.addEventListener("click", function () {
  var wasTitle = overlay.classList.contains("titleMode");
  pauseOverlayVideos();
  overlay.style.display = "none";
  overlay.classList.remove("titleMode", "cardMode", "techMode", "endMode", "homeMode");
  stopOverlayAudio();
  if (wasTitle) {
    document.body.classList.remove("titleUp");
    if (Game.state.scenesSeen.indexOf("intro") === -1) { playScene("intro"); }
  }
});

function showTechOverlay(tech) {
  setOverlayMode("cardMode", "techMode");
  overlay.innerHTML = "";
  var cols = document.createElement("div"); cols.className = "cols";
  var tile = document.createElement("div"); tile.className = "iconTile";
  var img = document.createElement("img"); img.src = tech.icon; img.alt = "";
  var stamp = document.createElement("div"); stamp.className = "stamp"; stamp.textContent = "RESEARCHED";
  tile.appendChild(img); tile.appendChild(stamp);
  var body = document.createElement("div");
  var h = document.createElement("h3"); h.textContent = tech.name;
  var badges = document.createElement("div"); badges.className = "badges";
  var b1 = document.createElement("span"); b1.className = "badge track";
  b1.textContent = tech.track.toUpperCase() + " TRACK";
  var b2 = document.createElement("span"); b2.className = "badge rate";
  b2.textContent = "+" + tech.ratePerSec.toFixed(2) + " TOKENS / SEC";
  badges.appendChild(b1); badges.appendChild(b2);
  var lore = document.createElement("p"); lore.className = "lore"; lore.innerHTML = tech.description;
  body.appendChild(h); body.appendChild(badges); body.appendChild(lore);
  cols.appendChild(tile); cols.appendChild(body);
  var foot = document.createElement("div"); foot.className = "foot";
  var paid = document.createElement("div"); paid.className = "paid";
  paid.textContent = "\u2713 " + tech.cost + " TOKENS SPENT";
  var close = document.createElement("div"); close.className = "close";
  close.textContent = "CLICK ANYWHERE TO CLOSE";
  foot.appendChild(paid); foot.appendChild(close);
  overlay.appendChild(cols); overlay.appendChild(foot);
  if (tech.voice) {
    overlayAudio = new Audio(tech.voice);
    overlayAudio.play().catch(function () { });
  }
  overlay.style.display = "block";
}

/***************** SAVE CODE (generate / read back) ***************/
function showSaveCodePanel(mode) {
  setOverlayMode();
  overlay.innerHTML = "";
  var h = document.createElement("h3");
  var ta = document.createElement("textarea");
  ta.style.width = "85%"; ta.style.height = "110px";
  ta.style.display = "block"; ta.style.margin = "10px auto";
  var p = document.createElement("p");
  // Clicks inside the panel must not fall through to the overlay's dismiss handler.
  ta.addEventListener("click", function (e) { e.stopPropagation(); });
  if (mode === "export") {
    h.textContent = "Your save code";
    ta.value = Game.exportSaveCode();
    ta.readOnly = true;
    p.textContent = "Copy this code and keep it somewhere safe. On any device or browser, choose 'Enter code' and paste it back — the game reads it as your exact game state.";
    overlay.appendChild(h); overlay.appendChild(ta); overlay.appendChild(p);
    overlay.style.display = "block";
    ta.select();
  } else {
    h.textContent = "Enter save code";
    ta.placeholder = "Paste your JT1-... save code here";
    p.textContent = "This replaces the game state on this browser with the state in the code.";
    var btn = document.createElement("button");
    btn.type = "button"; btn.textContent = "Load this code";
    btn.style.display = "block"; btn.style.margin = "10px auto";
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (Game.importSaveCode(ta.value)) {
        location.reload(); // boot path rebuilds the shop, background and portrait from the loaded state
      } else {
        p.textContent = "That code could not be read. Check that you pasted the whole code, unchanged.";
      }
    });
    overlay.appendChild(h); overlay.appendChild(ta); overlay.appendChild(btn); overlay.appendChild(p);
    overlay.style.display = "block";
    ta.focus();
  }
}

function fmtRunTime(ms) {
  var mins = Math.max(1, Math.round(ms / 60000));
  if (mins < 60) return mins + " MIN";
  return Math.floor(mins / 60) + "H " + (mins % 60) + "M";
}

function showEndingCredits() {
  setOverlayMode("cardMode", "endMode");
  overlay.innerHTML = "";
  var art = document.createElement("div"); art.className = "art";
  var eyebrow = document.createElement("div"); eyebrow.className = "eyebrow";
  eyebrow.textContent = "TIME TRAVEL ENDING";
  var h = document.createElement("h3"); h.textContent = "THE TIME MACHINE WORKS";
  var sub = document.createElement("p"); sub.className = "sub";
  sub.textContent = "You followed John's blueprint all the way \u2014 and the C204 sings. Somewhere up the worldline, 2036 is waiting.";
  var stats = document.createElement("div"); stats.className = "stats";
  var started = Game.state.runStartedAt || Date.now();
  var cells = [
    [Math.floor(Game.state.rp).toLocaleString("en-US"), "TOKENS"],
    [Game.state.techsResearched.length + " / " + TECHS.length, "RESEARCH"],
    [Game.state.facilitiesOwned.length + " / " + FACILITIES.length, "FACILITIES"],
    [fmtRunTime(Date.now() - started), "RUN TIME"]
  ];
  cells.forEach(function (c) {
    var d = document.createElement("div"); d.className = "stat";
    var b = document.createElement("b"); b.textContent = c[0];
    var sp = document.createElement("span"); sp.textContent = c[1];
    d.appendChild(b); d.appendChild(sp); stats.appendChild(d);
  });
  var actions = document.createElement("div"); actions.className = "actions";
  var keep = document.createElement("button"); keep.type = "button";
  keep.className = "keep"; keep.textContent = "Keep playing";
  keep.addEventListener("click", function (e) {
    e.stopPropagation();
    stopOverlayAudio();
    overlay.style.display = "none";
    overlay.classList.remove("cardMode", "endMode");
    startBgm();
  });
  var again = document.createElement("button"); again.type = "button";
  again.className = "again"; again.textContent = "New game \u2014 chase the Hoax";
  again.addEventListener("click", function (e) {
    e.stopPropagation();
    Game.resetGame();
  });
  actions.appendChild(keep); actions.appendChild(again);
  var credits = document.createElement("p"); credits.className = "credits";
  credits.textContent = "John Titor: The Time Traveler \u00b7 Game made by: Joey Lin";
  stopOverlayAudio();
  stopBgm();
  overlayAudio = new Audio("./voices/openingMenu.wav");
  overlayAudio.play().catch(function () { });
  overlay.appendChild(art); overlay.appendChild(eyebrow); overlay.appendChild(h);
  overlay.appendChild(sub); overlay.appendChild(stats); overlay.appendChild(actions);
  overlay.appendChild(credits);
  overlay.style.display = "block";
  Game.state.ended = true;
  Game.saveGame();
}

/***************** HOME UPGRADE PANEL ***************/
/* Center stage, ghost-text edition (Joey's final pick): the rotating laptop
   runs at half size in the middle of the screen, and the spec sheet is just
   text on the left \u2014 no box, ~40% presence, brightening on hover. */
function specRows(lvl, other) {
  var wrap = document.createElement("div");
  var otherByLabel = {};
  if (other) other.specs.forEach(function (r) { otherByLabel[r[0]] = r[1]; });
  lvl.specs.forEach(function (r) {
    var row = document.createElement("div"); row.className = "srow";
    if (other && otherByLabel[r[0]] !== r[1]) row.classList.add("diff");
    var k = document.createElement("div"); k.className = "k"; k.textContent = r[0];
    var v = document.createElement("div"); v.className = "v"; v.textContent = r[1];
    row.appendChild(k); row.appendChild(v);
    wrap.appendChild(row);
  });
  return wrap;
}

var _specsLevelShown = 0;
function renderHomeSpecs() {
  var mount = document.getElementById("homeSpecs");
  if (!mount) return;
  var lvlIdx = Math.min(Game.state.homeLevel || 1, HOME_LEVELS.length) - 1;
  var cur = HOME_LEVELS[lvlIdx];
  if (_specsLevelShown === cur.level && mount.childNodes.length) return;
  _specsLevelShown = cur.level;
  mount.innerHTML = "";
  var hd = document.createElement("div"); hd.className = "hd";
  hd.textContent = cur.name.toUpperCase() + " \u00b7 LV" + cur.level;
  mount.appendChild(hd);
  var rateLine = document.createElement("div"); rateLine.className = "rate";
  rateLine.textContent = "+" + cur.ratePerSec.toFixed(2) + " tokens/sec \u00b7 real " + cur.real;
  mount.appendChild(rateLine);
  mount.appendChild(specRows(cur, null));
}

/***************** SHOP PANEL ***************/
function makeShopItem(icon, name, sub) {
  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "shopItem cant";
  var img = document.createElement("img");
  img.src = icon; img.alt = "";
  var mid = document.createElement("div");
  var nm = document.createElement("div");
  nm.className = "nm"; nm.textContent = name;
  var sb = document.createElement("div");
  sb.className = "sub"; sb.textContent = sub;
  mid.appendChild(nm); mid.appendChild(sb);
  var cost = document.createElement("div");
  cost.className = "cost";
  btn.appendChild(img); btn.appendChild(mid); btn.appendChild(cost);
  btn._costEl = cost;
  return btn;
}

function buildShop() {
  FACILITIES.forEach(function (f) {
    var sub = f.id === "computer"
      ? f.blurb
      : (f.blurb ? f.blurb + " · " : "") + "+" + f.ratePerSec.toFixed(2) + "/sec";
    var el = makeShopItem(f.icon, f.name, sub);
    el.title = "Name: " + f.name + "\nCost: " + f.cost + " tokens" +
      "\nToken Generation: +" + f.ratePerSec.toFixed(2) + "/sec";
    if (f.id === "computer") {
      el.classList.add("hasSpecs");
      var upBtn = document.createElement("button");
      upBtn.type = "button";
      upBtn.className = "upBtn";
      upBtn.textContent = "UPGRADE";
      upBtn.title = "Upgrade your home rig to the next level";
      upBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (!Game.buyHomeUpgrade()) return;
        var now = HOME_LEVELS[(Game.state.homeLevel || 1) - 1];
        setDialog("(Your home rig is now a " + now.name + " \u2014 token generation +" +
          now.ratePerSec.toFixed(2) + "/sec)", null);
        renderHomeSpecs();
        refreshAvailability();
      });
      // Right column: rate on top, the (small) UPGRADE pill underneath it.
      var col = document.createElement("div");
      col.className = "costCol";
      col.appendChild(el._costEl);
      col.appendChild(upBtn);
      el.appendChild(col);
      el._upBtn = upBtn;
    }
    el.addEventListener("click", function () {
      if (f.id === "computer") {
        Game.clickComputer();
        if (!dialog.active) setDialog("(You did some googling on your own computer)", null);
        return;
      }
      if (Game.state.facilitiesOwned.indexOf(f.id) !== -1) return; // owned: no-op
      if (!Game.buyFacility(f.id)) return;
      setDialog("Moving to NEW FACILITY... Congratulation! You constructed a " +
        f.name + " (Token generation +" + f.ratePerSec.toFixed(2) + "/sec).", null);
      if (f.triggersEnding && !Game.state.ended) { playScene("endingTimeTravel"); }
    });
    facilityList.appendChild(el);
    facilityEls[f.id] = el;
  });

  TECHS.forEach(function (t) {
    var el = makeShopItem(t.icon, t.name, t.track + " track");
    el.title = "Name: " + t.name + "\nCost: " + t.cost + " tokens" +
      "\nToken Generation: +" + t.ratePerSec.toFixed(2) + "/sec" +
      "\nTrack: " + t.track;
    el.addEventListener("click", function () {
      if (Game.state.techsResearched.indexOf(t.id) !== -1) return;
      if (!Game.buyTech(t.id)) return;
      showTechOverlay(t);
      setDialog("(You have acquired new technology '" + t.name + "')", null);
      if (t.scene && Game.state.scenesSeen.indexOf(t.scene) === -1) {
        // Queue the story beat after the lore card is dismissed:
        // it starts on the next dialog click via pendingScene.
        pendingScene = t.scene;
      }
    });
    techGrid.appendChild(el);
    techEls[t.id] = el;
  });
}

/***************** STAGE VIDEO PER TIER ***************/
/* The machine in the middle of the room is always your best rig: the home
   levels swap in their own rotating video, and buying the Data Center puts
   the GB300 NVL72 rack on stage. */
var STAGE_VIDEOS = {
  lv1: { webm: "./images/laptop-rotating-alpha.webm", mp4: "./images/laptop-rotating.mp4", poster: "./images/laptop-poster.png", label: "AI Laptop" },
  lv2: { webm: "./images/rig-rotating-alpha.webm", poster: "./images/rig-poster.png", label: "Gaming Rig" },
  lv3: { webm: "./images/workstation-rotating-alpha.webm", poster: "./images/workstation-poster.png", label: "Workstation" },
  lv4: { webm: "./images/server-rotating-alpha.webm", poster: "./images/server-poster.png", label: "Self-Hosted Home Server" },
  gb300: { webm: "./images/gb300-rotating-alpha.webm", poster: "./images/gb300-poster.png", label: "GB300 NVL72 \u00b7 Data Center" }
};
var _stageKeyShown = "lv1";
function currentStageKey() {
  if (Game.state.facilitiesOwned.indexOf("lab") !== -1) return "gb300";
  return "lv" + Math.min(Game.state.homeLevel || 1, HOME_LEVELS.length);
}
function syncStageVideo() {
  var key = currentStageKey();
  if (key === _stageKeyShown) return;
  _stageKeyShown = key;
  var vid = document.getElementById("laptopVideo");
  if (!vid) return;
  var set = STAGE_VIDEOS[key];
  vid.innerHTML = "";
  var s1 = document.createElement("source");
  s1.src = set.webm; s1.type = "video/webm";
  vid.appendChild(s1);
  if (set.mp4) {
    var s2 = document.createElement("source");
    s2.src = set.mp4; s2.type = "video/mp4";
    vid.appendChild(s2);
  }
  vid.poster = set.poster;
  vid.load();
  var p = vid.play();
  if (p && p.catch) p.catch(function () {});
  var stage = document.getElementById("laptopStage");
  if (stage) stage.title = set.label + " \u2014 click to generate +1 token";
}

/***************** LAPTOP CLICKER ***************/
/* The rotating laptop in the middle of the room IS the token clicker
   (Joey's call — no more clicking the shop icon). */
var laptopStage = document.getElementById("laptopStage");
if (laptopStage) {
  laptopStage.addEventListener("click", function (e) {
    Game.clickComputer();
    var r = laptopStage.getBoundingClientRect();
    var fx = document.createElement("span");
    fx.className = "floatPlus";
    fx.textContent = "+1";
    fx.style.left = (e.clientX - r.left - 10) + "px";
    fx.style.top = (e.clientY - r.top - 14) + "px";
    laptopStage.appendChild(fx);
    setTimeout(function () { fx.remove(); }, 950);
    if (!dialog.active) setDialog("(You did some googling on your own computer)", null);
  });
}

/***************** AVAILABILITY + HUD (called by the main loop) ***************/
var lastHudText = "";
function refreshAvailability() {
  var rp = Game.state.rp;

  var hudText = rp.toFixed(2);
  if (hudText !== lastHudText) {
    lastHudText = hudText;
    hudCount.textContent = hudText;
    hudRate.textContent = "+" + Game.state.ratePerSec.toFixed(2) + "/sec";
  }

  syncStageVideo();

  FACILITIES.forEach(function (f) {
    var el = facilityEls[f.id];
    if (!el) return;
    var owned = f.id === "computer" || Game.state.facilitiesOwned.indexOf(f.id) !== -1;
    var facJustRevealed = false;
    if (owned || rp >= f.cost) {
      if (!revealedFac[f.id]) {
        revealedFac[f.id] = true;
        el.style.display = "";
        facJustRevealed = !owned;
      }
    } else if (!revealedFac[f.id]) {
      el.style.display = "none";
      return;
    }
    if (f.id === "computer") {
      var hl = HOME_LEVELS[Math.min(Game.state.homeLevel || 1, HOME_LEVELS.length) - 1];
      // The laptop is always active: give it the live "can" treatment (it
      // used to keep makeShopItem's dimmed "cant" class forever) and keep
      // its name, rate AND hover description tracking the current level.
      el.className = "shopItem can hasSpecs";
      el.querySelector(".nm").textContent = hl.name;
      el.querySelector(".sub").textContent = "Home rig \u00b7 Lv" + hl.level + " \u00b7 click: +1 token";
      el._costEl.textContent = "+" + hl.ratePerSec.toFixed(2) + "/sec";
      el.title = "Name: " + hl.name + "\nHome rig \u00b7 Lv" + hl.level +
        "\nToken Generation: +" + hl.ratePerSec.toFixed(2) + "/sec" +
        "\nClick: +1 token \u00b7 UPGRADE: next home-rig level";
      var nxt = HOME_LEVELS[Game.state.homeLevel || 1] || null;
      if (el._upBtn) {
        if (nxt) {
          el._upBtn.textContent = "UPGRADE \u25b8 " + nxt.cost;
          el._upBtn.disabled = rp < nxt.cost;
          el._upBtn.title = "Upgrade to Lv" + nxt.level + " " + nxt.name + " \u2014 " + nxt.cost + " tokens";
        } else {
          el._upBtn.textContent = "MAX";
          el._upBtn.disabled = true;
          el._upBtn.title = "Home rig at max level \u2014 the next step up is a facility";
        }
      }
      renderHomeSpecs();
    } else if (owned) {
      el.className = "shopItem owned";
      el._costEl.textContent = "OWNED";
    } else if (rp >= f.cost) {
      el.className = "shopItem can";
      el._costEl.innerHTML = f.cost + "<small>tokens</small>";
    } else {
      el.className = "shopItem cant";
      el._costEl.innerHTML = f.cost + "<small>tokens</small>";
    }
    if (facJustRevealed) el.classList.add("justRevealed");
  });

  var anyTechVisible = false;
  TECHS.forEach(function (t) {
    var el = techEls[t.id];
    if (!el) return;
    var done = Game.state.techsResearched.indexOf(t.id) !== -1;
    var techJustRevealed = false;
    if (done || rp >= t.cost) {
      if (!revealedTech[t.id]) {
        revealedTech[t.id] = true;
        el.style.display = "";
        techJustRevealed = !done;
      }
    } else if (!revealedTech[t.id]) {
      el.style.display = "none";
      return;
    }
    anyTechVisible = true;
    if (done) {
      el.className = "shopItem done";
      el._costEl.textContent = "DONE";
    } else if (rp >= t.cost) {
      el.className = "shopItem can";
      el._costEl.textContent = t.cost;
    } else {
      el.className = "shopItem cant";
      el._costEl.textContent = t.cost;
    }
    if (techJustRevealed) el.classList.add("justRevealed");
  });
  if (researchHeader) researchHeader.style.display = anyTechVisible ? "" : "none";
}

/***************** GEAR MENU ***************/
menuBtn.addEventListener("click", function (e) {
  e.stopPropagation();
  menuPop.classList.toggle("open");
});
document.addEventListener("click", function (e) {
  if (!menuPop.contains(e.target)) menuPop.classList.remove("open");
});
menuPop.addEventListener("click", function () {
  menuPop.classList.remove("open");
});

/***************** BOOT ***************/
function boot(offlineEarned) {
  buildShop();
  // Items already owned / researched count as revealed from the start.
  FACILITIES.forEach(function (f) {
    if (f.id === "computer" || Game.state.facilitiesOwned.indexOf(f.id) !== -1) revealedFac[f.id] = true;
  });
  TECHS.forEach(function (t) {
    if (Game.state.techsResearched.indexOf(t.id) !== -1) revealedTech[t.id] = true;
  });
  refreshAvailability();
  // Title card only on a brand-new game (fresh save / right after a reset) —
  // not on every refresh of an in-progress game.
  var fresh = Game.state.scenesSeen.length === 0 && Game.state.techsResearched.length === 0 &&
    Game.state.facilitiesOwned.length <= 1;
  if (fresh) {
    setOverlayMode("titleMode");
    overlay.style.display = "block";
    document.body.classList.add("titleUp"); // hide HUD/shop/dialog behind the title
  } else {
    overlay.style.display = "none";
  }
  if (offlineEarned > 0 && !dialog.active) {
    setDialog("(While you were away, your compute generated " +
      offlineEarned.toFixed(2) + " tokens.) Click to continue.", null);
  }
  var resetBtn = document.getElementById("resetSave");
  if (resetBtn) resetBtn.addEventListener("click", function () { Game.resetGame(); });
  var saveBtn = document.getElementById("saveCodeBtn");
  if (saveBtn) saveBtn.addEventListener("click", function () { showSaveCodePanel("export"); });
  var loadBtn = document.getElementById("loadCodeBtn");
  if (loadBtn) loadBtn.addEventListener("click", function () { showSaveCodePanel("import"); });
}

window.GameUI = { refreshAvailability: refreshAvailability, boot: boot };
