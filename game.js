(() => {
  "use strict";

  const canvas = document.querySelector("#game");
  const ctx = canvas.getContext("2d");
  const status = document.querySelector("#game-status");
  const W = 1280;
  const H = 720;
  const SLAM_COOLDOWN = 0.9;
  const SHOCKWAVE_RADIUS = 210;
  const ENEMY_STUN_DURATION = 1.5;
  const IMPACT_HIT_SCORE = 100;
  const IMPACT_PRECISION_BONUS = 100;
  const IMPACT_GROUP_BONUS = 250;
  const keys = new Set();
  const levelOnePlatforms = [
    { x: 0, y: 632, w: W, h: 88, ground: true },
    { x: 126, y: 510, w: 240, h: 20 },
    { x: 488, y: 420, w: 236, h: 20 },
    { x: 852, y: 508, w: 270, h: 20 },
    { x: 284, y: 310, w: 218, h: 20 },
    { x: 736, y: 290, w: 230, h: 20 },
    { x: 510, y: 192, w: 260, h: 20 }
  ];
  const levelOneEnemyPosts = [
    { x: 140, y: 510 }, { x: 350, y: 510 },
    { x: 502, y: 420 }, { x: 710, y: 420 },
    { x: 866, y: 508 }, { x: 1104, y: 508 }
  ];
  const levelOneObstacles = [
    { x: 226, y: 476, w: 20, h: 34 },
    { x: 932, y: 474, w: 22, h: 34 },
    { x: 616, y: 562, w: 48, h: 70 }
  ];
  const levelOneEnemies = [
    { x: 166, spawnX: 166, y: 480, w: 26, h: 30, minX: 154, maxX: 198, direction: 1, spawnDirection: 1, speed: 1.05, phase: 0, variant: 0, group: 0, stun: 0, secured: false, alive: true },
    { x: 267, spawnX: 267, y: 480, w: 26, h: 30, minX: 244, maxX: 320, direction: -1, spawnDirection: -1, speed: 0.9, phase: 1.5, variant: 1, group: 0, stun: 0, secured: false, alive: true },
    { x: 894, spawnX: 894, y: 478, w: 26, h: 30, minX: 882, maxX: 906, direction: 1, spawnDirection: 1, speed: 0.8, phase: 2.4, variant: 2, group: 1, stun: 0, secured: false, alive: true },
    { x: 968, spawnX: 968, y: 478, w: 26, h: 30, minX: 958, maxX: 988, direction: -1, spawnDirection: -1, speed: 0.75, phase: 0.8, variant: 0, group: 1, stun: 0, secured: false, alive: true }
  ];
  const levelOneEncounters = [
    {
      title: "STEP 01  /  THE OUTER WARDENS",
      instruction: "SLAM BESIDE THE PILLAR TO STUN BOTH WARDENS",
      enemies: [0, 1],
      targetGroups: [[0, 1]],
      complete: false
    },
    {
      title: "STEP 02  /  THE INNER WARDENS",
      instruction: "CROSS THE CENTRAL BARRIER; SLAM BESIDE THE FAR PILLAR",
      enemies: [2, 3],
      targetGroups: [[2, 3]],
      complete: false
    }
  ];
  const levelOneSeals = [
    { x: 246, y: 478, broken: false, pulse: 0.4 },
    { x: 611, y: 388, broken: false, pulse: 1.8 },
    { x: 870, y: 258, broken: false, pulse: 2.6 }
  ];
  const levelTwo = {
    name: "THE CINDER VAULT / SECTOR 02",
    theme: "cinder",
    spawn: { x: 34, y: 570 },
    platforms: [
      { x: 0, y: 632, w: W, h: 88, ground: true },
      { x: 70, y: 525, w: 260, h: 20 },
      { x: 380, y: 430, w: 240, h: 20 },
      { x: 690, y: 520, w: 250, h: 20 },
      { x: 940, y: 445, w: 270, h: 20 },
      { x: 240, y: 320, w: 210, h: 20 },
      { x: 690, y: 290, w: 230, h: 20 },
      { x: 485, y: 190, w: 260, h: 20 },
      { x: 340, y: 555, w: 110, h: 16, moving: true, baseX: 340, baseY: 555, rangeX: 68, rangeY: 0, speed: 0.9, phase: 0.6 },
      { x: 815, y: 380, w: 120, h: 16, moving: true, baseX: 815, baseY: 380, rangeX: 0, rangeY: 18, speed: 1.1, phase: 2 }
    ],
    enemyPosts: [
      { x: 82, y: 525 }, { x: 316, y: 525 },
      { x: 392, y: 430 }, { x: 596, y: 430 },
      { x: 704, y: 520 }, { x: 922, y: 520 },
      { x: 952, y: 445 }, { x: 1190, y: 445 }
    ],
    obstacles: [
      { x: 194, y: 491, w: 20, h: 34 },
      { x: 1070, y: 411, w: 22, h: 34 },
      { x: 620, y: 562, w: 58, h: 70 }
    ],
    movingHazards: [
      { x: 520, y: 365, baseX: 520, baseY: 365, rangeX: 72, rangeY: 0, speed: 1.35, phase: 0.4, radius: 15 },
      { x: 770, y: 455, baseX: 770, baseY: 455, rangeX: 0, rangeY: 58, speed: 1.1, phase: 2, radius: 14 }
    ],
    rotatingObstacles: [
      { x: 610, y: 350, length: 136, thickness: 12, speed: 0.9, angle: 0.3 },
      { x: 810, y: 265, length: 104, thickness: 10, speed: -1.15, angle: 0.8 }
    ],
    enemies: [
      { x: 140, spawnX: 140, y: 495, w: 26, h: 30, minX: 112, maxX: 166, direction: 1, spawnDirection: 1, speed: 0.95, phase: 0.6, variant: 2, group: 0, stun: 0, secured: false, alive: true },
      { x: 236, spawnX: 236, y: 495, w: 26, h: 30, minX: 218, maxX: 282, direction: -1, spawnDirection: -1, speed: 0.85, phase: 1.8, variant: 1, group: 0, stun: 0, secured: false, alive: true },
      { x: 1012, spawnX: 1012, y: 415, w: 26, h: 30, minX: 990, maxX: 1040, direction: 1, spawnDirection: 1, speed: 0.9, phase: 2.2, variant: 0, group: 1, stun: 0, secured: false, alive: true },
      { x: 1110, spawnX: 1110, y: 415, w: 26, h: 30, minX: 1098, maxX: 1152, direction: -1, spawnDirection: -1, speed: 0.85, phase: 0.9, variant: 2, group: 1, stun: 0, secured: false, alive: true }
    ],
    encounters: [
      {
        title: "LEVEL 02  /  THE CINDER VAULT",
        instruction: "DODGE EMBERS AND BLADES; POSITION A LANDING SLAM IN EACH AREA",
        enemies: [0, 1, 2, 3],
        targetGroups: [[0, 1], [2, 3]],
        complete: false
      }
    ],
    seals: [
      { x: 281, y: 493, broken: false, pulse: 0.7 },
      { x: 1060, y: 390, broken: false, pulse: 1.6 },
      { x: 612, y: 260, broken: false, pulse: 2.7 }
    ]
  };
  const levelOne = {
    name: "THE HOLLOW / SECTOR 01",
    theme: "hollow",
    spawn: { x: 110, y: 570 },
    platforms: levelOnePlatforms,
    enemyPosts: levelOneEnemyPosts,
    obstacles: levelOneObstacles,
    movingHazards: [],
    rotatingObstacles: [],
    enemies: levelOneEnemies,
    encounters: levelOneEncounters,
    seals: levelOneSeals
  };
  const levels = [levelOne, levelTwo];
  let currentLevelIndex = 0;
  let currentLevel = levelOne;
  let platforms = levelOne.platforms;
  let enemyPosts = levelOne.enemyPosts;
  let obstacles = levelOne.obstacles;
  let movingHazards = levelOne.movingHazards;
  let rotatingObstacles = levelOne.rotatingObstacles;
  let enemies = levelOne.enemies.map((enemy) => ({ ...enemy }));
  let encounters = levelOne.encounters.map((encounter) => ({
    ...encounter,
    enemies: [...encounter.enemies],
    targetGroups: encounter.targetGroups.map((group) => [...group]),
    completedGroups: encounter.targetGroups.map(() => false)
  }));
  let seals = levelOne.seals.map((seal) => ({ ...seal }));
  const player = { x: levelOne.spawn.x, y: levelOne.spawn.y, vx: 0, vy: 0, w: 30, h: 48, grounded: false, supportPlatform: null, facing: 1, slam: false, slamCooldown: 0, invulnerable: 0 };
  const playerSprites = createPlayerSprites();
  const enemySprites = createEnemySprites();
  const particles = [];
  const scorePopups = [];
  const stars = Array.from({ length: 95 }, (_, i) => ({
    x: (i * 197 + 31) % W,
    y: (i * 83 + 17) % 500,
    r: ((i * 13) % 10) / 10 + 0.45,
    phase: i * 0.71
  }));
  const keysDown = new Set();
  let lastTime = 0;
  let elapsed = 0;
  let shake = 0;
  let flash = 0;
  let wave = null;
  let impactScore = 0;
  let health = 3;
  let state = "playing";
  let activeEncounter = 0;
  let announcedState = "";

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  function createPlayerSprites() {
    const palette = {
      ".": null,
      c: "#17151f",
      C: "#302538",
      p: "#60446e",
      P: "#9b68b4",
      s: "#d0b4d7",
      S: "#eee0e9",
      e: "#f19be2",
      b: "#74627a"
    };

    function makeSprite(pose, step) {
      const sprite = document.createElement("canvas");
      sprite.width = 20;
      sprite.height = 26;
      const spriteCtx = sprite.getContext("2d");
      const pixels = (x, y, width, height, color) => {
        spriteCtx.fillStyle = color;
        spriteCtx.fillRect(x, y, width, height);
      };

      // Pixel blocks keep the character crisp when enlarged on the game canvas.
      const rows = [
        ".......cccccc.......",
        "......cCCCCCCc......",
        ".....ccCCCCCCcc.....",
        ".....cCCCCCCCCc.....",
        "....ccSSSSSSSScc....",
        "....cSSSSSSSSSScc...",
        "....cSSSSSSSSSScc...",
        "....cSSSSeSSSSScc...",
        ".....ccSSSSSScc......",
        "......cccccccc.......",
        ".......cCCCCc........",
        "......cCCCCCCc.......",
        ".....ccCCCCCCcc......",
        ".....cCCPPCCCCCc.....",
        "....ccCPPPPPCCCcc....",
        "....cCCPPPPPPCCCc....",
        "....cCCCPPPPPCCCc....",
        ".....cCCPPPPCCCc.....",
        "......ccCCCCCCc......",
        "......cCCCCCCCc......",
        ".....ccCCCCCCCcc.....",
        "....cc..cc.cc..cc....",
        "....c...cc.cc...c....",
        "....c...cc.cc...c....",
        "....cc..cc.cc..cc....",
        ".....cccc..cccc......"
      ];

      rows.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) {
          const color = palette[row[x]];
          if (color) pixels(x, y, 1, 1, color);
        }
      });

      pixels(4, 17, 2, 4, palette.b);
      pixels(4, 17, 1, 3, palette.P);

      if (pose === "walk") {
        pixels(5, 21, 4, 4, palette.c);
        pixels(11, 21, 4, 4, palette.c);
        if (step) {
          pixels(4, 23, 5, 2, palette.c);
          pixels(11, 22, 4, 2, palette.c);
          pixels(5, 24, 4, 1, palette.b);
        } else {
          pixels(5, 22, 4, 2, palette.c);
          pixels(10, 23, 5, 2, palette.c);
          pixels(11, 24, 4, 1, palette.b);
        }
      } else if (pose === "jump") {
        pixels(5, 21, 4, 2, palette.c);
        pixels(9, 22, 4, 2, palette.c);
        pixels(11, 23, 4, 2, palette.c);
        pixels(5, 23, 4, 2, palette.c);
      } else if (pose === "slam") {
        pixels(3, 17, 4, 2, palette.P);
        pixels(13, 17, 4, 2, palette.P);
        pixels(4, 21, 5, 3, palette.c);
        pixels(10, 21, 5, 3, palette.c);
      }

      return sprite;
    }

    return {
      idle: [makeSprite("idle", 0), makeSprite("idle", 1)],
      walk: [makeSprite("walk", 0), makeSprite("walk", 1)],
      jump: makeSprite("jump", 0),
      slam: makeSprite("slam", 0)
    };
  }

  function createEnemySprites() {
    const palettes = [
      { outline: "#211722", wing: "#593047", body: "#a95069", light: "#ed8b9b", eye: "#ffd6b0" },
      { outline: "#211923", wing: "#504064", body: "#8662a9", light: "#b894db", eye: "#ffe0bc" },
      { outline: "#211a20", wing: "#594331", body: "#ad7448", light: "#e8a45e", eye: "#fff0bc" }
    ];

    return palettes.map((colors) => [0, 1].map((frame) => {
      const sprite = document.createElement("canvas");
      sprite.width = 16;
      sprite.height = 18;
      const spriteCtx = sprite.getContext("2d");
      const pixel = (x, y, width, height, color) => {
        spriteCtx.fillStyle = color;
        spriteCtx.fillRect(x, y, width, height);
      };
      const flap = frame === 0 ? 0 : 2;

      pixel(1, 6 + flap, 5, 4, colors.outline);
      pixel(0, 5 + flap, 4, 3, colors.wing);
      pixel(2, 9 + flap, 4, 3, colors.wing);
      pixel(10, 6 + flap, 5, 4, colors.outline);
      pixel(12, 5 + flap, 4, 3, colors.wing);
      pixel(11, 9 + flap, 4, 3, colors.wing);

      pixel(4, 1, 3, 5, colors.outline);
      pixel(5, 0, 2, 4, colors.light);
      pixel(9, 1, 3, 5, colors.outline);
      pixel(10, 0, 2, 4, colors.light);
      pixel(3, 4, 10, 11, colors.outline);
      pixel(4, 5, 8, 9, colors.body);
      pixel(5, 13, 6, 3, colors.light);
      pixel(6, 6, 2, 2, colors.eye);
      pixel(10, 6, 2, 2, colors.eye);
      pixel(4, 15, 3, 2, colors.outline);
      pixel(9, 15, 3, 2, colors.outline);
      pixel(2, 11, 2, 2, colors.light);
      pixel(12, 11, 2, 2, colors.light);
      return sprite;
    }));
  }

  function loadLevel(index, gracePeriod = 0) {
    currentLevelIndex = index;
    currentLevel = levels[index];
    platforms = currentLevel.platforms.map((platform) => ({
      ...platform,
      x: platform.baseX === undefined ? platform.x : platform.baseX,
      y: platform.baseY === undefined ? platform.y : platform.baseY,
      deltaX: 0,
      deltaY: 0
    }));
    enemyPosts = currentLevel.enemyPosts;
    obstacles = currentLevel.obstacles;
    movingHazards = currentLevel.movingHazards.map((hazard) => ({ ...hazard }));
    rotatingObstacles = currentLevel.rotatingObstacles.map((obstacle) => ({ ...obstacle }));
    enemies = currentLevel.enemies.map((enemy) => ({ ...enemy }));
    encounters = currentLevel.encounters.map((encounter) => ({
      ...encounter,
      enemies: [...encounter.enemies],
      targetGroups: encounter.targetGroups.map((group) => [...group]),
      completedGroups: encounter.targetGroups.map(() => false)
    }));
    seals = currentLevel.seals.map((seal) => ({ ...seal }));
    activeEncounter = 0;
    encounters.forEach((encounter) => { encounter.complete = false; });
    player.x = currentLevel.spawn.x; player.y = currentLevel.spawn.y;
    player.vx = 0; player.vy = 0; player.facing = 1;
    player.grounded = false; player.supportPlatform = null; player.slam = false; player.slamCooldown = 0;
    player.invulnerable = gracePeriod;
    health = 3; wave = null; shake = 0; flash = 0;
    particles.length = 0;
    state = "playing";
  }

  function reset() {
    impactScore = 0;
    scorePopups.length = 0;
    loadLevel(currentLevelIndex);
    announce();
  }

  function announce() {
    const encounter = encounters[activeEncounter];
    const securedGroups = encounter.completedGroups.filter(Boolean).length;
    const instruction = currentLevelIndex === 1 && encounter.completedGroups[0]
      ? "FIRST TARGET GROUP SECURED; MOVE TO THE FAR GROUP"
      : encounter.instruction;
    const message = state === "won"
      ? "Both levels complete. Both enemy groups in each level stunned. Press R to replay Level 2."
      : state === "lost"
        ? "The impact took its toll. Press R to try again."
        : `${currentLevel.name}. ${encounter.title}. ${instruction}. Target groups secured ${securedGroups}/${encounter.targetGroups.length}. Move with A and D or arrow keys, jump with Space or W, and slam with S or Shift.`;
    if (announcedState !== message) {
      status.textContent = message;
      announcedState = message;
    }
  }

  function emit(x, y, color, count, speed = 3) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const force = Math.random() * speed + 0.6;
      particles.push({
        x, y, vx: Math.cos(angle) * force, vy: Math.sin(angle) * force - 1,
        life: 0.45 + Math.random() * 0.65, maxLife: 1.1,
        size: 2 + Math.random() * 4, color
      });
    }
  }

  function distanceToEnemy(enemy, x, y) {
    const closestX = Math.max(enemy.x, Math.min(x, enemy.x + enemy.w));
    const closestY = Math.max(enemy.y, Math.min(y, enemy.y + enemy.h));
    return Math.hypot(x - closestX, y - closestY);
  }

  function showScorePopup(x, y, text, color) {
    scorePopups.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
  }

  function updateScorePopups(dt) {
    for (let i = scorePopups.length - 1; i >= 0; i--) {
      const popup = scorePopups[i];
      popup.y -= 24 * dt;
      popup.life -= dt;
      if (popup.life <= 0) scorePopups.splice(i, 1);
    }
  }

  function impact() {
    player.slam = false;
    player.vy = 0;
    player.grounded = true;
    shake = 10;
    flash = 0.22;
    wave = {
      x: player.x + player.w / 2,
      y: player.y + player.h,
      radius: 5,
      maxRadius: SHOCKWAVE_RADIUS,
      life: 0.55,
      stunnedEnemies: new Set()
    };
    emit(wave.x, wave.y, "#d4a7ff", 30, 5);
    for (const seal of seals) {
      if (!seal.broken && Math.hypot(seal.x - wave.x, seal.y - wave.y) < 112) {
        seal.broken = true;
        emit(seal.x, seal.y, "#f1b6ff", 30, 6);
      }
    }
  }

  function hurt() {
    if (player.invulnerable > 0) return;
    health--;
    player.invulnerable = 1.1;
    player.slam = false;
    player.supportPlatform = null;
    player.vy = -9;
    player.vx = -player.facing * 5;
    shake = 7;
    emit(player.x + player.w / 2, player.y + player.h / 2, "#ff7189", 14, 4);
    if (health <= 0) { state = "lost"; announce(); }
  }

  function resolveObstacleCollisions(oldX, oldY, oldBottom) {
    for (const obstacle of obstacles) {
      const overlapsX = player.x < obstacle.x + obstacle.w && player.x + player.w > obstacle.x;
      const overlapsY = player.y < obstacle.y + obstacle.h && player.y + player.h > obstacle.y;
      if (!overlapsX || !overlapsY) continue;

      if (player.vy >= 0 && oldBottom <= obstacle.y) {
        player.y = obstacle.y - player.h;
        if (player.slam) impact();
        else { player.vy = 0; player.grounded = true; }
      } else if (player.vy < 0 && oldY >= obstacle.y + obstacle.h) {
        player.y = obstacle.y + obstacle.h;
        player.vy = 0;
      } else if (player.vx > 0 && oldX + player.w <= obstacle.x) {
        player.x = obstacle.x - player.w;
        player.vx = 0;
      } else if (player.vx < 0 && oldX >= obstacle.x + obstacle.w) {
        player.x = obstacle.x + obstacle.w;
        player.vx = 0;
      }
    }
  }

  function updateMovingObjects(dt) {
    for (const platform of platforms) {
      if (!platform.moving) continue;
      const oldX = platform.x;
      const oldY = platform.y;
      const phase = elapsed * platform.speed + platform.phase;
      platform.x = platform.baseX + Math.sin(phase) * platform.rangeX;
      platform.y = platform.baseY + Math.sin(phase) * platform.rangeY;
      platform.deltaX = platform.x - oldX;
      platform.deltaY = platform.y - oldY;
    }
    for (const hazard of movingHazards) {
      const phase = elapsed * hazard.speed + hazard.phase;
      hazard.x = hazard.baseX + Math.sin(phase) * hazard.rangeX;
      hazard.y = hazard.baseY + Math.sin(phase) * hazard.rangeY;
    }
    for (const obstacle of rotatingObstacles) obstacle.angle += obstacle.speed * dt;
  }

  function movingHazardTouchesPlayer(hazard, playerX, playerY) {
    const closestX = Math.max(playerX, Math.min(hazard.x, playerX + player.w));
    const closestY = Math.max(playerY, Math.min(hazard.y, playerY + player.h));
    return Math.hypot(hazard.x - closestX, hazard.y - closestY) <= hazard.radius;
  }

  function rotatingObstacleTouchesPlayer(obstacle, playerX, playerY) {
    const dx = playerX + player.w / 2 - obstacle.x;
    const dy = playerY + player.h / 2 - obstacle.y;
    const cosine = Math.cos(obstacle.angle);
    const sine = Math.sin(obstacle.angle);
    const absCosine = Math.abs(cosine);
    const absSine = Math.abs(sine);
    const localX = dx * cosine + dy * sine;
    const localY = -dx * sine + dy * cosine;
    const playerHalfWidth = player.w / 2;
    const playerHalfHeight = player.h / 2;
    const obstacleHalfLength = obstacle.length / 2;
    const obstacleHalfThickness = obstacle.thickness / 2;
    return Math.abs(localX) <= obstacleHalfLength + playerHalfWidth * absCosine + playerHalfHeight * absSine &&
      Math.abs(localY) <= obstacleHalfThickness + playerHalfWidth * absSine + playerHalfHeight * absCosine &&
      Math.abs(dx) <= playerHalfWidth + obstacleHalfLength * absCosine + obstacleHalfThickness * absSine &&
      Math.abs(dy) <= playerHalfHeight + obstacleHalfLength * absSine + obstacleHalfThickness * absCosine;
  }

  function collideWithHazards(oldX, oldY) {
    const distance = Math.max(Math.abs(player.x - oldX), Math.abs(player.y - oldY));
    const steps = Math.max(1, Math.ceil(distance / 8));
    for (let step = 0; step <= steps; step++) {
      const progress = step / steps;
      const sampleX = oldX + (player.x - oldX) * progress;
      const sampleY = oldY + (player.y - oldY) * progress;
      for (const hazard of movingHazards) {
        if (movingHazardTouchesPlayer(hazard, sampleX, sampleY)) hurt();
      }
      for (const obstacle of rotatingObstacles) {
        if (rotatingObstacleTouchesPlayer(obstacle, sampleX, sampleY)) hurt();
      }
    }
  }

  function update(dt) {
    elapsed += dt;
    updateScorePopups(dt);
    if (state !== "playing") {
      for (const p of particles) { p.x += p.vx; p.y += p.vy; p.vy += 0.06; p.life -= dt; }
      for (let i = particles.length - 1; i >= 0; i--) if (particles[i].life <= 0) particles.splice(i, 1);
      return;
    }
    const previousSupport = player.supportPlatform;
    updateMovingObjects(dt);
    if (player.grounded && previousSupport) {
      player.x += previousSupport.deltaX || 0;
      player.y += previousSupport.deltaY || 0;
    }
    player.slamCooldown = Math.max(0, player.slamCooldown - dt);

    const left = keysDown.has("ArrowLeft") || keysDown.has("KeyA");
    const right = keysDown.has("ArrowRight") || keysDown.has("KeyD");
    const jumpPressed = keys.has("Space") || keys.has("ArrowUp") || keys.has("KeyW");
    const slamPressed = keys.has("ArrowDown") || keys.has("KeyS") || keys.has("ShiftLeft") || keys.has("ShiftRight");

    const step = dt * 60;
    if (left !== right) {
      player.vx += (right ? 1 : -1) * 0.72 * step;
      player.facing = right ? 1 : -1;
    } else {
      player.vx *= Math.pow(0.78, step);
    }
    player.vx = Math.max(-5.4, Math.min(5.4, player.vx));

    if (jumpPressed && player.grounded) {
      player.vy = -12.8;
      player.grounded = false;
      emit(player.x + player.w / 2, player.y + player.h, "#9fa2bd", 7, 2);
    }
    if (slamPressed && !player.grounded && !player.slam && player.slamCooldown === 0) {
      player.slam = true;
      player.slamCooldown = SLAM_COOLDOWN;
      player.vy = 17;
    }

    if (player.slam) player.vy = Math.min(player.vy + 1.5 * step, 23);
    else player.vy = Math.min(player.vy + 0.62 * step, 14);

    const oldX = player.x;
    const oldY = player.y;
    const oldBottom = player.y + player.h;
    player.x += player.vx * step;
    player.y += player.vy * step;
    player.grounded = false;
    player.supportPlatform = null;
    if (player.x <= 12) {
      player.x = 12;
      if (player.vx < 0) player.vx = 0;
    } else if (player.x >= W - player.w - 12) {
      player.x = W - player.w - 12;
      if (player.vx > 0) player.vx = 0;
    }

    resolveObstacleCollisions(oldX, oldY, oldBottom);

    for (const enemy of enemies) {
      if (!enemy.alive || enemy.secured ||
          !encounters[activeEncounter].enemies.includes(enemies.indexOf(enemy))) continue;
      enemy.stun = Math.max(0, enemy.stun - dt);
      if (enemy.stun === 0) {
        enemy.x += enemy.direction * enemy.speed * step;
        if (enemy.x <= enemy.minX) {
          enemy.x = enemy.minX;
          enemy.direction = 1;
        } else if (enemy.x >= enemy.maxX) {
          enemy.x = enemy.maxX;
          enemy.direction = -1;
        }
      }

      const overlaps = player.x < enemy.x + enemy.w &&
        player.x + player.w > enemy.x &&
        player.y < enemy.y + enemy.h &&
        player.y + player.h > enemy.y;
      if (overlaps && !player.slam && enemy.stun === 0) {
        hurt();
      }
    }

    collideWithHazards(oldX, oldY);

    for (const platform of platforms) {
      const bottom = player.y + player.h;
      if (player.vy >= 0 && oldBottom <= platform.y &&
          bottom >= platform.y && player.x + player.w > platform.x &&
          player.x < platform.x + platform.w) {
        player.y = platform.y - player.h;
        player.supportPlatform = platform;
        if (player.slam) impact();
        else { player.vy = 0; player.grounded = true; }
        break;
      }
    }

    if (player.y > H + 100) {
      player.y = 540; player.vy = 0; player.x = Math.max(20, Math.min(W - 50, player.x));
      hurt();
    }
    player.invulnerable = Math.max(0, player.invulnerable - dt);

    for (const seal of seals) seal.pulse += dt * (seal.broken ? 0 : 2);
    if (wave) {
      wave.radius = Math.min(wave.radius + 500 * dt, wave.maxRadius);
      for (const enemy of enemies) {
        if (!enemy.alive || enemy.secured ||
            !encounters[activeEncounter].enemies.includes(enemies.indexOf(enemy)) ||
            wave.stunnedEnemies.has(enemy)) continue;
        const distance = distanceToEnemy(enemy, wave.x, wave.y);
        if (distance <= wave.radius) {
          enemy.stun = ENEMY_STUN_DURATION;
          wave.stunnedEnemies.add(enemy);
          const precision = Math.max(0, 1 - distance / wave.maxRadius);
          const points = IMPACT_HIT_SCORE + Math.round(IMPACT_PRECISION_BONUS * precision);
          impactScore += points;
          showScorePopup(enemy.x + enemy.w / 2, enemy.y - 8, `+${points}`, "#b9f4ff");
          emit(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2, "#9feaff", 10, 2.5);
        }
      }
      wave.life -= dt;
      if (wave.life <= 0) wave = null;
    }
    const encounter = encounters[activeEncounter];
    if (encounter) {
      let completedTargetGroup = false;
      encounter.targetGroups.forEach((group, groupIndex) => {
        if (encounter.completedGroups[groupIndex] ||
            !group.every((index) => enemies[index].stun > 0)) return;
        encounter.completedGroups[groupIndex] = true;
        completedTargetGroup = true;
        for (const index of group) {
          enemies[index].secured = true;
          enemies[index].stun = 0;
        }
        const groupCenter = group.reduce((sum, index) => sum + enemies[index].x + enemies[index].w / 2, 0) / group.length;
        emit(groupCenter, enemies[group[0]].y + enemies[group[0]].h / 2, "#c8a4ed", 16, 3);
        if (wave && group.every((index) => wave.stunnedEnemies.has(enemies[index]))) {
          impactScore += IMPACT_GROUP_BONUS;
          showScorePopup(groupCenter, enemies[group[0]].y - 24, `GROUP +${IMPACT_GROUP_BONUS}`, "#e4c4ff");
        }
      });

      if (completedTargetGroup && !encounter.completedGroups.every(Boolean)) announce();
      if (encounter.completedGroups.every(Boolean)) {
        encounter.complete = true;
        if (activeEncounter + 1 < encounters.length) {
          activeEncounter++;
          health = 3;
          player.invulnerable = 1.5;
          announce();
          emit(640, 138, "#c8a4ed", 22, 3);
        } else if (currentLevelIndex + 1 < levels.length) {
          loadLevel(currentLevelIndex + 1, 1.5);
          announce();
          emit(W / 2, 138, "#ffb274", 32, 4);
        } else {
          state = "won";
          announce();
        }
      }
    }
    shake = Math.max(0, shake - 24 * dt);
    flash = Math.max(0, flash - dt);
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.vx *= 0.985; p.life -= dt;
    }
    for (let i = particles.length - 1; i >= 0; i--) if (particles[i].life <= 0) particles.splice(i, 1);
  }

  function drawCinderBackground() {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#160e18"); sky.addColorStop(0.52, "#32171d"); sky.addColorStop(1, "#170f15");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

    const furnace = ctx.createRadialGradient(646, 235, 8, 646, 235, 330);
    furnace.addColorStop(0, "rgba(255,139,73,.27)");
    furnace.addColorStop(0.38, "rgba(214,70,50,.12)");
    furnace.addColorStop(1, "rgba(120,30,36,0)");
    ctx.fillStyle = furnace; ctx.fillRect(300, 0, 690, 590);
    ctx.fillStyle = "rgba(246,139,91,.58)";
    ctx.beginPath(); ctx.arc(646, 235, 48, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffb47b";
    ctx.beginPath(); ctx.arc(646, 235, 31, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,220,172,.55)";
    ctx.beginPath(); ctx.arc(646, 235, 18, 0, Math.PI * 2); ctx.fill();

    for (const ember of stars) {
      ctx.globalAlpha = 0.3 + Math.sin(elapsed * 1.7 + ember.phase) * 0.25;
      ctx.fillStyle = "#ffb274";
      ctx.fillRect(ember.x, ember.y, ember.r + 0.5, ember.r + 0.5);
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = "#24141b";
    ctx.beginPath(); ctx.moveTo(0, 392); ctx.lineTo(116, 286); ctx.lineTo(208, 365);
    ctx.lineTo(326, 239); ctx.lineTo(454, 390); ctx.lineTo(590, 276); ctx.lineTo(733, 389);
    ctx.lineTo(872, 253); ctx.lineTo(1025, 394); ctx.lineTo(1156, 284); ctx.lineTo(1280, 390);
    ctx.lineTo(1280, 632); ctx.lineTo(0, 632); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#170f16";
    ctx.beginPath(); ctx.moveTo(0, 475); ctx.lineTo(148, 356); ctx.lineTo(286, 472);
    ctx.lineTo(418, 342); ctx.lineTo(568, 473); ctx.lineTo(702, 357); ctx.lineTo(856, 472);
    ctx.lineTo(1002, 346); ctx.lineTo(1150, 475); ctx.lineTo(1280, 374);
    ctx.lineTo(1280, 632); ctx.lineTo(0, 632); ctx.closePath(); ctx.fill();

    ctx.fillStyle = "rgba(12,9,15,.72)";
    for (const x of [72, 294, 520, 766, 1008, 1206]) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 24, 0);
      ctx.lineTo(x + 18, 85 + (x % 60)); ctx.lineTo(x + 12, 118 + (x % 48));
      ctx.lineTo(x + 5, 70 + (x % 42)); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "rgba(255,101,63,.12)";
    ctx.fillRect(0, 620, W, 12);
    ctx.fillStyle = "rgba(255,163,91,.22)";
    ctx.fillRect(0, 628, W, 2);
  }

  function drawBackground() {
    if (currentLevel.theme === "cinder") {
      drawCinderBackground();
      return;
    }
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#111421"); sky.addColorStop(0.52, "#1a1725"); sky.addColorStop(1, "#100f18");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

    const moon = ctx.createRadialGradient(1022, 168, 12, 1022, 168, 190);
    moon.addColorStop(0, "rgba(187,151,219,.18)"); moon.addColorStop(1, "rgba(137,105,177,0)");
    ctx.fillStyle = moon; ctx.fillRect(820, 0, 400, 370);
    ctx.fillStyle = "#d7c6de"; ctx.globalAlpha = 0.64;
    ctx.beginPath(); ctx.arc(1022, 168, 43, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.4; ctx.fillStyle = "#756b89";
    ctx.beginPath(); ctx.arc(1038, 151, 42, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;

    for (const star of stars) {
      ctx.globalAlpha = 0.28 + Math.sin(elapsed * 1.3 + star.phase) * 0.2;
      ctx.fillStyle = "#e9d8fa";
      ctx.fillRect(star.x, star.y, star.r, star.r);
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = "#151521";
    ctx.beginPath(); ctx.moveTo(0, 390); ctx.lineTo(130, 256); ctx.lineTo(225, 371);
    ctx.lineTo(353, 224); ctx.lineTo(485, 389); ctx.lineTo(625, 277); ctx.lineTo(770, 399);
    ctx.lineTo(927, 233); ctx.lineTo(1075, 381); ctx.lineTo(1178, 286); ctx.lineTo(1280, 370);
    ctx.lineTo(1280, 630); ctx.lineTo(0, 630); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#11121d";
    ctx.beginPath(); ctx.moveTo(0, 461); ctx.lineTo(166, 344); ctx.lineTo(275, 446);
    ctx.lineTo(433, 324); ctx.lineTo(567, 456); ctx.lineTo(735, 353); ctx.lineTo(891, 467);
    ctx.lineTo(1058, 347); ctx.lineTo(1192, 449); ctx.lineTo(1280, 395);
    ctx.lineTo(1280, 632); ctx.lineTo(0, 632); ctx.closePath(); ctx.fill();

    ctx.strokeStyle = "rgba(172,143,197,.09)"; ctx.lineWidth = 2;
    for (const x of [130, 353, 625, 927, 1178]) {
      ctx.beginPath(); ctx.moveTo(x, 256); ctx.lineTo(x, 480); ctx.stroke();
    }
    ctx.fillStyle = "rgba(13,13,22,.55)";
    for (let x = 35; x < W; x += 74) {
      const top = 475 + Math.sin(x * 0.09) * 17;
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x - 15, top + 39); ctx.lineTo(x + 15, top + 39); ctx.fill();
    }
  }

  function drawPlatform(p) {
    if (p.ground) {
      const grd = ctx.createLinearGradient(0, p.y, 0, H);
      if (currentLevel.theme === "cinder") {
        grd.addColorStop(0, "#493136"); grd.addColorStop(0.1, "#2c1d24"); grd.addColorStop(1, "#171116");
      } else {
        grd.addColorStop(0, "#34313d"); grd.addColorStop(0.1, "#25232e"); grd.addColorStop(1, "#14141d");
      }
      ctx.fillStyle = grd; ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = currentLevel.theme === "cinder" ? "#a55f4d" : "#716179"; ctx.fillRect(0, p.y, W, 3);
      ctx.fillStyle = currentLevel.theme === "cinder" ? "rgba(255,167,105,.15)" : "rgba(207,169,231,.12)";
      ctx.fillRect(0, p.y + 5, W, 1);
      ctx.strokeStyle = "rgba(8,9,15,.55)"; ctx.lineWidth = 1;
      for (let x = 18; x < W; x += 83) {
        ctx.beginPath(); ctx.moveTo(x, p.y + 17); ctx.lineTo(x + 22, p.y + 35); ctx.lineTo(x + 17, p.y + 56); ctx.stroke();
      }
      return;
    }
    ctx.fillStyle = "rgba(0,0,0,.26)"; ctx.fillRect(p.x + 5, p.y + 7, p.w, p.h);
    const g = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
    if (currentLevel.theme === "cinder") {
      g.addColorStop(0, "#775248"); g.addColorStop(0.23, "#473038"); g.addColorStop(1, "#241b23");
    } else {
      g.addColorStop(0, "#5a4b64"); g.addColorStop(0.23, "#36303f"); g.addColorStop(1, "#1d1c28");
    }
    ctx.fillStyle = g; ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = currentLevel.theme === "cinder" ? "#bd8062" : "#a18aab"; ctx.fillRect(p.x, p.y, p.w, 2);
    ctx.fillStyle = currentLevel.theme === "cinder" ? "rgba(255,198,145,.4)" : "rgba(229,194,249,.4)";
    ctx.fillRect(p.x + 8, p.y + 3, p.w - 16, 1);
    ctx.fillStyle = "rgba(12,12,19,.65)";
    for (let x = p.x + 18; x < p.x + p.w - 10; x += 43) {
      ctx.beginPath(); ctx.moveTo(x, p.y + p.h); ctx.lineTo(x + 8, p.y + p.h);
      ctx.lineTo(x + 12, p.y + p.h + 12); ctx.lineTo(x + 5, p.y + p.h + 19); ctx.lineTo(x + 2, p.y + p.h + 8); ctx.fill();
    }
    ctx.fillStyle = "rgba(172,132,195,.34)";
    ctx.fillRect(p.x + p.w * 0.25, p.y + 6, 24, 1);
    if (p.moving) {
      ctx.fillStyle = "#ffba79";
      ctx.fillRect(p.x + 7, p.y + 5, p.w - 14, 2);
      ctx.fillStyle = "#1b151d";
      for (let x = p.x + 12; x < p.x + p.w - 8; x += 22) ctx.fillRect(x, p.y + 10, 5, 3);
    }
  }

  function drawEnemyPosts() {
    for (const post of enemyPosts) {
      ctx.fillStyle = "#191720";
      ctx.fillRect(post.x, post.y - 13, 12, 13);
      ctx.fillRect(post.x + 2, post.y - 18, 8, 5);
      ctx.fillStyle = "#544354";
      ctx.fillRect(post.x + 2, post.y - 13, 3, 8);
      ctx.fillRect(post.x + 4, post.y - 19, 4, 2);
      ctx.fillStyle = "rgba(201,151,216,.34)";
      ctx.fillRect(post.x + 2, post.y - 13, 8, 1);
    }
  }

  function drawObstacles() {
    for (const obstacle of obstacles) {
      ctx.fillStyle = "rgba(0,0,0,.35)";
      ctx.fillRect(obstacle.x + 4, obstacle.y + 5, obstacle.w, obstacle.h);
      ctx.fillStyle = "#292632";
      ctx.fillRect(obstacle.x, obstacle.y + 4, obstacle.w, obstacle.h - 4);
      ctx.fillStyle = "#53485a";
      ctx.fillRect(obstacle.x + 3, obstacle.y, obstacle.w - 6, 5);
      ctx.fillStyle = "#78657d";
      ctx.fillRect(obstacle.x + 5, obstacle.y + 5, 3, obstacle.h - 12);
      ctx.fillStyle = "#171720";
      ctx.fillRect(obstacle.x + obstacle.w - 7, obstacle.y + 10, 3, obstacle.h - 13);
      ctx.fillStyle = "rgba(205,174,221,.3)";
      ctx.fillRect(obstacle.x + 4, obstacle.y + 5, obstacle.w - 8, 1);
    }
  }

  function drawImpactRadius() {
    if (!wave && !player.slam && player.slamCooldown > 0) return;
    const groundedPreview = !wave && player.grounded && !player.slam;
    const centerX = wave ? wave.x : player.x + player.w / 2;
    const centerY = wave ? wave.y : player.y + player.h;
    ctx.save();
    ctx.fillStyle = groundedPreview
      ? "rgba(212,167,255,.055)"
      : wave ? "rgba(212,167,255,.12)" : "rgba(212,167,255,.1)";
    ctx.beginPath(); ctx.arc(centerX, centerY, SHOCKWAVE_RADIUS, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = groundedPreview
      ? "rgba(219,192,255,.68)"
      : wave ? "rgba(235,211,255,.98)" : "rgba(219,192,255,.92)";
    ctx.lineWidth = groundedPreview ? 4 : 6;
    ctx.shadowColor = "#d4a7ff";
    ctx.shadowBlur = groundedPreview ? 10 : 18;
    ctx.beginPath(); ctx.arc(centerX, centerY, SHOCKWAVE_RADIUS, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
      const innerX = centerX + Math.cos(angle) * (SHOCKWAVE_RADIUS - 7);
      const innerY = centerY + Math.sin(angle) * (SHOCKWAVE_RADIUS - 7);
      const outerX = centerX + Math.cos(angle) * (SHOCKWAVE_RADIUS + 7);
      const outerY = centerY + Math.sin(angle) * (SHOCKWAVE_RADIUS + 7);
      ctx.moveTo(innerX, innerY); ctx.lineTo(outerX, outerY);
    }
    ctx.stroke();

    for (const index of encounters[activeEncounter].enemies) {
      const enemy = enemies[index];
      if (!enemy.alive || enemy.secured ||
          distanceToEnemy(enemy, centerX, centerY) > SHOCKWAVE_RADIUS) continue;
      ctx.strokeStyle = wave ? "rgba(159,234,255,.85)" : "rgba(159,234,255,.55)";
      ctx.lineWidth = 5;
      ctx.fillStyle = wave ? "rgba(159,234,255,.16)" : "rgba(159,234,255,.1)";
      ctx.fillRect(enemy.x - 4, enemy.y - 4, enemy.w + 8, enemy.h + 8);
      ctx.strokeRect(enemy.x - 4, enemy.y - 4, enemy.w + 8, enemy.h + 8);
    }
    ctx.restore();
  }

  function drawMovingHazards() {
    for (const hazard of movingHazards) {
      const glow = ctx.createRadialGradient(hazard.x, hazard.y, 2, hazard.x, hazard.y, hazard.radius * 2.8);
      glow.addColorStop(0, "rgba(255,188,112,.5)");
      glow.addColorStop(1, "rgba(255,95,67,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(hazard.x - hazard.radius * 3, hazard.y - hazard.radius * 3, hazard.radius * 6, hazard.radius * 6);
      ctx.save();
      ctx.shadowColor = "#ff714d";
      ctx.shadowBlur = 17;
      ctx.fillStyle = "#e64e4a";
      ctx.beginPath(); ctx.arc(hazard.x, hazard.y, hazard.radius, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ffc17c";
      ctx.beginPath(); ctx.arc(hazard.x - 4, hazard.y - 4, hazard.radius * 0.42, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  function drawRotatingObstacles() {
    for (const obstacle of rotatingObstacles) {
      ctx.save();
      ctx.translate(obstacle.x, obstacle.y);
      ctx.rotate(obstacle.angle);
      ctx.shadowColor = "#ff8056";
      ctx.shadowBlur = 13;
      ctx.fillStyle = "#20171d";
      ctx.fillRect(-obstacle.length / 2, -obstacle.thickness / 2, obstacle.length, obstacle.thickness);
      ctx.fillStyle = "#a34d48";
      ctx.fillRect(-obstacle.length / 2 + 5, -obstacle.thickness / 2 + 2, obstacle.length - 10, obstacle.thickness - 4);
      ctx.fillStyle = "#f3a166";
      for (let x = -obstacle.length / 2 + 12; x < obstacle.length / 2 - 8; x += 22) {
        ctx.fillRect(x, -1, 8, 2);
      }
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = "#e7a260"; ctx.fill();
      ctx.restore();
    }
  }

  function drawEnemies() {
    for (const enemy of enemies) {
      if (!enemy.alive || (!enemy.secured &&
          !encounters[activeEncounter].enemies.includes(enemies.indexOf(enemy)))) continue;
      const stunned = enemy.stun > 0 || enemy.secured;
      const frame = stunned ? 0 : Math.floor(elapsed * 7 + enemy.phase) % 2;
      const sprite = enemySprites[enemy.variant][frame];
      const bob = stunned ? 0 : Math.sin(elapsed * 5 + enemy.phase) * 1.5;
      ctx.save();
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = "rgba(0,0,0,.4)";
      ctx.beginPath();
      ctx.ellipse(enemy.x + enemy.w / 2, enemy.y + enemy.h + 1, 15, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.imageSmoothingEnabled = false;
      ctx.translate(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2 + bob);
      ctx.scale(enemy.direction, 1);
      ctx.shadowColor = stunned ? "#9feaff" : sprite === enemySprites[enemy.variant][0] ? "#e58bc4" : "#c27cec";
      ctx.shadowBlur = 10;
      ctx.drawImage(sprite, -16, -18, 32, 36);
      if (stunned) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#b9f4ff";
        ctx.fillRect(-18, -15, 3, 3);
        ctx.fillRect(15, -12, 3, 3);
        ctx.fillRect(-2, -22, 3, 3);
      }
      ctx.restore();
    }
  }

  function drawSeal(seal) {
    if (seal.broken) {
      ctx.globalAlpha = 0.24;
      ctx.strokeStyle = "#d6a5ff"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(seal.x, seal.y, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
      return;
    }
    const pulse = 1 + Math.sin(seal.pulse) * 0.09;
    ctx.save(); ctx.translate(seal.x, seal.y); ctx.scale(pulse, pulse);
    ctx.shadowColor = "#c17bff"; ctx.shadowBlur = 20;
    ctx.fillStyle = "#c98cff";
    ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(12, -6); ctx.lineTo(8, 10); ctx.lineTo(0, 16); ctx.lineTo(-8, 10); ctx.lineTo(-12, -6); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#f4d8ff";
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(5, -4); ctx.lineTo(2, 6); ctx.lineTo(0, 10); ctx.lineTo(-3, 5); ctx.lineTo(-5, -4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(225,184,255,.55)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, 0, 23 + Math.sin(seal.pulse) * 3, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawScorePopups() {
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "500 14px 'DM Mono', monospace";
    for (const popup of scorePopups) {
      ctx.globalAlpha = Math.min(1, popup.life / popup.maxLife);
      ctx.fillStyle = popup.color;
      ctx.shadowColor = popup.color;
      ctx.shadowBlur = 8;
      ctx.fillText(popup.text, popup.x, popup.y);
    }
    ctx.restore();
  }

  function drawPlayer() {
    if (player.invulnerable > 0 && Math.floor(elapsed * 14) % 2 === 0) return;
    const x = player.x, y = player.y;
    const moving = player.grounded && Math.abs(player.vx) > 0.25;
    const step = Math.floor(elapsed * 11) % 2;
    const sprite = player.slam
      ? playerSprites.slam
      : !player.grounded
        ? playerSprites.jump
        : moving
          ? playerSprites.walk[step]
          : playerSprites.idle[Math.floor(elapsed * 2) % 2];
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(x + player.w / 2, y + player.h);
    ctx.scale(player.facing, 1);
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath(); ctx.ellipse(0, 1, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
    if (player.slam) {
      ctx.shadowColor = "#cf8dff"; ctx.shadowBlur = 15; ctx.fillStyle = "#d2a0ff";
      ctx.beginPath(); ctx.arc(0, -27, 16, 0, Math.PI * 2); ctx.fill();
    }
    ctx.drawImage(sprite, -20, -52, 40, 52);
    ctx.restore();
  }

  function drawHUD() {
    ctx.fillStyle = "rgba(9,10,17,.74)";
    ctx.fillRect(0, 0, W, 78);
    ctx.fillStyle = "rgba(206,180,224,.2)"; ctx.fillRect(0, 77, W, 1);
    ctx.fillStyle = "#e9e2ec"; ctx.font = "600 21px 'Space Grotesk', sans-serif";
    ctx.fillText("VERTICAL", 38, 36);
    ctx.fillStyle = "#c795e4"; ctx.fillText("IMPACT", 38, 59);
    ctx.fillStyle = "#858092"; ctx.font = "500 10px 'DM Mono', monospace";
    ctx.fillText(currentLevel.name, 167, 47);

    ctx.fillStyle = "#888394"; ctx.font = "500 10px 'DM Mono', monospace";
    ctx.fillText("VITALITY", 922, 29);
    ctx.fillStyle = "#888394";
    ctx.fillText("IMPACT SCORE", 796, 29);
    ctx.fillStyle = "#e2d4eb";
    ctx.font = "500 14px 'DM Mono', monospace";
    ctx.fillText(String(impactScore).padStart(6, "0"), 796, 54);
    for (let i = 0; i < 3; i++) {
      const x = 922 + i * 28;
      ctx.fillStyle = i < health ? "#ed91c9" : "#403947";
      ctx.shadowColor = i < health ? "#db6bb2" : "transparent";
      ctx.shadowBlur = i < health ? 9 : 0;
      ctx.beginPath(); ctx.moveTo(x + 8, 39); ctx.lineTo(x + 16, 46); ctx.lineTo(x + 14, 59);
      ctx.lineTo(x + 8, 64); ctx.lineTo(x + 2, 59); ctx.lineTo(x, 46); ctx.closePath(); ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#888394"; ctx.fillText("WARDENS", 1046, 29);
    encounters[activeEncounter].enemies.forEach((index, i) => {
      const enemy = enemies[index];
      ctx.strokeStyle = enemy.stun > 0 || enemy.secured ? "#9feaff" : "#665b70";
      ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(1055 + i * 25, 51, 7, 0, Math.PI * 2);
      if (enemy.stun > 0 || enemy.secured) { ctx.fillStyle = "#9feaff"; ctx.fill(); } else ctx.stroke();
    });
    if (encounters[activeEncounter].targetGroups.length > 1) {
      ctx.strokeStyle = "rgba(198,166,218,.35)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(1092, 43); ctx.lineTo(1092, 59); ctx.stroke();
    }
    ctx.fillStyle = "#888394"; ctx.fillText("SLAM", 1144, 29);
    ctx.fillStyle = "#393342"; ctx.fillRect(1144, 43, 92, 5);
    ctx.fillStyle = player.slamCooldown === 0 ? "#c795e4" : "#8c78a1";
    ctx.fillRect(1144, 43, 92 * (1 - player.slamCooldown / SLAM_COOLDOWN), 5);
    ctx.fillStyle = player.slamCooldown === 0 ? "#c795e4" : "#888394";
    ctx.fillText(player.slamCooldown === 0 ? "READY" : "RECHARGING", 1144, 65);

    const encounter = encounters[activeEncounter];
    ctx.fillStyle = "rgba(9,10,17,.76)";
    ctx.fillRect(362, 88, 556, 48);
    ctx.strokeStyle = "rgba(198,166,218,.26)";
    ctx.lineWidth = 1;
    ctx.strokeRect(362.5, 88.5, 555, 47);
    ctx.textAlign = "center";
    ctx.fillStyle = "#e7d8ee";
    ctx.font = "500 12px 'DM Mono', monospace";
    ctx.fillText(encounter.title, W / 2, 106);
    ctx.fillStyle = "#bdabc9";
    ctx.font = "10px 'DM Mono', monospace";
    ctx.fillText(
      currentLevelIndex === 1 && encounter.completedGroups[0]
        ? "FIRST TARGET GROUP SECURED; MOVE TO THE FAR GROUP"
        : encounter.instruction,
      W / 2, 124
    );
    ctx.textAlign = "left";

    ctx.fillStyle = "rgba(12,12,20,.62)";
    ctx.fillRect(24, H - 48, 402, 30);
    ctx.fillStyle = "#aaa4b2"; ctx.font = "11px 'DM Mono', monospace";
    ctx.fillText("A / D  MOVE     SPACE  JUMP     S  IMPACT", 38, H - 28);
    ctx.textAlign = "right";
    ctx.fillStyle = "#a59aaa";
    ctx.fillText(
      currentLevelIndex === 1
        ? "DODGE HAZARDS; STUN BOTH GROUPS WITH WELL-PLACED SLAMS"
        : "STUN THE ACTIVE GROUP WITH A LANDING SHOCKWAVE",
      W - 30, H - 28
    );
    ctx.textAlign = "left";
  }

  function draw() {
    ctx.save();
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    drawBackground();
    for (const platform of platforms) drawPlatform(platform);
    drawEnemyPosts();
    drawObstacles();
    drawImpactRadius();
    drawMovingHazards();
    drawRotatingObstacles();
    seals.forEach(drawSeal);
    drawEnemies();
    if (wave) {
      ctx.globalAlpha = Math.max(0, wave.life / 0.55);
      ctx.strokeStyle = "#d4a7ff"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha *= 0.55;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(wave.x, wave.y, Math.max(0, wave.radius - 9), 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    drawPlayer();
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    drawScorePopups();
    ctx.globalAlpha = 1;
    ctx.restore();
    drawHUD();

    if (flash > 0) {
      ctx.fillStyle = `rgba(218,178,255,${flash * 0.18})`; ctx.fillRect(0, 0, W, H);
    }
    if (state !== "playing") drawEndCard();
  }

  function drawEndCard() {
    ctx.fillStyle = "rgba(8,8,15,.78)"; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.fillStyle = state === "won" ? "#e5c4ff" : "#f2a0b1";
    ctx.font = "600 42px 'Space Grotesk', sans-serif";
    ctx.fillText(state === "won" ? "BOTH WARDS ARE BROKEN" : "THE DARK CLAIMS YOU", W / 2, 310);
    ctx.fillStyle = "#c0b9c9"; ctx.font = "15px 'DM Mono', monospace";
    ctx.fillText(state === "won" ? "BOTH ENEMY GROUPS STUNNED  /  AREA SECURED" : "YOUR VITALITY HAS RUN OUT", W / 2, 350);
    ctx.fillStyle = "#f0eaf4"; ctx.fillText("PRESS  R  TO RETURN", W / 2, 405);
    ctx.textAlign = "left";
  }

  function frame(time) {
    const dt = Math.min((time - lastTime) / 1000 || 0, 0.033);
    lastTime = time;
    update(dt);
    draw();
    keys.clear();
    requestAnimationFrame(frame);
  }
  window.addEventListener("keydown", (event) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(event.code)) event.preventDefault();
    if (!keysDown.has(event.code)) keys.add(event.code);
    keysDown.add(event.code);
    if ((state === "won" || state === "lost") && event.code === "KeyR") reset();
  });
  window.addEventListener("keyup", (event) => keysDown.delete(event.code));
  window.addEventListener("blur", () => keysDown.clear());
  canvas.addEventListener("pointerdown", () => canvas.focus());
  announce();
  requestAnimationFrame(frame);
})();
