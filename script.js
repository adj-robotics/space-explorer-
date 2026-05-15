const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// GAME STATE
let gameState = "menu";
let score = 0;
let frame = 0;

// PLAYER
const player = {
  x: 120,
  y: canvas.height / 2,
  size: 18,
  velocityY: 0
};

// ENEMY (AI)
const enemy = {
  x: canvas.width - 200,
  y: canvas.height / 2,
  size: 18
};

// PHYSICS
const gravity = 0.4;
const lift = -0.8;

let flying = false;

// OBJECTS
let obstacles = [];
let particles = [];
let leaderboard = [];


// CONTROLS
window.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    flying = true;

    if (gameState === "menu") {
      gameState = "playing";
    }
  }

  if (e.code === "KeyR") {
    restartGame();
  }
});

window.addEventListener("keyup", (e) => {
  if (e.code === "Space") {
    flying = false;
  }
});

// MOBILE
window.addEventListener("touchstart", () => {
  flying = true;
  if (gameState === "menu") gameState = "playing";
});

window.addEventListener("touchend", () => {
  flying = false;
});


// OBSTACLES
function createObstacle() {
  const gap = 170;

  const topHeight =
    Math.random() * (canvas.height - gap - 100) + 50;

  obstacles.push({
    x: canvas.width,
    width: 50,
    topHeight,
    bottomY: topHeight + gap,
    passed: false
  });
}


// PARTICLES
function createParticles(x, y) {
  for (let i = 0; i < 15; i++) {
    particles.push({
      x,
      y,
      vx: Math.random() * 6 - 3,
      vy: Math.random() * 6 - 3,
      life: 40
    });
  }
}

function updateParticles() {
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.life--;

    ctx.fillStyle = "orange";
    ctx.fillRect(p.x, p.y, 3, 3);
  });

  particles = particles.filter(p => p.life > 0);
}


// PLAYER
function drawPlayer() {
  ctx.fillStyle = "cyan";
  ctx.beginPath();
  ctx.moveTo(player.x - player.size, player.y + player.size);
  ctx.lineTo(player.x + player.size, player.y);
  ctx.lineTo(player.x - player.size, player.y - player.size);
  ctx.closePath();
  ctx.fill();
}


// ENEMY AI
function updateEnemy() {
  if (player.y < enemy.y) enemy.y -= 2;
  else enemy.y += 2;

  enemy.x -= 2;

  if (enemy.x < -50) enemy.x = canvas.width + 200;

  const dx = player.x - enemy.x;
  const dy = player.y - enemy.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist < player.size + enemy.size) {
    createParticles(player.x, player.y);
    endGame();
  }

  ctx.fillStyle = "red";
  ctx.fillRect(enemy.x - 10, enemy.y - 10, 20, 20);
}


// OBSTACLES DRAW
function drawObstacles() {
  ctx.fillStyle = "#ff2d55";

  obstacles.forEach(o => {
    ctx.fillRect(o.x, 0, o.width, o.topHeight);
    ctx.fillRect(o.x, o.bottomY, o.width, canvas.height);
  });
}


// GAME UPDATE
function updateGame() {
  frame++;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // STARS
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = "white";
    ctx.fillRect(
      Math.random() * canvas.width,
      Math.random() * canvas.height,
      2,
      2
    );
  }

  // PLAYER MOVEMENT
  if (flying) player.velocityY += lift;

  player.velocityY += gravity;
  player.y += player.velocityY;

  // OBSTACLES
  if (frame % 90 === 0) createObstacle();

  obstacles.forEach(o => {
    o.x -= 5;

    if (!o.passed && o.x < player.x) {
      score++;
      o.passed = true;
    }

    const hitTop =
      player.x + player.size > o.x &&
      player.x - player.size < o.x + o.width &&
      player.y - player.size < o.topHeight;

    const hitBottom =
      player.x + player.size > o.x &&
      player.x - player.size < o.x + o.width &&
      player.y + player.size > o.bottomY;

    if (hitTop || hitBottom) {
      createParticles(player.x, player.y);
      endGame();
    }
  });

  obstacles = obstacles.filter(o => o.x > -100);

  if (player.y < 0 || player.y > canvas.height) {
    createParticles(player.x, player.y);
    endGame();
  }

  drawPlayer();
  drawObstacles();
  updateEnemy();
  updateParticles();

  ctx.fillStyle = "white";
  ctx.font = "30px Arial";
  ctx.fillText("Score: " + score, 20, 40);
}


// MENU
function drawMenu() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "white";
  ctx.font = "60px Arial";
  ctx.fillText(
    "SPACE WAVES",
    canvas.width / 2 - 200,
    canvas.height / 2
  );

  ctx.font = "25px Arial";
  ctx.fillText(
    "Press SPACE or TAP to start",
    canvas.width / 2 - 170,
    canvas.height / 2 + 60
  );
}


// GAME OVER
function drawGameOver() {
  ctx.fillStyle = "white";
  ctx.font = "60px Arial";
  ctx.fillText(
    "GAME OVER",
    canvas.width / 2 - 180,
    canvas.height / 2
  );

  ctx.font = "25px Arial";
  ctx.fillText(
    "Press R to restart",
    canvas.width / 2 - 120,
    canvas.height / 2 + 50
  );

  ctx.fillText(
    "Leaderboard",
    canvas.width / 2 - 100,
    canvas.height / 2 + 120
  );

  leaderboard.forEach((s, i) => {
    ctx.fillText(
      `${i + 1}. ${s}`,
      canvas.width / 2 - 50,
      canvas.height / 2 + 160 + i * 30
    );
  });
}


// GAME OVER LOGIC
function endGame() {
  gameState = "gameover";

  leaderboard.push(score);
  leaderboard.sort((a, b) => b - a);
  leaderboard = leaderboard.slice(0, 5);
}


// RESTART
function restartGame() {
  gameState = "menu";

  player.y = canvas.height / 2;
  player.velocityY = 0;

  enemy.x = canvas.width - 200;
  enemy.y = canvas.height / 2;

  obstacles = [];
  particles = [];

  score = 0;
  frame = 0;
}


// MAIN LOOP
function animate() {
  requestAnimationFrame(animate);

  if (gameState === "menu") drawMenu();
  else if (gameState === "playing") updateGame();
  else if (gameState === "gameover") drawGameOver();
}

animate();