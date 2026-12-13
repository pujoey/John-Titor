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
var menuBtn = document.getElementById("menuBtn");
var menuPop = document.getElementById("menuPop");

var dialog = { sceneId: null, lines: [], index: 0, active: false };
var facilityEls = {}; // id -> item element
var techEls = {};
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
  if (charId && CHARACTERS[charId] && !isNarration) {
    nameplate.textContent = CHARACTERS[charId].name.toUpperCase();
    nameplate.className = "char-" + charId;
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
  overlay.style.display = "none";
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
overlay.addEventListener("click", function () {
  overlay.style.display = "none";
  stopOverlayAudio();
});

function showTechOverlay(tech) {
  overlay.innerHTML = "";
  var img = document.createElement("img");
  img.src = tech.icon; img.style.width = "50%";
  var h = document.createElement("h3"); h.textContent = tech.name;
  var p = document.createElement("p");
  p.innerHTML = "<i>Token generation: +" + tech.ratePerSec.toFixed(2) + "/sec</i><br><br>" + tech.description;
  overlay.appendChild(img); overlay.appendChild(h); overlay.appendChild(p);
  if (tech.voice) {
    overlayAudio = new Audio(tech.voice);
    overlayAudio.play().catch(function () { });
  }
  overlay.style.display = "block";
}

/***************** SAVE CODE (generate / read back) ***************/
function showSaveCodePanel(mode) {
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

function showEndingCredits() {
  overlay.innerHTML = "";
  var img = document.createElement("img");
  img.src = "./images/timetravelending.png"; img.style.width = "90%";
  var h = document.createElement("h3");
  h.innerHTML = "<br><br>Thanks for playing <br><br>John Titor: The Time Traveler";
  var p = document.createElement("p");
  p.innerHTML = "<br><br>Game Made by: Joey Lin";
  overlay.appendChild(img); overlay.appendChild(h); overlay.appendChild(p);
  overlay.style.display = "block";
  Game.state.ended = true;
  Game.saveGame();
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

/***************** AVAILABILITY + HUD (called by the main loop) ***************/
var lastHudText = "";
function refreshAvailability() {
  var rp = Game.state.rp;

  var hudText = "Tokens: " + rp.toFixed(2) + " ";
  if (hudText !== lastHudText) {
    lastHudText = hudText;
    hudPill.childNodes[0].textContent = hudText;
    hudRate.textContent = "+" + Game.state.ratePerSec.toFixed(2) + "/sec";
  }

  FACILITIES.forEach(function (f) {
    var el = facilityEls[f.id];
    if (!el) return;
    if (f.id === "computer" || Game.state.facilitiesOwned.indexOf(f.id) !== -1) {
      el.className = "shopItem owned";
      el._costEl.textContent = "OWNED";
    } else if (rp >= f.cost) {
      el.className = "shopItem can";
      el._costEl.innerHTML = f.cost + "<small>tokens</small>";
    } else {
      el.className = "shopItem cant";
      el._costEl.innerHTML = f.cost + "<small>tokens</small>";
    }
  });

  TECHS.forEach(function (t) {
    var el = techEls[t.id];
    if (!el) return;
    if (Game.state.techsResearched.indexOf(t.id) !== -1) {
      el.className = "shopItem done";
      el._costEl.textContent = "DONE";
    } else if (rp >= t.cost) {
      el.className = "shopItem can";
      el._costEl.textContent = t.cost;
    } else {
      el.className = "shopItem cant";
      el._costEl.textContent = t.cost;
    }
  });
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
  overlay.style.display = "block"; // title card, dismissed by the first dialog click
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
