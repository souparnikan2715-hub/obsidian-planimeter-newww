/**
 * Obsidian Planimeter — Smooth 60fps Canvas 2D Arcade Game
 */
(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const audio = window.soundEngine;

  // HUD & UI Elements
  const scoreEl = document.getElementById("scoreValue");
  const bestEl = document.getElementById("bestValue");
  const comboEl = document.getElementById("comboValue");
  const healthFill = document.getElementById("healthFill");

  const overlay = document.getElementById("overlay");
  const startModal = document.getElementById("startModal");
  const pauseModal = document.getElementById("pauseModal");
  const gameOverModal = document.getElementById("gameOverModal");
  const finalScoreEl = document.getElementById("finalScore");
  const finalBestEl = document.getElementById("finalBest");

  const audioPanel = document.getElementById("audioPanel");
  const audioToggleBtn = document.getElementById("audioToggleBtn");
  const closeAudioBtn = document.getElementById("closeAudioBtn");
  const muteAllBtn = document.getElementById("muteAllBtn");

  const masterSlider = document.getElementById("masterVol");
  const musicSlider = document.getElementById("musicVol");
  const sfxSlider = document.getElementById("sfxVol");
  const masterPct = document.getElementById("masterVolPct");
  const musicPct = document.getElementById("musicVolPct");
  const sfxPct = document.getElementById("sfxVolPct");

  // Responsive HiDPI Canvas Sizing
  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  // Game State
  const STATE = { MENU: 0, PLAYING: 1, PAUSED: 2, GAMEOVER: 3 };
  let state = STATE.MENU;
  let score = 0;
  let bestScore = Number(localStorage.getItem("obsidian_best_v1") || 0);
  let combo = 1;
  let comboTimer = 0;
  let shakeTime = 0;
  let lastTime = 0;
  let elapsed = 0;

  bestEl.textContent = bestScore;

  // Player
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
  };

  // Entities
  let shards = [];
  let hazards = [];
  let particles = [];
  let stars = Array.from({ length: 70 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 1.6 + 0.4,
    alpha: Math.random() * 0.6 + 0.2,
  }));

  // Input
  const keys = new Set();
  const pointer = { active: false, x: width / 2, y: height / 2 };

  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    keys.add(k);
    if (k === " " && state === STATE.PLAYING) {
      e.preventDefault();
      triggerDash();
    } else if ((k === "p" || k === "escape") && (state === STATE.PLAYING || state === STATE.PAUSED)) {
      togglePause();
    }
  });

  window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));

  canvas.addEventListener("pointerdown", (e) => {
    if (state !== STATE.PLAYING) return;
    pointer.active = true;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  });
  window.addEventListener("pointermove", (e) => {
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
    score = 0;
    combo = 1;
    comboTimer = 0;
    elapsed = 0;
    shakeTime = 0;

    player.x = width / 2;
    player.y = height / 2;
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

    for (let i = 0; i < 4; i++) spawnShard();
    for (let i = 0; i < 3; i++) spawnHazard();
    updateHUD();
  }

  function spawnShard() {
    const pad = 48;
    shards.push({
      x: pad + Math.random() * Math.max(40, width - pad * 2),
      y: pad + Math.random() * Math.max(40, height - pad * 2),
      radius: 9,
      pulse: Math.random() * Math.PI * 2,
    });
  }

  function spawnHazard() {
    const edge = Math.floor(Math.random() * 4);
    let x, y;
    if (edge === 0) { x = Math.random() * width; y = -24; }
    else if (edge === 1) { x = width + 24; y = Math.random() * height; }
    else if (edge === 2) { x = Math.random() * width; y = height + 24; }
    else { x = -24; y = Math.random() * height; }

    const angle = Math.atan2(player.y - y, player.x - x) + (Math.random() - 0.5) * 0.6;
    const speed = 135 + Math.min(elapsed * 2.5, 190) + Math.random() * 60;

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
    scoreEl.textContent = score;
    bestEl.textContent = bestScore;
    comboEl.textContent = `x${combo}`;
    const pct = Math.max(0, (player.health / player.maxHealth) * 100);
    healthFill.style.width = `${pct}%`;
    healthFill.style.background =
      pct > 40
        ? "linear-gradient(90deg, #22d3ee, #a855f7)"
        : "linear-gradient(90deg, #f43f5e, #fb923c)";
  }

  function update(dt) {
    elapsed += dt;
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

    // Movement input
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
    if (player.trail.length > 14) player.trail.shift();
    for (const t of player.trail) t.alpha *= 0.88;

    // Shards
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

    // Hazards
    const targetHazards = Math.min(14, 3 + Math.floor(elapsed / 8));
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

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  function draw() {
    ctx.save();
    ctx.clearRect(0, 0, width, height);

    if (shakeTime > 0) {
      const mag = shakeTime * 22;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // Subtle grid
    ctx.strokeStyle = "rgba(130, 170, 255, 0.05)";
    ctx.lineWidth = 1;
    const grid = 48;
    for (let x = 0; x < width; x += grid) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += grid) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Stars
    for (const st of stars) {
      ctx.fillStyle = `rgba(226, 232, 240, ${st.alpha})`;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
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

    // Player trail
    for (let i = 0; i < player.trail.length; i++) {
      const t = player.trail[i];
      ctx.fillStyle = `rgba(34, 211, 238, ${t.alpha * 0.35})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, player.radius * (i / player.trail.length) * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player
    if (player.invulnTimer <= 0 || Math.floor(player.invulnTimer * 16) % 2 === 0) {
      ctx.save();
      ctx.fillStyle = "#22d3ee";
      ctx.shadowColor = "#22d3ee";
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(player.x, player.y, player.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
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
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function loop(timestamp) {
    const dt = Math.min(0.05, (timestamp - lastTime) / 1000 || 0);
    lastTime = timestamp;

    if (state === STATE.PLAYING) {
      update(dt);
    }
    draw();
    requestAnimationFrame(loop);
  }

  function startGame() {
    audio.playClick();
    audio.startMusic();
    resetGame();
    state = STATE.PLAYING;
    overlay.classList.add("hidden");
    startModal.classList.add("hidden");
    pauseModal.classList.add("hidden");
    gameOverModal.classList.add("hidden");
  }

  function togglePause() {
    if (state === STATE.PLAYING) {
      state = STATE.PAUSED;
      audio.playClick();
      overlay.classList.remove("hidden");
      pauseModal.classList.remove("hidden");
    } else if (state === STATE.PAUSED) {
      state = STATE.PLAYING;
      audio.playClick();
      overlay.classList.add("hidden");
      pauseModal.classList.add("hidden");
    }
  }

  function endGame() {
    state = STATE.GAMEOVER;
    audio.stopMusic();
    audio.playGameOver();
    finalScoreEl.textContent = score;
    finalBestEl.textContent = bestScore;
    overlay.classList.remove("hidden");
    gameOverModal.classList.remove("hidden");
  }

  // UI Bindings
  document.getElementById("startBtn").addEventListener("click", startGame);
  document.getElementById("restartBtn").addEventListener("click", startGame);
  document.getElementById("restartFromPauseBtn").addEventListener("click", startGame);
  document.getElementById("resumeBtn").addEventListener("click", togglePause);
  document.getElementById("pauseBtn").addEventListener("click", togglePause);

  audioToggleBtn.addEventListener("click", () => {
    audio.playClick();
    audioPanel.classList.toggle("hidden");
  });
  closeAudioBtn.addEventListener("click", () => {
    audio.playClick();
    audioPanel.classList.add("hidden");
  });

  function syncAudioUI() {
    masterSlider.value = Math.round(audio.volumes.master * 100);
    musicSlider.value = Math.round(audio.volumes.music * 100);
    sfxSlider.value = Math.round(audio.volumes.sfx * 100);
    masterPct.textContent = `${masterSlider.value}%`;
    musicPct.textContent = `${musicSlider.value}%`;
    sfxPct.textContent = `${sfxSlider.value}%`;
    muteAllBtn.textContent = audio.muted ? "Unmute All" : "Mute All";
    audioToggleBtn.classList.toggle("muted", audio.muted);
  }
  syncAudioUI();

  masterSlider.addEventListener("input", (e) => {
    audio.setVolume("master", Number(e.target.value) / 100);
    syncAudioUI();
  });
  musicSlider.addEventListener("input", (e) => {
    audio.setVolume("music", Number(e.target.value) / 100);
    syncAudioUI();
  });
  sfxSlider.addEventListener("input", (e) => {
    audio.setVolume("sfx", Number(e.target.value) / 100);
    syncAudioUI();
  });
  muteAllBtn.addEventListener("click", () => {
    audio.toggleMute();
    syncAudioUI();
  });

  requestAnimationFrame(loop);
})();
