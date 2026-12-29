/**
 * Obsidian Planimeter — Glowing Volcanic Quarry & Fantasy Menu
 */
(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const audio = window.soundEngine;

  // HUD & UI Elements
  const hud = document.getElementById("hud");
  const scoreEl = document.getElementById("scoreValue");
  const bestEl = document.getElementById("bestValue");
  const comboEl = document.getElementById("comboValue");
  const levelEl = document.getElementById("levelValue");
  const targetAreaEl = document.getElementById("targetAreaValue");
  const measuredAreaEl = document.getElementById("measuredAreaValue");
  const accuracyEl = document.getElementById("accuracyValue");
  const timerEl = document.getElementById("timerValue");
  const timerCard = document.getElementById("timerCard");
  const lane1Fill = document.getElementById("lane1Fill");
  const lane2Fill = document.getElementById("lane2Fill");
  const lane1Text = document.getElementById("lane1Text");
  const lane2Text = document.getElementById("lane2Text");
  const healthFill = document.getElementById("healthFill");

  const tutorialBanner = document.getElementById("tutorialBanner");
  const tutorialText = document.getElementById("tutorialText");
  const skipTutorialBtn = document.getElementById("skipTutorialBtn");

  const overlay = document.getElementById("overlay");
  const startModal = document.getElementById("startModal");
  const levelsModal = document.getElementById("levelsModal");
  const instructionsModal = document.getElementById("instructionsModal");
  const settingsModal = document.getElementById("settingsModal");
  const creditsModal = document.getElementById("creditsModal");
  const pauseModal = document.getElementById("pauseModal");
  const victoryModal = document.getElementById("victoryModal");
  const gameOverModal = document.getElementById("gameOverModal");

  const victoryStarsEl = document.getElementById("victoryStars");
  const victoryRewardEl = document.getElementById("victoryRewardText");
  const victoryScoreEl = document.getElementById("victoryScore");
  const victoryTimeEl = document.getElementById("victoryTime");
  const nextLevelBtn = document.getElementById("nextLevelBtn");

  const finalScoreEl = document.getElementById("finalScore");
  const finalBestEl = document.getElementById("finalBest");

  const audioPanel = document.getElementById("audioPanel");
  const audioToggleBtn = document.getElementById("audioToggleBtn");
  const closeAudioBtn = document.getElementById("closeAudioBtn");
  const muteAllBtn = document.getElementById("muteAllBtn");
  const menuMuteBtn = document.getElementById("menuMuteBtn");

  const masterSlider = document.getElementById("masterVol");
  const musicSlider = document.getElementById("musicVol");
  const sfxSlider = document.getElementById("sfxVol");
  const masterPct = document.getElementById("masterVolPct");
  const musicPct = document.getElementById("musicVolPct");
  const sfxPct = document.getElementById("sfxVolPct");

  const menuMasterSlider = document.getElementById("menuMasterVol");
  const menuMusicSlider = document.getElementById("menuMusicVol");
  const menuSfxSlider = document.getElementById("menuSfxVol");
  const menuMasterPct = document.getElementById("menuMasterPct");
  const menuMusicPct = document.getElementById("menuMusicPct");
  const menuSfxPct = document.getElementById("menuSfxPct");

  // Responsive HiDPI Canvas Sizing
  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Level Configurations
  const LEVELS = {
    1: { name: "Ember Quarry", hazardBase: 3, hazardMax: 10, speedMult: 1.0 },
    2: { name: "Crystal Cavern", hazardBase: 5, hazardMax: 14, speedMult: 1.25 },
    3: { name: "Obsidian Core", hazardBase: 7, hazardMax: 18, speedMult: 1.5 },
    4: { name: "Shattered Abyss", hazardBase: 9, hazardMax: 22, speedMult: 1.7 },
    5: { name: "Abyssal Singularity", hazardBase: 11, hazardMax: 26, speedMult: 1.9 },
  };
  let selectedLevel = 1;

  // Volcanic Quarry Scenery, Fog & Wind
  let quarryCrystals = [];
  let embers = [];
  let windParticles = [];
  let fogLayers = [];
  let restrictedZones = [];
  let movingGlassObstacles = [];
  let visibilityZones = [];
  let shatteringBoundaries = [];
  let boundaryScheduleTimer = 5;
  let visSpawnTimer = 4;
  let windSoundTimer = 0;

  function initQuarryScenery() {
    quarryCrystals = Array.from({ length: 14 }, (_, i) => {
      const onLeft = i % 2 === 0;
      return {
        x: onLeft ? Math.random() * 70 : width - Math.random() * 70,
        y: (height / 14) * i + Math.random() * 40,
        size: 16 + Math.random() * 24,
        angle: onLeft ? 0.3 + Math.random() * 0.5 : -0.3 - Math.random() * 0.5,
        color: i % 3 === 0 ? "#a855f7" : i % 3 === 1 ? "#22d3ee" : "#fbbf24",
        phase: Math.random() * Math.PI * 2,
      };
    });

    embers = Array.from({ length: 55 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: 18 + Math.random() * 38,
      vx: (Math.random() - 0.5) * 18,
      size: Math.random() * 2.5 + 1,
      alpha: Math.random() * 0.65 + 0.2,
    }));

    windParticles = Array.from({ length: 28 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 110 + Math.random() * 140,
      vy: (Math.random() - 0.5) * 20,
      len: 24 + Math.random() * 40,
      alpha: 0.08 + Math.random() * 0.14,
    }));

    fogLayers = Array.from({ length: 10 }, (_, i) => ({
      x: Math.random() * width,
      y: (height / 10) * i + Math.random() * 50,
      vx: (i % 2 === 0 ? 1 : -1) * (16 + Math.random() * 20),
      r: Math.max(width, height) * (0.3 + Math.random() * 0.18),
    }));

    restrictedZones = [
      { x: width * 0.28, y: height * 0.34, r: 46, phase: 0 },
      { x: width * 0.72, y: height * 0.66, r: 48, phase: 1.5 },
    ];

    movingGlassObstacles = [
      { baseX: width * 0.25, baseY: height * 0.5, ampX: 90, ampY: 120, freq: 1.1, phase: 0, r: 20, x: width * 0.25, y: height * 0.5, rot: 0 },
      { baseX: width * 0.75, baseY: height * 0.5, ampX: 90, ampY: 120, freq: 1.3, phase: 2.1, r: 20, x: width * 0.75, y: height * 0.5, rot: 0 },
    ];
  }

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initQuarryScenery();
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  // Game State
  const STATE = { MENU: 0, PLAYING: 1, PAUSED: 2, GAMEOVER: 3 };
  let state = STATE.MENU;
  let score = 0;
  let displayedScore = 0;
  let bestScore = Number(localStorage.getItem("obsidian_best_v1") || 0);
  let combo = 1;
  let comboTimer = 0;
  let shakeTime = 0;
  let lastTime = 0;
  let elapsed = 0;

  bestEl.textContent = bestScore;

  // Player (Planimeter Tracer Head)
  const player = {
    x: width / 2,
    y: height / 2,
    vx: 0,
    vy: 0,
    radius: 15,
    speed: 360,
    health: 100,
    maxHealth: 100,
    dashCooldown: 0,
    dashTimer: 0,
    invulnTimer: 0,
    trail: [],
    wheelAngle: 0,
    lastTickAngle: 0,
    measuredArea: 0,
  };

  // Articulated Planimeter Arm
  const planimeter = {
    poleX: width * 0.14,
    poleY: height * 0.82,
    elbowX: width * 0.3,
    elbowY: height * 0.65,
    smoothX: width / 2,
    smoothY: height / 2,
  };

  let shards = [];
  let hazards = [];
  let particles = [];

  // Territory Boundary Drawing & Grid Snapping
  const GRID_SIZE = 52;
  let activeBoundary = [];
  let closedTerritories = [];
  let hoverSnap = { x: 0, y: 0, valid: true };
  let boundaryFeedback = { text: "", color: "#22d3ee", timer: 0 };
  let targetArea = 12;
  let lastMeasuredArea = 0;
  let lastAccuracy = null;
  let resultAnimations = [];
  let levelTimer = 60;
  let lastWarnSec = 16;
  let totalAccuracyBonus = 0;
  let territoriesClaimed = 0;
  let lanes = [
    { name: "Ember Lane", claimed: 0, goal: 2, completed: false, color: "#ff6b2b" },
    { name: "Crystal Lane", claimed: 0, goal: 2, completed: false, color: "#22d3ee" },
  ];
  let unlockedLevel = Number(localStorage.getItem("obsidian_unlocked_v1") || 1);
  let tutorialStep = 0; // 0 = inactive, 1 = place points, 2 = close, 3 = done

  function syncLevelLocks() {
    document.querySelectorAll(".level-card").forEach((card) => {
      const lvl = Number(card.dataset.level);
      const isLocked = lvl > unlockedLevel;
      card.classList.toggle("locked", isLocked);
      const tag = card.querySelector(".level-tag");
      if (tag && isLocked) tag.textContent = "LOCKED";
      else if (tag) tag.textContent = lvl === 1 ? "NORMAL" : lvl === 2 ? "HARD" : "INFERNO";
    });
  }
  syncLevelLocks();

  function updateTutorialUI() {
    if (tutorialStep === 0 || state !== STATE.PLAYING) {
      tutorialBanner.classList.add("hidden");
      return;
    }
    tutorialBanner.classList.remove("hidden");
    if (tutorialStep === 1) {
      tutorialText.textContent = "Tutorial (1/3): Click or press E to place 3+ boundary points.";
    } else if (tutorialStep === 2) {
      tutorialText.textContent = "Tutorial (2/3): Click the gold start point or press C to close!";
    } else if (tutorialStep === 3) {
      tutorialText.textContent = "Tutorial (3/3): Claim 3 territories before time runs out to win!";
    }
  }

  const TARGET_SHAPES = ["Triangle", "Quad", "Pentagon", "Hexagon"];
  let targetShape = "Quad";

  function generateTargetArea() {
    targetArea = 6 + Math.floor(Math.random() * (10 + selectedLevel * 4));
    targetShape = TARGET_SHAPES[Math.floor(Math.random() * TARGET_SHAPES.length)];
  }

  function polygonCentroid(pts) {
    let cx = 0;
    let cy = 0;
    for (const p of pts) {
      cx += p.x;
      cy += p.y;
    }
    return { x: cx / pts.length, y: cy / pts.length };
  }

  function snapToGrid(val) {
    return Math.round(val / GRID_SIZE) * GRID_SIZE;
  }

  function segmentsIntersect(a, b, c, d) {
    const ccw = (p1, p2, p3) => (p3.y - p1.y) * (p2.x - p1.x) > (p2.y - p1.y) * (p3.x - p1.x);
    return ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d);
  }

  function isSegmentValid(pts, nextPt, isClosing = false) {
    if (pts.length === 0) return true;
    const last = pts[pts.length - 1];
    if (Math.hypot(nextPt.x - last.x, nextPt.y - last.y) < 10) return false;
    const limit = isClosing ? pts.length - 2 : pts.length - 2;
    for (let i = 0; i < limit; i++) {
      if (isClosing && i === 0) continue;
      if (segmentsIntersect(last, nextPt, pts[i], pts[i + 1])) return false;
    }
    return true;
  }

  function polygonArea(pts) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const j = (i + 1) % pts.length;
      area += pts[i].x * pts[j].y - pts[j].x * pts[i].y;
    }
    return Math.abs(area) / 2;
  }

  function showBoundaryFeedback(text, color) {
    boundaryFeedback = { text, color, timer: 1.4 };
  }

  function addBoundaryVertex(vx, vy) {
    const sx = snapToGrid(vx);
    const sy = snapToGrid(vy);
    for (const rz of restrictedZones) {
      if (Math.hypot(sx - rz.x, sy - rz.y) < rz.r) {
        audio.playGlassShatter();
        spawnParticles(sx, sy, "#f43f5e", 16, 220);
        showBoundaryFeedback("RESTRICTED ZONE! SHATTERED", "#f43f5e");
        return;
      }
    }
    if (activeBoundary.length >= 3) {
      const start = activeBoundary[0];
      if (Math.hypot(sx - start.x, sy - start.y) < GRID_SIZE * 0.6) {
        closeBoundary();
        return;
      }
    }
    if (!isSegmentValid(activeBoundary, { x: sx, y: sy }, false)) {
      audio.playHit();
      showBoundaryFeedback("INVALID: SELF-INTERSECTION", "#f43f5e");
      return;
    }
    activeBoundary.push({ x: sx, y: sy });
    audio.playArmLatch();
    spawnParticles(sx, sy, "#22d3ee", 8, 120);
    if (tutorialStep === 1 && activeBoundary.length >= 3) {
      tutorialStep = 2;
      updateTutorialUI();
    }
  }

  function closeBoundary() {
    if (activeBoundary.length < 3) {
      audio.playHit();
      showBoundaryFeedback("NEED 3+ VERTICES TO CLOSE", "#f43f5e");
      return;
    }
    if (!isSegmentValid(activeBoundary, activeBoundary[0], true)) {
      audio.playHit();
      showBoundaryFeedback("INVALID: CLOSING LINE CROSSES", "#f43f5e");
      return;
    }
    const exactArea = polygonArea(activeBoundary) / (GRID_SIZE * GRID_SIZE);
    lastMeasuredArea = Number(exactArea.toFixed(1));
    const errorRatio = Math.abs(exactArea - targetArea) / Math.max(1, targetArea);
    lastAccuracy = Math.max(0, Math.round((1 - errorRatio) * 100));
    const center = polygonCentroid(activeBoundary);
    const isSuccess = lastAccuracy >= 70;

    if (isSuccess) {
      const accBonus = Math.round(lastMeasuredArea * (lastAccuracy / 100) * 20 * combo);
      const bonus = Math.max(30, accBonus);
      totalAccuracyBonus += bonus;
      score += bonus;
      if (score > bestScore) {
        bestScore = score;
        localStorage.setItem("obsidian_best_v1", String(bestScore));
      }
      closedTerritories.push([...activeBoundary]);
      if (closedTerritories.length > 6) closedTerritories.shift();
      audio.playCollect(combo + 2);
      spawnParticles(center.x, center.y, "#34d399", 22, 220);
      resultAnimations.push({ x: center.x, y: center.y, radius: 10, maxRadius: 95, color: "#34d399", life: 0.65, maxLife: 0.65 });
      showBoundaryFeedback(`SUCCESS! ${lastAccuracy}% ACCURACY (+${bonus})`, "#34d399");
      territoriesClaimed++;
      const laneIdx = center.x < width / 2 ? 0 : 1;
      const lane = lanes[laneIdx];
      if (!lane.completed) {
        lane.claimed++;
        if (lane.claimed >= lane.goal) {
          lane.completed = true;
          const laneBonus = 100 * selectedLevel;
          score += laneBonus;
          resultAnimations.push({
            x: laneIdx === 0 ? width * 0.25 : width * 0.75,
            y: height * 0.5,
            radius: 15,
            maxRadius: 160,
            color: lane.color,
            life: 0.9,
            maxLife: 0.9,
          });
          showBoundaryFeedback(`${lane.name.toUpperCase()} COMPLETE! +${laneBonus}`, lane.color);
        }
      }
      if (tutorialStep === 2) {
        tutorialStep = 3;
        updateTutorialUI();
      }
      if (lanes[0].completed && lanes[1].completed) {
        activeBoundary = [];
        updateHUD();
        triggerVictory();
        return;
      }
      generateTargetArea();
    } else {
      combo = 1;
      shakeTime = 0.22;
      audio.playHit();
      spawnParticles(center.x, center.y, "#f43f5e", 20, 210);
      resultAnimations.push({ x: center.x, y: center.y, radius: 10, maxRadius: 85, color: "#f43f5e", life: 0.6, maxLife: 0.6 });
      showBoundaryFeedback(`MISSED TARGET (${lastAccuracy}% ACC)`, "#f43f5e");
    }

    activeBoundary = [];
    updateHUD();
  }

  // Input
  const keys = new Set();
  const pointer = { active: false, x: width / 2, y: height / 2 };

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    keys.add(k);
    if (k === " " && state === STATE.PLAYING) {
      e.preventDefault();
      triggerDash();
    } else if ((k === "e" || k === "enter") && state === STATE.PLAYING) {
      e.preventDefault();
      addBoundaryVertex(player.x, player.y);
    } else if (k === "c" && state === STATE.PLAYING) {
      closeBoundary();
    } else if ((k === "x" || k === "backspace") && state === STATE.PLAYING) {
      activeBoundary.pop();
      audio.playClick();
    } else if ((k === "p" || k === "escape") && (state === STATE.PLAYING || state === STATE.PAUSED)) {
      togglePause();
    }
  });

  window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));

  canvas.addEventListener("pointerdown", (e) => {
    if (state !== STATE.PLAYING) return;
    if (e.button === 0) {
      addBoundaryVertex(e.clientX, e.clientY);
    }
    pointer.active = true;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  });
  window.addEventListener("pointermove", (e) => {
    hoverSnap.x = snapToGrid(e.clientX);
    hoverSnap.y = snapToGrid(e.clientY);
    hoverSnap.valid = isSegmentValid(activeBoundary, hoverSnap, false);
    if (!pointer.active) return;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  });
  window.addEventListener("pointerup", () => {
    pointer.active = false;
  });

  function triggerDash() {
    if (player.dashCooldown > 0) return;
    player.dashTimer = 0.16;
    player.dashCooldown = 1.1;
    player.invulnTimer = Math.max(player.invulnTimer, 0.2);
    audio.playDash();
    spawnParticles(player.x, player.y, "#22d3ee", 14, 220);
  }

  function resetGame() {
    const cfg = LEVELS[selectedLevel];
    score = 0;
    displayedScore = 0;
    combo = 1;
    comboTimer = 0;
    elapsed = 0;
    shakeTime = 0;

    player.x = width / 2;
    player.y = height / 2;
    planimeter.smoothX = player.x;
    planimeter.smoothY = player.y;
    player.wheelAngle = 0;
    player.lastTickAngle = 0;
    player.vx = 0;
    player.vy = 0;
    player.health = player.maxHealth;
    player.dashCooldown = 0;
    player.dashTimer = 0;
    player.invulnTimer = 0.5;
    player.trail = [];

    shards = [];
    hazards = [];
    particles = [];
    activeBoundary = [];
    closedTerritories = [];
    resultAnimations = [];
    visibilityZones = [];
    shatteringBoundaries = [];
    boundaryScheduleTimer = 5;
    visSpawnTimer = 2.5;
    lastMeasuredArea = 0;
    lastAccuracy = null;
    levelTimer = 60;
    lastWarnSec = 16;
    totalAccuracyBonus = 0;
    territoriesClaimed = 0;
    timerCard.classList.remove("timer-warning");
    lanes = [
      { name: "Ember Lane", claimed: 0, goal: 2, completed: false, color: "#ff6b2b" },
      { name: "Crystal Lane", claimed: 0, goal: 2, completed: false, color: "#22d3ee" },
    ];
    tutorialStep = selectedLevel === 1 ? 1 : 0;
    generateTargetArea();
    boundaryFeedback.timer = 0;

    for (let i = 0; i < 4; i++) spawnShard();
    for (let i = 0; i < cfg.hazardBase; i++) spawnHazard();
    updateHUD();
  }

  function spawnShard() {
    const pad = 64;
    shards.push({
      x: pad + Math.random() * Math.max(40, width - pad * 2),
      y: pad + Math.random() * Math.max(40, height - pad * 2),
      radius: 9,
      pulse: Math.random() * Math.PI * 2,
    });
  }

  function spawnHazard() {
    const cfg = LEVELS[selectedLevel];
    const edge = Math.floor(Math.random() * 4);
    let x, y;
    if (edge === 0) { x = Math.random() * width; y = -24; }
    else if (edge === 1) { x = width + 24; y = Math.random() * height; }
    else if (edge === 2) { x = Math.random() * width; y = height + 24; }
    else { x = -24; y = Math.random() * height; }

    const angle = Math.atan2(player.y - y, player.x - x) + (Math.random() - 0.5) * 0.6;
    const speed = (135 + Math.min(elapsed * 2.5, 190) + Math.random() * 60) * cfg.speedMult;

    hazards.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 12 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 5,
    });
  }

  function spawnParticles(x, y, color, count = 12, maxSpeed = 180) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = Math.random() * maxSpeed + 30;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.45 + Math.random() * 0.3,
        maxLife: 0.75,
        color,
        size: Math.random() * 3 + 1.5,
      });
    }
  }

  function updateHUD() {
    scoreEl.textContent = Math.round(displayedScore);
    bestEl.textContent = bestScore;
    comboEl.textContent = `x${combo}`;
    levelEl.textContent = selectedLevel;
    targetAreaEl.textContent = `${targetShape} ${targetArea}`;
    measuredAreaEl.textContent = lastMeasuredArea;
    accuracyEl.textContent = lastAccuracy === null ? "--%" : `${lastAccuracy}%`;
    timerEl.textContent = `${Math.ceil(levelTimer)}s`;
    lane1Text.textContent = `${Math.min(lanes[0].claimed, lanes[0].goal)}/${lanes[0].goal}`;
    lane2Text.textContent = `${Math.min(lanes[1].claimed, lanes[1].goal)}/${lanes[1].goal}`;
    lane1Fill.style.width = `${Math.min(100, (lanes[0].claimed / lanes[0].goal) * 100)}%`;
    lane2Fill.style.width = `${Math.min(100, (lanes[1].claimed / lanes[1].goal) * 100)}%`;
    const pct = Math.max(0, (player.health / player.maxHealth) * 100);
    healthFill.style.width = `${pct}%`;
    healthFill.style.background =
      pct > 40
        ? "linear-gradient(90deg, #ff6b2b, #fbbf24)"
        : "linear-gradient(90deg, #f43f5e, #fb923c)";
  }

  function updateQuarryAmbience(dt) {
    for (const c of quarryCrystals) {
      c.phase += dt * 1.8;
    }
    for (const e of embers) {
      e.y -= e.vy * dt;
      e.x += e.vx * dt;
      if (e.y < -10) {
        e.y = height + 10;
        e.x = Math.random() * width;
      }
    }
    for (const w of windParticles) {
      w.x += w.vx * dt;
      w.y += w.vy * dt;
      if (w.x > width + 60) {
        w.x = -60;
        w.y = Math.random() * height;
      }
    }
    for (const f of fogLayers) {
      f.x += f.vx * dt;
      if (f.x > width + f.r) f.x = -f.r;
      if (f.x < -f.r) f.x = width + f.r;
    }
    if (state === STATE.PLAYING) {
      windSoundTimer -= dt;
      if (windSoundTimer <= 0) {
        windSoundTimer = 6 + Math.random() * 5;
        audio.playWindGust();
      }
    }
  }

  function update(dt) {
    const cfg = LEVELS[selectedLevel];
    elapsed += dt;
    if (displayedScore < score) {
      displayedScore = Math.min(score, displayedScore + Math.max(1, (score - displayedScore) * 10 * dt));
      scoreEl.textContent = Math.round(displayedScore);
    }
    levelTimer = Math.max(0, levelTimer - dt);
    const ceilSec = Math.ceil(levelTimer);
    timerEl.textContent = `${ceilSec}s`;
    if (ceilSec <= 15 && ceilSec > 0) {
      timerCard.classList.add("timer-warning");
      if (ceilSec < lastWarnSec) {
        lastWarnSec = ceilSec;
        audio.playClick();
      }
    } else {
      timerCard.classList.remove("timer-warning");
    }
    if (levelTimer <= 0) {
      endGame();
      return;
    }
    if (boundaryFeedback.timer > 0) boundaryFeedback.timer = Math.max(0, boundaryFeedback.timer - dt);
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
    if (player.dashCooldown > 0) player.dashCooldown = Math.max(0, player.dashCooldown - dt);
    if (player.dashTimer > 0) player.dashTimer = Math.max(0, player.dashTimer - dt);
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);

    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) {
        combo = 1;
        updateHUD();
      }
    }

    let dx = 0;
    let dy = 0;
    if (keys.has("w") || keys.has("arrowup")) dy -= 1;
    if (keys.has("s") || keys.has("arrowdown")) dy += 1;
    if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
    if (keys.has("d") || keys.has("arrowright")) dx += 1;

    if (dx === 0 && dy === 0 && pointer.active) {
      const pdx = pointer.x - player.x;
      const pdy = pointer.y - player.y;
      const dist = Math.hypot(pdx, pdy);
      if (dist > 8) {
        dx = pdx / dist;
        dy = pdy / dist;
      }
    } else if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    }

    const mult = player.dashTimer > 0 ? 2.45 : 1;
    player.vx = dx * player.speed * mult;
    player.vy = dy * player.speed * mult;
    player.x = Math.max(player.radius, Math.min(width - player.radius, player.x + player.vx * dt));
    player.y = Math.max(player.radius, Math.min(height - player.radius, player.y + player.vy * dt));

    player.trail.push({ x: player.x, y: player.y, alpha: 0.7 });
    if (player.trail.length > 22) player.trail.shift();
    for (const t of player.trail) t.alpha *= 0.91;

    // Smooth planimeter tracer interpolation & tracing wheel rotation
    const lerp = 1 - Math.exp(-16 * dt);
    const prevX = planimeter.smoothX;
    const prevY = planimeter.smoothY;
    planimeter.smoothX += (player.x - planimeter.smoothX) * lerp;
    planimeter.smoothY += (player.y - planimeter.smoothY) * lerp;

    const moveDist = Math.hypot(planimeter.smoothX - prevX, planimeter.smoothY - prevY);
    if (moveDist > 0.2) {
      player.wheelAngle += moveDist * 0.085;
      player.measuredArea += moveDist * 0.12;
      if (Math.abs(player.wheelAngle - player.lastTickAngle) >= Math.PI / 4) {
        player.lastTickAngle = player.wheelAngle;
        audio.playWheelTick(Math.min(1, moveDist / 12));
      }
    }

    // 2-bone Inverse Kinematics for articulated planimeter arm
    planimeter.poleX = width * 0.12;
    planimeter.poleY = height * 0.85;
    const dxArm = planimeter.smoothX - planimeter.poleX;
    const dyArm = planimeter.smoothY - planimeter.poleY;
    const distArm = Math.max(20, Math.hypot(dxArm, dyArm));
    const L1 = Math.max(distArm * 0.56, Math.min(width, height) * 0.42);
    const L2 = L1;
    const clampedD = Math.min(distArm, L1 + L2 - 4);
    const baseAngle = Math.atan2(dyArm, dxArm);
    const cosA = Math.max(-1, Math.min(1, (L1 * L1 + clampedD * clampedD - L2 * L2) / (2 * L1 * clampedD)));
    const bendAngle = Math.acos(cosA);
    planimeter.elbowX = planimeter.poleX + Math.cos(baseAngle - bendAngle) * L1;
    planimeter.elbowY = planimeter.poleY + Math.sin(baseAngle - bendAngle) * L1;

    for (let i = shards.length - 1; i >= 0; i--) {
      const s = shards[i];
      s.pulse += dt * 4;
      if (Math.hypot(player.x - s.x, player.y - s.y) < player.radius + s.radius + 4) {
        shards.splice(i, 1);
        score += 10 * combo;
        combo = Math.min(12, combo + 1);
        comboTimer = 3.2;
        if (score > bestScore) {
          bestScore = score;
          localStorage.setItem("obsidian_best_v1", String(bestScore));
        }
        audio.playCollect(combo);
        spawnParticles(s.x, s.y, "#fbbf24", 12, 170);
        spawnShard();
        updateHUD();
      }
    }

    const targetHazards = Math.min(cfg.hazardMax, cfg.hazardBase + Math.floor(elapsed / 8));
    if (hazards.length < targetHazards && Math.random() < dt * 1.4) {
      spawnHazard();
    }

    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.rot += h.rotSpeed * dt;

      if (h.x < -60 || h.x > width + 60 || h.y < -60 || h.y > height + 60) {
        hazards.splice(i, 1);
        continue;
      }

      if (
        player.invulnTimer <= 0 &&
        Math.hypot(player.x - h.x, player.y - h.y) < player.radius + h.radius - 2
      ) {
        hazards.splice(i, 1);
        player.health -= 25;
        player.invulnTimer = 0.8;
        combo = 1;
        shakeTime = 0.25;
        audio.playHit();
        spawnParticles(player.x, player.y, "#f43f5e", 20, 240);
        updateHUD();

        if (player.health <= 0) {
          endGame();
          return;
        }
      }
    }

    // Restricted Zones (Broken Glass / Dangerous Boundaries)
    for (const rz of restrictedZones) {
      rz.phase += dt * 3;
      if (
        player.invulnTimer <= 0 &&
        Math.hypot(player.x - rz.x, player.y - rz.y) < rz.r + player.radius - 4
      ) {
        player.health -= 15;
        player.invulnTimer = 0.9;
        shakeTime = 0.25;
        combo = 1;
        audio.playGlassShatter();
        spawnParticles(player.x, player.y, "#e2e8f0", 20, 260);
        spawnParticles(player.x, player.y, "#f43f5e", 12, 200);
        showBoundaryFeedback("SHATTERED IN RESTRICTED ZONE!", "#f43f5e");
        updateHUD();
        if (player.health <= 0) {
          endGame();
          return;
        }
      }
    }

    // Moving Glass Obstacles (Smooth Patrol Paths & Collision)
    for (const mg of movingGlassObstacles) {
      mg.phase += dt * mg.freq;
      mg.x = mg.baseX + Math.sin(mg.phase) * mg.ampX;
      mg.y = mg.baseY + Math.cos(mg.phase * 0.8) * mg.ampY;
      mg.rot += dt * 1.8;

      if (
        player.invulnTimer <= 0 &&
        Math.hypot(player.x - mg.x, player.y - mg.y) < player.radius + mg.r - 2
      ) {
        player.health -= 20;
        player.invulnTimer = 0.85;
        shakeTime = 0.25;
        combo = 1;
        audio.playGlassShatter();
        spawnParticles(player.x, player.y, "#e2e8f0", 18, 250);
        spawnParticles(mg.x, mg.y, "#38bdf8", 12, 200);
        showBoundaryFeedback("GLASS OBSTACLE IMPACT!", "#f43f5e");
        updateHUD();
        if (player.health <= 0) {
          endGame();
          return;
        }
      }
    }

    // Temporary Visibility Zones (reveal hidden objectives + countdown + warning)
    visSpawnTimer -= dt;
    if (visSpawnTimer <= 0 && visibilityZones.length < 2) {
      visSpawnTimer = 7;
      const vx = 100 + Math.random() * Math.max(80, width - 200);
      const vy = 100 + Math.random() * Math.max(80, height - 200);
      visibilityZones.push({ x: vx, y: vy, r: 10, maxR: 120, life: 5.5, maxLife: 5.5, warnTick: 3 });
      audio.playArmLatch();
    }
    for (let i = visibilityZones.length - 1; i >= 0; i--) {
      const vz = visibilityZones[i];
      vz.life -= dt;
      vz.r += (vz.maxR - vz.r) * Math.min(1, dt * 8);
      if (vz.life <= 2.2 && Math.ceil(vz.life) < vz.warnTick) {
        vz.warnTick = Math.ceil(vz.life);
        audio.playClick();
      }
      if (vz.life <= 0) visibilityZones.splice(i, 1);
    }

    // Scheduled Shattering Boundaries (Warning -> Active Fracture -> Shatter)
    boundaryScheduleTimer -= dt;
    if (boundaryScheduleTimer <= 0 && shatteringBoundaries.length < 2) {
      boundaryScheduleTimer = Math.max(4, 9 - selectedLevel);
      const isHoriz = Math.random() < 0.5;
      shatteringBoundaries.push({
        isHoriz,
        pos: isHoriz ? 120 + Math.random() * Math.max(60, height - 240) : 120 + Math.random() * Math.max(60, width - 240),
        warnTimer: 1.6,
        activeTimer: 2.2,
      });
      audio.playClick();
    }
    for (let i = shatteringBoundaries.length - 1; i >= 0; i--) {
      const sb = shatteringBoundaries[i];
      if (sb.warnTimer > 0) {
        sb.warnTimer -= dt;
        if (sb.warnTimer <= 0) audio.playGlassShatter();
      } else {
        sb.activeTimer -= dt;
        const dist = sb.isHoriz ? Math.abs(player.y - sb.pos) : Math.abs(player.x - sb.pos);
        if (player.invulnTimer <= 0 && dist < player.radius + 6) {
          player.health -= 20;
          player.invulnTimer = 0.85;
          shakeTime = 0.28;
          combo = 1;
          audio.playGlassShatter();
          spawnParticles(player.x, player.y, "#f43f5e", 18, 250);
          showBoundaryFeedback("FRACTURE LINE HIT!", "#f43f5e");
          updateHUD();
          if (player.health <= 0) {
            endGame();
            return;
          }
        }
        if (sb.activeTimer <= 0) shatteringBoundaries.splice(i, 1);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = resultAnimations.length - 1; i >= 0; i--) {
      const r = resultAnimations[i];
      r.life -= dt;
      const t = 1 - r.life / r.maxLife;
      r.radius = 10 + t * r.maxRadius;
      if (r.life <= 0) resultAnimations.splice(i, 1);
    }
  }

  function drawQuarryBackground(timeSec) {
    // Volcanic magma underglow
    const lavaGlow = ctx.createRadialGradient(
      width * 0.5,
      height * 1.05,
      20,
      width * 0.5,
      height * 0.85,
      Math.max(width, height) * 0.75
    );
    const pulse = 0.16 + Math.sin(timeSec * 1.4) * 0.04;
    lavaGlow.addColorStop(0, `rgba(255, 90, 31, ${pulse})`);
    lavaGlow.addColorStop(0.5, "rgba(130, 24, 48, 0.08)");
    lavaGlow.addColorStop(1, "rgba(7, 5, 10, 0)");
    ctx.fillStyle = lavaGlow;
    ctx.fillRect(0, 0, width, height);

    // Irregular fractured quarry grid
    ctx.strokeStyle = "rgba(255, 145, 77, 0.045)";
    ctx.lineWidth = 1;
    const grid = 52;
    for (let x = 0; x < width; x += grid) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + Math.sin(x * 0.02) * 10, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += grid) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y + Math.cos(y * 0.02) * 10);
      ctx.stroke();
    }

    // Broken Glass Restricted Zones & Animated Cracks
    for (const rz of restrictedZones) {
      const pulse = 0.35 + Math.sin(rz.phase) * 0.15;
      ctx.save();
      ctx.translate(rz.x, rz.y);
      ctx.fillStyle = `rgba(244, 63, 94, ${pulse * 0.35})`;
      ctx.strokeStyle = `rgba(244, 63, 94, ${pulse + 0.3})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, rz.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Animated glass cracks
      ctx.strokeStyle = "rgba(226, 232, 240, 0.6)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + Math.sin(rz.phase * 0.5) * 0.05;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * rz.r * 0.9, Math.sin(a) * rz.r * 0.9);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(244, 63, 94, 0.85)";
      ctx.font = "700 10px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("RESTRICTED", 0, 4);
      ctx.restore();
    }

    // Two Independent Quarry Lanes Divider & Narrow Interconnected Pathways
    ctx.save();
    ctx.strokeStyle = "rgba(251, 191, 36, 0.28)";
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Narrow glowing pathways bridging the two quarry lanes
    [height * 0.3, height * 0.7].forEach((py) => {
      ctx.fillStyle = "rgba(34, 211, 238, 0.08)";
      ctx.fillRect(width * 0.42, py - 24, width * 0.16, 48);
      ctx.strokeStyle = "rgba(34, 211, 238, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(width * 0.42, py - 24, width * 0.16, 48);
    });
    ctx.restore();

    // Glowing quarry crystals along the cavern walls
    for (const c of quarryCrystals) {
      const glow = 0.55 + Math.sin(c.phase) * 0.25;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.angle);
      ctx.globalAlpha = glow;
      ctx.fillStyle = c.color;
      ctx.shadowColor = c.color;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(0, -c.size);
      ctx.lineTo(c.size * 0.42, 0);
      ctx.lineTo(0, c.size * 0.7);
      ctx.lineTo(-c.size * 0.42, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Rising volcanic embers
    for (const e of embers) {
      ctx.fillStyle = `rgba(255, 145, 77, ${e.alpha})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wind streak particles
    ctx.save();
    ctx.lineWidth = 1.2;
    for (const w of windParticles) {
      ctx.strokeStyle = `rgba(226, 232, 240, ${w.alpha})`;
      ctx.beginPath();
      ctx.moveTo(w.x, w.y);
      ctx.lineTo(w.x - w.len, w.y - w.vy * 0.15);
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw(timestamp) {
    ctx.save();
    ctx.clearRect(0, 0, width, height);

    if (shakeTime > 0) {
      const mag = shakeTime * 22;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    drawQuarryBackground(timestamp / 1000);

    if (state !== STATE.MENU) {
      // Closed Territories
      for (const poly of closedTerritories) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(poly[0].x, poly[0].y);
        for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i].x, poly[i].y);
        ctx.closePath();
        ctx.fillStyle = "rgba(52, 211, 153, 0.12)";
        ctx.fill();
        ctx.strokeStyle = "rgba(52, 211, 153, 0.65)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // Active Territory Boundary & Grid Snap Preview
      if (activeBoundary.length > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(activeBoundary[0].x, activeBoundary[0].y);
        for (let i = 1; i < activeBoundary.length; i++) {
          ctx.lineTo(activeBoundary[i].x, activeBoundary[i].y);
        }
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 2.5;
        ctx.stroke();

        const lastPt = activeBoundary[activeBoundary.length - 1];
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(lastPt.x, lastPt.y);
        ctx.lineTo(hoverSnap.x, hoverSnap.y);
        ctx.strokeStyle = hoverSnap.valid ? "#34d399" : "#f43f5e";
        ctx.stroke();
        ctx.setLineDash([]);

        for (let i = 0; i < activeBoundary.length; i++) {
          ctx.fillStyle = i === 0 ? "#fbbf24" : "#22d3ee";
          ctx.beginPath();
          ctx.arc(activeBoundary[i].x, activeBoundary[i].y, i === 0 ? 6 : 4, 0, Math.PI * 2);
          ctx.fill();
        }
        if (
          activeBoundary.length >= 3 &&
          Math.hypot(hoverSnap.x - activeBoundary[0].x, hoverSnap.y - activeBoundary[0].y) < GRID_SIZE * 0.65
        ) {
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(activeBoundary[0].x, activeBoundary[0].y, 12, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Snapped Grid Cursor Indicator
      ctx.save();
      ctx.strokeStyle = hoverSnap.valid ? "rgba(34, 211, 238, 0.6)" : "rgba(244, 63, 94, 0.85)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(hoverSnap.x, hoverSnap.y, 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Valid/Invalid Boundary Feedback Banner
      if (boundaryFeedback.timer > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, boundaryFeedback.timer * 1.5);
        ctx.font = "700 14px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = boundaryFeedback.color;
        ctx.fillText(boundaryFeedback.text, width / 2, 92);
        ctx.restore();
      }

      // Moving Glass Obstacles
      for (const mg of movingGlassObstacles) {
        ctx.save();
        ctx.translate(mg.x, mg.y);
        ctx.rotate(mg.rot);
        ctx.fillStyle = "rgba(226, 232, 240, 0.25)";
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(0, -mg.r);
        ctx.lineTo(mg.r * 0.8, 0);
        ctx.lineTo(0, mg.r);
        ctx.lineTo(-mg.r * 0.8, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Shards
      for (const s of shards) {
        const r = s.radius + Math.sin(s.pulse) * 2;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.pulse * 0.4);
        ctx.fillStyle = "#fbbf24";
        ctx.shadowColor = "#fbbf24";
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r, 0);
        ctx.lineTo(0, r);
        ctx.lineTo(-r, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Hazards
      for (const h of hazards) {
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(h.rot);
        ctx.fillStyle = "#f43f5e";
        ctx.shadowColor = "#f43f5e";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI * 2) / 3;
          const px = Math.cos(a) * h.radius;
          const py = Math.sin(a) * h.radius;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Planimeter swept area trace
      if (player.trail.length > 2) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(player.trail[0].x, player.trail[0].y);
        for (let i = 1; i < player.trail.length; i++) {
          ctx.lineTo(player.trail[i].x, player.trail[i].y);
        }
        ctx.strokeStyle = "rgba(34, 211, 238, 0.35)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }

      // Articulated Planimeter Arm (Pole -> Elbow -> Tracer)
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(planimeter.poleX, planimeter.poleY);
      ctx.lineTo(planimeter.elbowX, planimeter.elbowY);
      ctx.lineTo(planimeter.smoothX, planimeter.smoothY);
      ctx.stroke();

      // Pole & Elbow joints
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(planimeter.poleX, planimeter.poleY, 7, 0, Math.PI * 2);
      ctx.arc(planimeter.elbowX, planimeter.elbowY, 5, 0, Math.PI * 2);
      ctx.fill();

      // Movable Rotating Tracing Wheel at Tracer Head
      ctx.translate(planimeter.smoothX, planimeter.smoothY);
      ctx.rotate(player.wheelAngle);
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, player.radius + 7, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (player.radius + 2), Math.sin(a) * (player.radius + 2));
        ctx.lineTo(Math.cos(a) * (player.radius + 9), Math.sin(a) * (player.radius + 9));
        ctx.stroke();
      }
      ctx.restore();

      // Player Tracer Core
      if (player.invulnTimer <= 0 || Math.floor(player.invulnTimer * 16) % 2 === 0) {
        ctx.save();
        ctx.fillStyle = "#22d3ee";
        ctx.shadowColor = "#22d3ee";
        ctx.shadowBlur = 22;
        ctx.beginPath();
        ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(player.x, player.y, player.radius * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Scheduled Shattering Boundaries (Warning & Fracture Line)
      for (const sb of shatteringBoundaries) {
        ctx.save();
        if (sb.warnTimer > 0) {
          ctx.strokeStyle = "rgba(251, 191, 36, 0.7)";
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 8]);
        } else {
          ctx.strokeStyle = "#f43f5e";
          ctx.lineWidth = 5;
          ctx.shadowColor = "#f43f5e";
          ctx.shadowBlur = 16;
        }
        ctx.beginPath();
        if (sb.isHoriz) {
          ctx.moveTo(0, sb.pos);
          ctx.lineTo(width, sb.pos);
        } else {
          ctx.moveTo(sb.pos, 0);
          ctx.lineTo(sb.pos, height);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Particles
      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Success / Error Expanding Rings
      for (const r of resultAnimations) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, r.life / r.maxLife);
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      // Animated Fog Layers (gradually reduces visibility)
      const fogDensity = Math.min(0.42, 0.08 + elapsed * 0.006);
      for (const f of fogLayers) {
        const grad = ctx.createRadialGradient(f.x, f.y, f.r * 0.1, f.x, f.y, f.r);
        grad.addColorStop(0, `rgba(18, 12, 28, ${fogDensity})`);
        grad.addColorStop(1, "rgba(18, 12, 28, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Core Lantern Lighting around Tracer
      const light = ctx.createRadialGradient(
        planimeter.smoothX,
        planimeter.smoothY,
        12,
        planimeter.smoothX,
        planimeter.smoothY,
        170
      );
      light.addColorStop(0, "rgba(34, 211, 238, 0.12)");
      light.addColorStop(1, "rgba(34, 211, 238, 0)");
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.arc(planimeter.smoothX, planimeter.smoothY, 170, 0, Math.PI * 2);
      ctx.fill();

      // Temporary Visibility Zones (Reveal Rings & Countdown)
      for (const vz of visibilityZones) {
        const isWarn = vz.life <= 2.0;
        ctx.save();
        const revealGrad = ctx.createRadialGradient(vz.x, vz.y, 10, vz.x, vz.y, vz.r);
        revealGrad.addColorStop(0, "rgba(56, 189, 248, 0.22)");
        revealGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = revealGrad;
        ctx.beginPath();
        ctx.arc(vz.x, vz.y, vz.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = isWarn ? "#f43f5e" : "#38bdf8";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(vz.x, vz.y, vz.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = isWarn ? "#f43f5e" : "#e0f2fe";
        ctx.font = "700 11px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`REVEAL ${vz.life.toFixed(1)}s`, vz.x, vz.y - vz.r - 6);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  function loop(timestamp) {
    const dt = Math.min(0.05, (timestamp - lastTime) / 1000 || 0);
    lastTime = timestamp;

    updateQuarryAmbience(dt);
    if (state === STATE.PLAYING) {
      update(dt);
    }
    draw(timestamp);
    requestAnimationFrame(loop);
  }

  // Modal Navigation Helpers
  const allModals = [
    startModal,
    levelsModal,
    instructionsModal,
    settingsModal,
    creditsModal,
    pauseModal,
    victoryModal,
    gameOverModal,
  ];

  function showModal(modal) {
    allModals.forEach((m) => m.classList.add("hidden"));
    if (modal) modal.classList.remove("hidden");
  }

  function startGame() {
    audio.playClick();
    audio.startMusic();
    resetGame();
    state = STATE.PLAYING;
    overlay.classList.add("hidden");
    hud.classList.remove("hidden");
    showModal(null);
    updateTutorialUI();
  }

  function triggerVictory() {
    state = STATE.GAMEOVER;
    audio.stopMusic();
    audio.playVictoryFanfare();
    const stars = levelTimer >= 35 ? 3 : levelTimer >= 18 ? 2 : 1;
    const timeBonus = Math.ceil(levelTimer) * 15 * selectedLevel;
    const reward = stars * 150 * selectedLevel + timeBonus;
    score += reward;
    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem("obsidian_best_v1", String(bestScore));
    }
    let unlockMsg = "";
    if (selectedLevel >= unlockedLevel && selectedLevel < 5) {
      unlockedLevel = selectedLevel + 1;
      localStorage.setItem("obsidian_unlocked_v1", String(unlockedLevel));
      syncLevelLocks();
      unlockMsg = ` • LEVEL ${unlockedLevel} UNLOCKED!`;
    }
    const achievement =
      lastAccuracy >= 90 ? " • Achievement: Precision Master!" : levelTimer >= 30 ? " • Achievement: Speed Runner!" : "";
    spawnParticles(width / 2, height / 2, "#fbbf24", 40, 320);
    victoryStarsEl.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    victoryRewardEl.textContent = `Territories: ${territoriesClaimed} • Acc Bonus: +${totalAccuracyBonus} • Time Bonus: +${timeBonus}${achievement}${unlockMsg}`;
    victoryScoreEl.textContent = score;
    victoryTimeEl.textContent = `${Math.ceil(levelTimer)}s`;
    nextLevelBtn.classList.toggle("hidden", selectedLevel >= 5);
    tutorialBanner.classList.add("hidden");
    overlay.classList.remove("hidden");
    showModal(victoryModal);
  }

  function returnToMenu() {
    audio.playClick();
    state = STATE.MENU;
    hud.classList.add("hidden");
    audioPanel.classList.add("hidden");
    overlay.classList.remove("hidden");
    showModal(startModal);
  }

  function togglePause() {
    if (state === STATE.PLAYING) {
      state = STATE.PAUSED;
      audio.playClick();
      overlay.classList.remove("hidden");
      showModal(pauseModal);
    } else if (state === STATE.PAUSED) {
      state = STATE.PLAYING;
      audio.playClick();
      overlay.classList.add("hidden");
      showModal(null);
    }
  }

  function endGame() {
    state = STATE.GAMEOVER;
    audio.stopMusic();
    audio.playGameOver();
    finalScoreEl.textContent = score;
    finalBestEl.textContent = bestScore;
    overlay.classList.remove("hidden");
    showModal(gameOverModal);
  }

  // Menu & Modal Bindings
  document.getElementById("startBtn").addEventListener("click", startGame);
  document.getElementById("playSelectedLevelBtn").addEventListener("click", startGame);
  document.getElementById("restartBtn").addEventListener("click", startGame);
  document.getElementById("restartFromPauseBtn").addEventListener("click", startGame);
  document.getElementById("resumeBtn").addEventListener("click", togglePause);
  document.getElementById("pauseBtn").addEventListener("click", togglePause);
  document.getElementById("quitToMenuBtn").addEventListener("click", returnToMenu);
  document.getElementById("gameOverMenuBtn").addEventListener("click", returnToMenu);
  document.getElementById("victoryMenuBtn").addEventListener("click", returnToMenu);
  nextLevelBtn.addEventListener("click", () => {
    if (selectedLevel < 5) selectedLevel++;
    startGame();
  });
  skipTutorialBtn.addEventListener("click", () => {
    tutorialStep = 0;
    updateTutorialUI();
  });

  document.getElementById("levelsBtn").addEventListener("click", () => {
    audio.playClick();
    audio.startMusic();
    showModal(levelsModal);
  });
  document.getElementById("instructionsBtn").addEventListener("click", () => {
    audio.playClick();
    audio.startMusic();
    showModal(instructionsModal);
  });
  document.getElementById("settingsBtn").addEventListener("click", () => {
    audio.playClick();
    audio.startMusic();
    showModal(settingsModal);
  });
  document.getElementById("creditsBtn").addEventListener("click", () => {
    audio.playClick();
    audio.startMusic();
    showModal(creditsModal);
  });

  document.querySelectorAll("[data-back]").forEach((btn) => {
    btn.addEventListener("click", () => {
      audio.playClick();
      showModal(document.getElementById(btn.dataset.back));
    });
  });

  document.querySelectorAll(".level-card").forEach((card) => {
    card.addEventListener("click", () => {
      const lvl = Number(card.dataset.level);
      if (lvl > unlockedLevel) {
        audio.playHit();
        return;
      }
      audio.playClick();
      selectedLevel = lvl;
      document.querySelectorAll(".level-card").forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
    });
  });

  // Audio Controls Sync
  audioToggleBtn.addEventListener("click", () => {
    audio.playClick();
    audioPanel.classList.toggle("hidden");
  });
  closeAudioBtn.addEventListener("click", () => {
    audio.playClick();
    audioPanel.classList.add("hidden");
  });

  function syncAudioUI() {
    const m = Math.round(audio.volumes.master * 100);
    const mu = Math.round(audio.volumes.music * 100);
    const s = Math.round(audio.volumes.sfx * 100);

    masterSlider.value = m;
    musicSlider.value = mu;
    sfxSlider.value = s;
    masterPct.textContent = `${m}%`;
    musicPct.textContent = `${mu}%`;
    sfxPct.textContent = `${s}%`;

    menuMasterSlider.value = m;
    menuMusicSlider.value = mu;
    menuSfxSlider.value = s;
    menuMasterPct.textContent = `${m}%`;
    menuMusicPct.textContent = `${mu}%`;
    menuSfxPct.textContent = `${s}%`;

    const muteLabel = audio.muted ? "Unmute All" : "Mute All";
    muteAllBtn.textContent = muteLabel;
    menuMuteBtn.textContent = muteLabel;
    audioToggleBtn.classList.toggle("muted", audio.muted);
  }
  syncAudioUI();

  [
    [masterSlider, "master"],
    [musicSlider, "music"],
    [sfxSlider, "sfx"],
    [menuMasterSlider, "master"],
    [menuMusicSlider, "music"],
    [menuSfxSlider, "sfx"],
  ].forEach(([slider, channel]) => {
    slider.addEventListener("input", (e) => {
      audio.setVolume(channel, Number(e.target.value) / 100);
      syncAudioUI();
    });
  });

  [muteAllBtn, menuMuteBtn].forEach((btn) => {
    btn.addEventListener("click", () => {
      audio.toggleMute();
      syncAudioUI();
    });
  });

  requestAnimationFrame(loop);
})();
