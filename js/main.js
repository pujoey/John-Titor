/*
 main.js — Phase 0 engine.
 One state object, one delta-based game loop, localStorage save/load
 with offline earnings. No polling setIntervals, no jQuery.
 UI lives in script.js and talks to this engine through window.Game.
*/
"use strict";

var SAVE_KEY = "johnTitorPhase0SaveV1";
var OFFLINE_CAP_SECONDS = 8 * 60 * 60; // cap offline earnings at 8 hours

var state = {
  rp: 0,
  agents: 0,              // swarm size: +1 per computer/stage click, never spent
  ratePerSec: 0,          // sum of owned facility + researched tech rates
  computerStarted: false, // first computer click turns on Amelia's help rate
  facilitiesOwned: [],    // facility ids
  techsResearched: [],    // tech ids
  scenesSeen: [],         // scene ids already played
  currentBgId: "computer",
  ended: false,
  homeLevel: 1,           // home upgrade line (1-4); only the current level's rate counts
  savedAt: 0,
  runStartedAt: 0 // set on first boot of a fresh run; drives the ending card's RUN TIME stat
};

function facilityById(id) { return FACILITIES.find(function (f) { return f.id === id; }); }
function techById(id) { return TECHS.find(function (t) { return t.id === id; }); }

function recomputeRate() {
  var rate = 0;
  state.facilitiesOwned.forEach(function (id) {
    if (id === "computer") return; // the home line's rate comes from homeLevel, below
    rate += facilityById(id).ratePerSec;
  });
  if (state.computerStarted) {
    var lvl = Math.min(state.homeLevel || 1, HOME_LEVELS.length);
    rate += HOME_LEVELS[lvl - 1].ratePerSec;
  }
  state.techsResearched.forEach(function (id) { rate += techById(id).ratePerSec; });
  state.ratePerSec = rate;
}

/***************** SAVE / LOAD ***************/
var saveDisabled = false; // set by resetGame so the reload's beforeunload save can't resurrect the old state
function saveGame() {
  if (saveDisabled) return;
  state.savedAt = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* private mode etc. */ }
}

function loadGame() {
  var raw = null;
  try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { }
  if (!raw) return 0;
  try {
    var loaded = JSON.parse(raw);
    if (loaded && typeof loaded.rp === "number") {
      state = Object.assign(state, loaded);
      recomputeRate();
      // Offline earnings: the 2015 design intent was "leave it running, come back later".
      var elapsed = Math.min((Date.now() - (loaded.savedAt || Date.now())) / 1000, OFFLINE_CAP_SECONDS);
      var earned = elapsed > 60 ? state.ratePerSec * elapsed : 0;
      if (earned > 0) state.rp += earned;
      return earned;
    }
  } catch (e) { /* corrupted save: start fresh */ }
  return 0;
}

function resetGame() {
  saveDisabled = true; // beforeunload would otherwise save the current state right back
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { }
  location.reload();
}

/***************** CANVAS / BACKGROUND ***************/
var gameArea = document.getElementById("gameArea");
var gameCanvas = document.getElementById("gameCanvas");
var ctx = gameCanvas.getContext("2d");
var viewW = 0, viewH = 0;

var bgImage = new Image();
var bgReady = false;
bgImage.onload = function () { bgReady = true; };
function setBackground(facility) {
  bgReady = false;
  bgImage.src = facility.src;
  state.currentBgId = facility.id;
}

function resizeGame() {
  var widthToHeight = 10 / 6;
  var w = window.innerWidth, h = window.innerHeight;
  if (w / h > widthToHeight) { w = h * widthToHeight; } else { h = w / widthToHeight; }
  viewW = w; viewH = h;
  gameArea.style.width = w + "px";
  gameArea.style.height = h + "px";
  gameArea.style.marginTop = (-h / 2) + "px";
  gameArea.style.marginLeft = (-w / 2) + "px";
  gameArea.style.fontSize = (w / 600) + "em";
  gameCanvas.width = w;
  gameCanvas.height = h;
}
window.addEventListener("resize", resizeGame, false);
window.addEventListener("orientationchange", resizeGame, false);

function render() {
  var bg = facilityById(state.currentBgId) || FACILITIES[0];
  if (bgReady) {
    ctx.drawImage(bgImage, bg.imgPos[0], bg.imgPos[1], bg.imgPos[2], bg.imgPos[3], 0, 0, viewW, viewH);
  }
  // Token HUD lives in the DOM (#hudPill, updated by script.js) since the
  // 2026-12 UI redesign; the canvas only paints the background now.
  document.title = state.rp.toFixed(2) + tr("ui.docCounter");
}

/***************** MAIN LOOP ***************/
var lastTime = 0, saveAccumulator = 0;
function mainLoop(timestamp) {
  if (!lastTime) lastTime = timestamp;
  var deltaSec = Math.min((timestamp - lastTime) / 1000, 1); // clamp tab-switch jumps; offline earnings handle the rest
  lastTime = timestamp;

  state.rp += state.ratePerSec * deltaSec;

  saveAccumulator += deltaSec;
  if (saveAccumulator >= 5) { saveAccumulator = 0; saveGame(); }

  render();
  if (window.GameUI) window.GameUI.refreshAvailability();
  requestAnimationFrame(mainLoop);
}

window.addEventListener("beforeunload", saveGame);

/***************** PUBLIC ENGINE API ***************/
window.Game = {
  state: state,
  facilityById: facilityById,
  techById: techById,
  saveGame: saveGame,
  resetGame: resetGame,
  setBackground: setBackground,
  clickComputer: function () {
    state.rp += 1;
    state.agents = (state.agents || 0) + 1;
    if (!state.computerStarted) {
      state.computerStarted = true;
      if (state.facilitiesOwned.indexOf("computer") === -1) {
        state.facilitiesOwned.push("computer");
        recomputeRate();
      }
    }
    saveGame();
  },
  buyFacility: function (id) {
    var f = facilityById(id);
    if (!f || state.facilitiesOwned.indexOf(id) !== -1 || state.rp < f.cost) return false;
    state.rp -= f.cost;
    state.facilitiesOwned.push(id);
    recomputeRate();
    setBackground(f);
    saveGame();
    return true;
  },
  buyHomeUpgrade: function () {
    var lvl = state.homeLevel || 1;
    if (lvl >= HOME_LEVELS.length) return false;
    var next = HOME_LEVELS[lvl]; // levels are 1-based: index lvl = next level
    if (state.rp < next.cost) return false;
    state.rp -= next.cost;
    state.homeLevel = lvl + 1;
    recomputeRate();
    saveGame();
    return true;
  },
  buyTech: function (id) {
    var t = techById(id);
    if (!t || state.techsResearched.indexOf(id) !== -1 || state.rp < t.cost) return false;
    state.rp -= t.cost;
    state.techsResearched.push(id);
    recomputeRate();
    saveGame();
    return true;
  },
  /* Save code: the whole game state as one copy-pasteable string.
     Not a file — the game generates it, and the game reads it back. */
  exportSaveCode: function () {
    saveGame();
    var json = JSON.stringify(state);
    return "JT1-" + btoa(unescape(encodeURIComponent(json)))
      .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  },
  importSaveCode: function (code) {
    try {
      var body = String(code).trim().replace(/^JT1-/, "").replace(/\s+/g, "");
      body = body.replace(/-/g, "+").replace(/_/g, "/");
      while (body.length % 4) body += "=";
      var parsed = JSON.parse(decodeURIComponent(escape(atob(body))));
      if (!parsed || typeof parsed.rp !== "number") return false;
      // Keep only ids this build actually knows, so a foreign/corrupt code can't break the engine.
      var validFac = function (id) { return !!facilityById(id); };
      var validTech = function (id) { return !!techById(id); };
      var validScene = function (id) { return !!SCENES[id]; };
      state.rp = parsed.rp;
      state.computerStarted = !!parsed.computerStarted;
      state.facilitiesOwned = Array.isArray(parsed.facilitiesOwned) ? parsed.facilitiesOwned.filter(validFac) : [];
      state.techsResearched = Array.isArray(parsed.techsResearched) ? parsed.techsResearched.filter(validTech) : [];
      state.scenesSeen = Array.isArray(parsed.scenesSeen) ? parsed.scenesSeen.filter(validScene) : [];
      state.currentBgId = facilityById(parsed.currentBgId) ? parsed.currentBgId : "computer";
      state.ended = !!parsed.ended;
      state.agents = (typeof parsed.agents === "number" && parsed.agents > 0) ? Math.floor(parsed.agents) : 0;
      state.homeLevel = (typeof parsed.homeLevel === "number" && parsed.homeLevel >= 1 && parsed.homeLevel <= HOME_LEVELS.length) ? Math.floor(parsed.homeLevel) : 1;
      state.savedAt = Date.now(); // no offline-earnings bonus from an imported code
      recomputeRate();
      saveGame();
      return true;
    } catch (e) { return false; }
  }
};

/***************** BOOT ***************/
resizeGame();
var offlineEarned = loadGame();
if (!state.runStartedAt) { state.runStartedAt = Date.now(); }
setBackground(facilityById(state.currentBgId) || FACILITIES[0]);
requestAnimationFrame(mainLoop);
if (window.GameUI) window.GameUI.boot(offlineEarned);
