const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const startBtn = document.getElementById("startBtn");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");

const W = canvas.width;
const H = canvas.height;

const state = {
  running: false,
  gameOver: false,
  score: 0,
  best: Number(localStorage.getItem("sky-hopper-best") || 0),
  pipes: [],
  pipeTimer: 0,
  groundOffset: 0,
};

const bird = {
  x: 110,
  y: H * 0.45,
  r: 16,
  vy: 0,
  gravity: 0.48,
  flapPower: -8.6,
  tilt: 0,
};

const pipeConfig = {
  width: 64,
  gap: 160,
  speed: 2.6,
  interval: 110,
  minTop: 70,
  maxBottomMargin: 160,
};

bestEl.textContent = String(state.best);

function resetGame() {
  state.running = true;
  state.gameOver = false;
  state.score = 0;
  state.pipes = [];
  state.pipeTimer = 40;
  bird.y = H * 0.45;
  bird.vy = 0;
  bird.tilt = 0;
  scoreEl.textContent = "0";
  hideOverlay();
}

function showOverlay(title, text, buttonText) {
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  startBtn.textContent = buttonText;
  overlay.classList.remove("hidden");
}

function hideOverlay() {
  overlay.classList.add("hidden");
}

function flap() {
  if (!state.running) {
    resetGame();
  }
  if (!state.gameOver) {
    bird.vy = bird.flapPower;
  }
}

function spawnPipe() {
  const maxTop = H - pipeConfig.gap - pipeConfig.maxBottomMargin;
  const topHeight = Math.floor(
    Math.random() * (maxTop - pipeConfig.minTop) + pipeConfig.minTop
  );

  state.pipes.push({
    x: W + pipeConfig.width,
    topHeight,
    scored: false,
  });
}

function update() {
  if (!state.running || state.gameOver) {
    return;
  }

  bird.vy += bird.gravity;
  bird.y += bird.vy;
  bird.tilt = Math.max(-0.5, Math.min(1.15, bird.vy * 0.06));

  state.pipeTimer -= 1;
  if (state.pipeTimer <= 0) {
    spawnPipe();
    state.pipeTimer = pipeConfig.interval;
  }

  for (const pipe of state.pipes) {
    pipe.x -= pipeConfig.speed;

    if (!pipe.scored && pipe.x + pipeConfig.width < bird.x - bird.r) {
      pipe.scored = true;
      state.score += 1;
      scoreEl.textContent = String(state.score);
    }
  }

  state.pipes = state.pipes.filter((pipe) => pipe.x + pipeConfig.width > -8);

  state.groundOffset = (state.groundOffset + pipeConfig.speed) % 36;

  const hitCeiling = bird.y - bird.r <= 0;
  const hitGround = bird.y + bird.r >= H - 52;
  const hitPipe = state.pipes.some((pipe) => {
    const inPipeX = bird.x + bird.r > pipe.x && bird.x - bird.r < pipe.x + pipeConfig.width;
    if (!inPipeX) {
      return false;
    }
    const gapTop = pipe.topHeight;
    const gapBottom = pipe.topHeight + pipeConfig.gap;
    return bird.y - bird.r < gapTop || bird.y + bird.r > gapBottom;
  });

  if (hitCeiling || hitGround || hitPipe) {
    endGame();
  }
}

function endGame() {
  state.gameOver = true;
  state.running = false;
  if (state.score > state.best) {
    state.best = state.score;
    localStorage.setItem("sky-hopper-best", String(state.best));
    bestEl.textContent = String(state.best);
  }

  showOverlay("Game Over", `You scored ${state.score}. Try again?`, "Restart");
}

function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#88e4ff");
  g.addColorStop(1, "#d9f7ff");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  drawCloud(80, 88, 34);
  drawCloud(270, 130, 30);
  drawCloud(360, 74, 22);
}

function drawCloud(x, y, s) {
  ctx.fillStyle = "rgba(255,255,255,0.72)";
  ctx.beginPath();
  ctx.arc(x, y, s * 0.65, 0, Math.PI * 2);
  ctx.arc(x + s * 0.7, y + 4, s * 0.55, 0, Math.PI * 2);
  ctx.arc(x - s * 0.7, y + 6, s * 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawPipes() {
  for (const pipe of state.pipes) {
    const x = pipe.x;
    const w = pipeConfig.width;
    const topH = pipe.topHeight;
    const bottomY = topH + pipeConfig.gap;

    const pipeGrad = ctx.createLinearGradient(x, 0, x + w, 0);
    pipeGrad.addColorStop(0, "#32cc72");
    pipeGrad.addColorStop(1, "#1d9d55");

    ctx.fillStyle = pipeGrad;

    ctx.fillRect(x, 0, w, topH);
    ctx.fillRect(x, bottomY, w, H - bottomY - 52);

    ctx.fillStyle = "#1a8046";
    ctx.fillRect(x - 4, topH - 12, w + 8, 12);
    ctx.fillRect(x - 4, bottomY, w + 8, 12);
  }
}

function drawBird() {
  ctx.save();
  ctx.translate(bird.x, bird.y);
  ctx.rotate(bird.tilt);

  const bodyGrad = ctx.createLinearGradient(-16, -12, 18, 14);
  bodyGrad.addColorStop(0, "#ffd64a");
  bodyGrad.addColorStop(1, "#ff9f1c");

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(6, -4, 5.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#1d2b3a";
  ctx.beginPath();
  ctx.arc(8, -4, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ff6f3c";
  ctx.beginPath();
  ctx.moveTo(15, 1);
  ctx.lineTo(26, 4);
  ctx.lineTo(15, 8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#ffbf3d";
  ctx.beginPath();
  ctx.ellipse(-2, 5, 8, 5, -0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawGround() {
  const h = 52;
  const y = H - h;
  const patternW = 36;

  ctx.fillStyle = "#eecb69";
  ctx.fillRect(0, y, W, h);

  ctx.fillStyle = "#d5b457";
  for (let i = -2; i < Math.ceil(W / patternW) + 2; i += 1) {
    const x = i * patternW - state.groundOffset;
    ctx.fillRect(x, y + 36, patternW - 10, 6);
  }

  ctx.fillStyle = "#92db5b";
  ctx.fillRect(0, y, W, 12);
}

function draw() {
  drawBackground();
  drawPipes();
  drawGround();
  drawBird();
}

function tick() {
  update();
  draw();
  requestAnimationFrame(tick);
}

window.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    flap();
  }
});

canvas.addEventListener("pointerdown", flap);
startBtn.addEventListener("click", flap);

showOverlay("Tap to Start", "Press Space, click, or tap to flap.", "Play");
tick();
