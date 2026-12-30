// ========================================
// SIR BARNABY: DRAGON SLAYER
// ========================================

// GAME SETUP

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const W = canvas.width;
const H = canvas.height;

const keys = {
  left: false,
  right: false,
  shoot: false
};

// GAME VARIABLES

let barnaby;
let dragon;
let arrows;
let drops;
let particles;

let score;
let gameOver;
let gameTick;
let lastShot;
let level = 1;

let dragonDefeated = false;

// ========================================
// POWER-UPS
// ========================================

const powerTypes = [
  "rapid",
  "ice",
  "shield",
  "double",
  "magnet",
  "heal",
  "triple",
  "invincible"
];

const powerNames = {
  rapid: "🏹 Rapid Fire",
  ice: "❄️ Ice Arrows",
  shield: "🛡️ Magic Shield",
  double: "⚡ Double Damage",
  magnet: "🧲 Treasure Magnet",
  heal: "💚 Healing Potion",
  triple: "🔥 Triple Shot",
  invincible: "⭐ Invincibility"
};

const durations = {
  rapid: 600,
  ice: 480,
  shield: 480,
  double: 600,
  magnet: 720,
  triple: 600,
  invincible: 300
};

// ========================================
// RESET GAME
// ========================================

function resetGame() {

  level = 1;

  barnaby = {
    x: W / 2,
    y: H - 85,
    hp: 100,
    powers: {},
    immuneUntil: 0
  };

  dragon = {
    x: W / 2,
    y: 90,
    hp: 100,
    maxHp: 100,
    slowUntil: 0
  };

  arrows = [];
  drops = [];
  particles = [];

  score = 0;
  gameTick = 0;
  lastShot = -100;

  gameOver = false;
  dragonDefeated = false;

  Object.keys(keys).forEach(key => {
    keys[key] = false;
  });

  document.getElementById("dragonHealth").max = 100;

  document.getElementById("levelDisplay").textContent =
    "Level 1: Emerald Dragon";

  document.getElementById("nextLevel").hidden = true;

  document.getElementById("message").textContent =
    "Defeat the Emerald Dragon and collect treasure!";

  updateHUD();
}

// ========================================
// START LEVEL 2
// ========================================

function startLevel2() {

  level = 2;

  dragon = {
    x: W / 2,
    y: 90,
    hp: 200,
    maxHp: 200,
    slowUntil: 0
  };

  // Restore 50 HP
  barnaby.hp = Math.min(100, barnaby.hp + 50);

  // Keep gold and power-ups
  arrows = [];
  drops = [];
  particles = [];

  gameOver = false;
  dragonDefeated = false;

  document.getElementById("dragonHealth").max = 200;

  document.getElementById("levelDisplay").textContent =
    "Level 2: Shadow Dragon";

  document.getElementById("nextLevel").hidden = true;

  document.getElementById("message").textContent =
    "🐲 The Shadow Dragon approaches!";

  updateHUD();
}

// ========================================
// CHECK ACTIVE POWER-UP
// ========================================

function active(power) {
  return (barnaby.powers[power] || 0) > gameTick;
}

// ========================================
// SHOOT ARROWS
// ========================================

function shootArrow() {

  if (gameOver) return;

  const delay = active("rapid") ? 7 : 15;

  if (gameTick - lastShot < delay) return;

  lastShot = gameTick;

  const angles = active("triple")
    ? [-2.5, 0, 2.5]
    : [0];

  angles.forEach(dx => {

    arrows.push({
      x: barnaby.x,
      y: barnaby.y - 30,
      dx: dx,
      dy: -10
    });

  });
}

// ========================================
// SPAWN FALLING OBJECTS
// ========================================

function spawnDrop(type, x, y) {

  drops.push({
    type: type,
    x: Math.max(20, Math.min(W - 20, x)),
    y: y,
    speed: type === "fire" ? 4 : 2.4
  });

}

// ========================================
// RANDOM TREASURE
// ========================================

function randomLoot(x, y) {

  const roll = Math.random();

  if (roll < 0.15) {

    const power = powerTypes[
      Math.floor(Math.random() * powerTypes.length)
    ];

    spawnDrop(power, x, y);

  } else if (roll < 0.55) {

    spawnDrop("coin", x, y);

  } else if (roll < 0.65) {

    spawnDrop("gem", x, y);

  } else if (roll < 0.70) {

    spawnDrop("heart", x, y);

  }
}

// ========================================
// COLLECT TREASURE / TAKE DAMAGE
// ========================================

function collect(drop) {

  if (drop.type === "fire") {

    if (
      !active("shield") &&
      !active("invincible") &&
      gameTick >= barnaby.immuneUntil
    ) {

      const damage = level === 2 ? 30 : 20;

      barnaby.hp = Math.max(0, barnaby.hp - damage);

      barnaby.immuneUntil = gameTick + 45;
    }

    return;
  }

  if (drop.type === "coin") {

    score += 10;

  } else if (drop.type === "gem") {

    score += 50;

  } else if (drop.type === "heart") {

    barnaby.hp = Math.min(100, barnaby.hp + 25);

  } else if (drop.type === "heal") {

    barnaby.hp = Math.min(100, barnaby.hp + 40);

  } else {

    barnaby.powers[drop.type] =
      gameTick + durations[drop.type];

  }
}

// ========================================
// DRAGON DEFEAT EXPLOSIONS
// ========================================

function createDragonExplosion() {

  particles = [];

  const isFireworks = level === 1;

  const colors = isFireworks
    ? [
        "#ff4444",
        "#ffdd00",
        "#00ffcc",
        "#ff66ff",
        "#ffffff"
      ]
    : [
        "#302040",
        "#604080",
        "#9060aa",
        "#bbbbbb",
        "#ffffff"
      ];

  const count = isFireworks ? 120 : 90;

  for (let i = 0; i < count; i++) {

    const angle = Math.random() * Math.PI * 2;

    const speed = isFireworks
      ? 2 + Math.random() * 7
      : 0.5 + Math.random() * 3;

    particles.push({

      x: dragon.x,
      y: dragon.y,

      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,

      size: isFireworks
        ? 2 + Math.random() * 4
        : 10 + Math.random() * 20,

      color: colors[
        Math.floor(Math.random() * colors.length)
      ],

      life: isFireworks ? 90 : 120,
      maxLife: isFireworks ? 90 : 120

    });
  }
}

// ========================================
// UPDATE EXPLOSION PARTICLES
// ========================================

function updateParticles() {

  particles.forEach(p => {

    p.x += p.vx;
    p.y += p.vy;

    if (level === 1) {

      // Fireworks gravity
      p.vy += 0.08;

    } else {

      // Smoke rises and expands
      p.vy -= 0.015;
      p.size += 0.15;
      p.vx *= 0.99;

    }

    p.life--;

  });

  particles = particles.filter(p => p.life > 0);
}

// ========================================
// DRAW EXPLOSION PARTICLES
// ========================================

function drawParticles() {

  particles.forEach(p => {

    ctx.save();

    ctx.globalAlpha = p.life / p.maxLife;

    ctx.fillStyle = p.color;

    if (level === 1) {

      ctx.shadowBlur = 15;
      ctx.shadowColor = p.color;

    } else {

      ctx.shadowBlur = 20;
      ctx.shadowColor = p.color;

    }

    ctx.beginPath();

    ctx.arc(
      p.x,
      p.y,
      p.size,
      0,
      Math.PI * 2
    );

    ctx.fill();

    ctx.restore();

  });
}

// ========================================
// UPDATE GAME
// ========================================

function update() {

  if (gameOver) return;

  gameTick++;

  // MOVE BARNABY

  if (keys.left) barnaby.x -= 5;
  if (keys.right) barnaby.x += 5;

  barnaby.x = Math.max(
    35,
    Math.min(W - 35, barnaby.x)
  );

  if (keys.shoot) shootArrow();

  // DRAGON MOVEMENT

  const speed =
    gameTick < dragon.slowUntil ? 0.008 : 0.025;

  dragon.x += Math.sin(gameTick * speed) *
    (level === 2 ? 5 : 2.5);

  dragon.x = Math.max(
    70,
    Math.min(W - 70, dragon.x)
  );

  // DRAGON ATTACK PHASES

  const healthPercent = dragon.hp / dragon.maxHp;

  const attackRate = level === 2
    ? healthPercent <= 0.3 ? 15
      : healthPercent <= 0.6 ? 25
      : 35
    : healthPercent <= 0.3 ? 25
      : healthPercent <= 0.6 ? 40
      : 65;

  if (gameTick % attackRate === 0) {

    spawnDrop(
      "fire",
      dragon.x,
      dragon.y + 30
    );

    if (level === 2) {

      spawnDrop(
        "fire",
        dragon.x + 65,
        dragon.y + 30
      );

    }
  }

  // MOVE ARROWS

  arrows.forEach(arrow => {

    arrow.x += arrow.dx;
    arrow.y += arrow.dy;

    if (
      Math.abs(arrow.x - dragon.x) < 55 &&
      Math.abs(arrow.y - dragon.y) < 40
    ) {

      const damage = active("double") ? 2 : 1;

      dragon.hp = Math.max(
        0,
        dragon.hp - damage
      );

      if (active("ice")) {

        dragon.slowUntil = gameTick + 120;

      }

      randomLoot(
        dragon.x,
        dragon.y + 35
      );

      arrow.hit = true;
    }
  });

  arrows = arrows.filter(arrow =>
    !arrow.hit &&
    arrow.y > -20 &&
    arrow.x > 0 &&
    arrow.x < W
  );

  // FALLING TREASURE AND FIREBALLS

  drops.forEach(drop => {

    drop.y += drop.speed;

    // TREASURE MAGNET

    if (
      active("magnet") &&
      drop.type !== "fire"
    ) {

      const distance =
        Math.abs(drop.x - barnaby.x);

      if (distance < 160) {

        drop.x +=
          Math.sign(barnaby.x - drop.x) * 4;

      }
    }

    // COLLISION WITH BARNABY

    if (
      Math.abs(drop.x - barnaby.x) < 38 &&
      Math.abs(drop.y - barnaby.y) < 42
    ) {

      collect(drop);
      drop.collected = true;

    }
  });

  drops = drops.filter(drop =>
    !drop.collected &&
    drop.y < H + 20
  );

  // DRAGON DEFEATED

  if (dragon.hp <= 0) {

    gameOver = true;
    dragonDefeated = true;

    createDragonExplosion();

    if (level === 1) {

      document.getElementById("message").textContent =
        "🎆 Emerald Dragon defeated! Level 2 unlocked!";

      document.getElementById("nextLevel").hidden = false;

    } else {

      document.getElementById("message").textContent =
        "👑 VICTORY! Sir Barnaby defeated the Shadow Dragon!";

    }

  } else if (barnaby.hp <= 0) {

    gameOver = true;

    document.getElementById("message").textContent =
      "💀 Barnaby was defeated! Try again!";

  }

  updateHUD();
}

// ========================================
// UPDATE HEALTH BARS AND SCORE
// ========================================

function updateHUD() {

  document.getElementById("bearHealth").value =
    barnaby.hp;

  document.getElementById("dragonHealth").value =
    dragon.hp;

  document.getElementById("score").textContent =
    "Gold: " + score;

  const powers = Object.keys(barnaby.powers)
    .filter(active)
    .map(power => {

      const seconds = Math.ceil(
        (barnaby.powers[power] - gameTick) / 60
      );

      return `${powerNames[power]} (${seconds}s)`;

    });

  document.getElementById("powerStatus").textContent =
    powers.length
      ? "Power-ups: " + powers.join(" | ")
      : "Power-ups: None";
}

// ========================================
// DRAW EMOJI
// ========================================

function drawEmoji(symbol, x, y, size) {

  ctx.font = `${size}px Arial`;
  ctx.textAlign = "center";

  ctx.fillText(symbol, x, y);
}

// ========================================
// DRAW SIR BARNABY
// ========================================

function drawBarnaby() {

  ctx.save();

  ctx.translate(
    barnaby.x,
    barnaby.y
  );

  // BLUE CAPE

  ctx.fillStyle = "#5277d4";

  ctx.beginPath();

  ctx.moveTo(-18, -5);
  ctx.lineTo(-27, 30);
  ctx.lineTo(27, 30);
  ctx.lineTo(18, -5);

  ctx.fill();

  // TEDDY BEAR

  drawEmoji("🧸", 0, 18, 65);

  // KNIGHT HELMET

  drawEmoji("🪖", 0, -22, 37);

  // CROSSBOW

  drawEmoji("🏹", 25, 10, 32);

  // TREASURE BASKET

  drawEmoji("🧺", 0, 44, 35);

  // SHIELD EFFECT

  if (
    active("shield") ||
    active("invincible")
  ) {

    ctx.strokeStyle =
      active("invincible")
        ? "#ffd700"
        : "#77dfff";

    ctx.lineWidth = 4;

    ctx.beginPath();

    ctx.arc(
      0,
      0,
      46,
      0,
      Math.PI * 2
    );

    ctx.stroke();
  }

  ctx.restore();
}

// ========================================
// DRAW GAME
// ========================================

function draw() {

  ctx.clearRect(
    0,
    0,
    W,
    H
  );

  // GROUND

  ctx.fillStyle = "#496b50";

  ctx.fillRect(
    0,
    H - 40,
    W,
    40
  );

  // DRAW DRAGON IF ALIVE

  if (!dragonDefeated) {

    if (level === 1) {

      drawEmoji(
        "🐉",
        dragon.x,
        dragon.y + 25,
        90
      );

    } else {

      ctx.save();

      ctx.shadowColor = "#a855f7";
      ctx.shadowBlur = 30;

      drawEmoji(
        "🐲",
        dragon.x,
        dragon.y + 25,
        110
      );

      ctx.restore();
    }
  }

  // DRAW ARROWS

  arrows.forEach(arrow => {

    drawEmoji(
      "⬆️",
      arrow.x,
      arrow.y,
      24
    );

  });

  // DRAW FALLING ITEMS

  drops.forEach(drop => {

    const symbols = {
      fire: "🔥",
      coin: "🪙",
      gem: "💎",
      heart: "❤️",
      rapid: "🏹",
      ice: "❄️",
      shield: "🛡️",
      double: "⚡",
      magnet: "🧲",
      heal: "💚",
      triple: "✨",
      invincible: "⭐"
    };

    drawEmoji(
      symbols[drop.type],
      drop.x,
      drop.y,
      30
    );

  });

  // DRAW FIREWORKS OR SMOKE

  drawParticles();

  // DRAW BARNABY

  drawBarnaby();
}

// ========================================
// MAIN GAME LOOP
// ========================================

function gameLoop() {

  update();

  updateParticles();

  draw();

  requestAnimationFrame(gameLoop);
}

// ========================================
// KEYBOARD CONTROLS
// ========================================

document.addEventListener("keydown", event => {

  if (
    ["ArrowLeft", "ArrowRight", " "]
      .includes(event.key)
  ) {
    event.preventDefault();
  }

  if (
    event.key === "a" ||
    event.key === "ArrowLeft"
  ) {
    keys.left = true;
  }

  if (
    event.key === "d" ||
    event.key === "ArrowRight"
  ) {
    keys.right = true;
  }

  if (event.key === " ") {
    keys.shoot = true;
  }
});

document.addEventListener("keyup", event => {

  if (
    event.key === "a" ||
    event.key === "ArrowLeft"
  ) {
    keys.left = false;
  }

  if (
    event.key === "d" ||
    event.key === "ArrowRight"
  ) {
    keys.right = false;
  }

  if (event.key === " ") {
    keys.shoot = false;
  }
});

// ========================================
// TOUCHSCREEN BUTTONS
// ========================================

[
  ["left", "left"],
  ["right", "right"],
  ["shoot", "shoot"]
].forEach(([buttonId, key]) => {

  const button =
    document.getElementById(buttonId);

  button.addEventListener(
    "pointerdown",
    event => {

      event.preventDefault();

      keys[key] = true;

      button.setPointerCapture(
        event.pointerId
      );
    }
  );

  [
    "pointerup",
    "pointercancel",
    "lostpointercapture"
  ].forEach(type => {

    button.addEventListener(type, () => {
      keys[key] = false;
    });

  });
});

// ========================================
// BUTTON EVENTS
// ========================================

document.getElementById("restart")
  .addEventListener("click", resetGame);

document.getElementById("nextLevel")
  .addEventListener("click", startLevel2);

// ========================================
// START GAME
// ========================================

resetGame();
gameLoop();