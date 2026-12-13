/*
 script.js — Phase 0 UI.
 Dialog scene player (data-driven, from SCENES in data.js), icon rendering
 with listeners bound ONCE, overlay lore cards, character portrait layer
 using the transparent still (.webp, RGBA) + talking (.webm, VP9 alpha) heads.
 Browsers without VP9-alpha support (Safari) fall back to the still head.
*/
"use strict";

var dialogBox = document.getElementById("dialogBox");
var overlay = document.querySelector(".overlay");
var facilityRow = document.querySelector(".row");
var techRow = document.querySelector(".row2");
var charLayer = document.getElementById("charLayer");
var charImg = document.getElementById("charImg");
var charVideo = document.getElementById("charVideo");
var johnVoice = document.getElementById("johnVoice");

var dialog = { sceneId: null, lines: [], index: 0, active: false };
var facilityEls = {}; // id -> {el, shown}
var techEls = {};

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

/***************** DIALOG SCENES ***************/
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
  dialogBox.style.display = "block";
  dialogBox.textContent = line.text;
  showPortrait(line.char, true);
}

function endScene() {
  var finished = dialog.sceneId;
  dialog = { sceneId: null, lines: [], index: 0, active: false };
  showPortrait(null, false);
  dialogBox.textContent = "";
  if (finished === "endingTimeTravel") { showEndingCredits(); }
  Game.saveGame();
}

dialogBox.addEventListener("click", function () {
  overlay.style.display = "none";
  stopOverlayAudio();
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
        location.reload(); // boot path rebuilds icons, background and portrait from the loaded state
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

/***************** ICONS (bound once) ***************/
function makeIcon(src, title) {
  var td = document.createElement("td");
  var input = document.createElement("input");
  input.type = "image"; input.src = src;
  input.height = 70; input.width = 70;
  input.title = title;
  input.style.display = "none";
  td.appendChild(input);
  return { td: td, el: input, shown: false };
}

function facilityTitle(f) {
  return "Name: " + f.name + "\nCost: " + f.cost + " tokens" +
    "\nToken Generation: +" + f.ratePerSec.toFixed(2) + "/sec" +
    "\nOwned: " + (Game.state.facilitiesOwned.indexOf(f.id) !== -1 ? 1 : 0);
}
function techTitle(t) {
  return "Name: " + t.name + "\nCost: " + t.cost + " tokens" +
    "\nToken Generation: +" + t.ratePerSec.toFixed(2) + "/sec" +
    "\nTrack: " + t.track;
}

function buildIcons() {
  // Computer is the starter icon, always visible (it is the clicker).
  var comp = FACILITIES[0];
  var compIcon = makeIcon(comp.icon, "");
  compIcon.el.style.display = "block";
  compIcon.el.addEventListener("mouseover", function () {
    compIcon.el.title = "Name: computer\n+ 1 token for each click" +
      "\nTotal Token Generation: " + Game.state.ratePerSec.toFixed(2) + "/sec";
  });
  compIcon.el.addEventListener("click", function () {
    Game.clickComputer();
    dialogBox.style.display = "block";
    if (!dialog.active) dialogBox.textContent = "(You did some googling on your own computer)";
  });
  facilityRow.appendChild(compIcon.td);

  FACILITIES.slice(1).forEach(function (f) {
    var rec = makeIcon(f.icon, facilityTitle(f));
    rec.el.addEventListener("click", function () {
      if (!Game.buyFacility(f.id)) return;
      rec.el.style.display = "none"; rec.shown = false;
      dialogBox.style.display = "block";
      dialogBox.textContent = "Moving to NEW FACILITY... Congratulation! You constructed a " +
        f.name + " (Token generation +" + f.ratePerSec.toFixed(2) + "/sec).";
      if (f.triggersEnding && !Game.state.ended) { playScene("endingTimeTravel"); }
    });
    facilityRow.appendChild(rec.td);
    facilityEls[f.id] = rec;
  });

  TECHS.forEach(function (t) {
    var rec = makeIcon(t.icon, techTitle(t));
    rec.el.addEventListener("click", function () {
      if (!Game.buyTech(t.id)) return;
      rec.td.remove();
      delete techEls[t.id];
      showTechOverlay(t);
      dialogBox.style.display = "block";
      dialogBox.textContent = "(You have acquired new technology '" + t.name + "')";
      if (t.scene && Game.state.scenesSeen.indexOf(t.scene) === -1) {
        // Queue the story beat after the lore card is dismissed:
        // it starts on the next dialog click via pendingScene.
        pendingScene = t.scene;
      }
    });
    techRow.appendChild(rec.td);
    techEls[t.id] = rec;
  });
}

var pendingScene = null;
dialogBox.addEventListener("click", function () {
  if (pendingScene && !dialog.active) {
    var s = pendingScene; pendingScene = null;
    playScene(s);
  }
});

/***************** AVAILABILITY (called by the main loop) ***************/
function refreshAvailability() {
  var rp = Game.state.rp;
  FACILITIES.slice(1).forEach(function (f) {
    var rec = facilityEls[f.id];
    if (!rec) return;
    var owned = Game.state.facilitiesOwned.indexOf(f.id) !== -1;
    var shouldShow = !owned && rp >= f.cost;
    if (shouldShow && !rec.shown) {
      rec.el.style.display = "block"; rec.shown = true;
      rec.el.title = facilityTitle(f);
      if (!dialog.active) {
        dialogBox.style.display = "block";
        dialogBox.textContent = "New Facility Avilable!";
      }
    } else if (!shouldShow && rec.shown) {
      rec.el.style.display = "none"; rec.shown = false;
    }
  });
  TECHS.forEach(function (t) {
    var rec = techEls[t.id];
    if (!rec) return;
    if (rp >= t.cost / 2 && !rec.shown) {
      rec.el.style.display = "block"; rec.shown = true;
      rec.el.title = techTitle(t);
      if (!dialog.active) {
        dialogBox.style.display = "block";
        dialogBox.textContent = "Possible research subject avilable on '" + t.name + "'";
      }
    }
    // Teased at half cost, purchasable at full cost (2015 behaviour).
    rec.el.disabled = rp < t.cost;
    rec.el.style.opacity = rp < t.cost ? "0.45" : "1";
  });
}

/***************** BOOT ***************/
function boot(offlineEarned) {
  buildIcons();
  // Restore researched tech icons as removed, owned facilities as hidden:
  TECHS.forEach(function (t) {
    if (Game.state.techsResearched.indexOf(t.id) !== -1 && techEls[t.id]) {
      techEls[t.id].td.remove(); delete techEls[t.id];
    }
  });
  if (offlineEarned > 0 && !dialog.active) {
    dialogBox.style.display = "block";
    dialogBox.textContent = "(While you were away, your compute generated " +
      offlineEarned.toFixed(2) + " tokens.) Click to continue.";
  }
  var resetBtn = document.getElementById("resetSave");
  if (resetBtn) resetBtn.addEventListener("click", function () { Game.resetGame(); });
  var saveBtn = document.getElementById("saveCodeBtn");
  if (saveBtn) saveBtn.addEventListener("click", function () { showSaveCodePanel("export"); });
  var loadBtn = document.getElementById("loadCodeBtn");
  if (loadBtn) loadBtn.addEventListener("click", function () { showSaveCodePanel("import"); });
}

window.GameUI = { refreshAvailability: refreshAvailability, boot: boot };
