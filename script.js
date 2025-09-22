// === Canvas Setup ===
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

// === Game State ===
let fruits = [];
let bombs = [];
let score = 0;
let lives = 3;
let gameRunning = false;
let slices = []; // swipe trail

// === UI ===
document.getElementById("startBtn").onclick = startGame;

class Fruit {
  constructor(x, y, radius, color) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.color = color;
    this.vx = (Math.random() - 0.5) * 6;
    this.vy = -Math.random() * 10 - 12;
    this.gravity = 0.4;
    this.sliced = false;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravity;
  }

  draw() {
    ctx.beginPath();
    ctx.fillStyle = this.color;
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

class Bomb {
  constructor(x, y, radius) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.vx = (Math.random() - 0.5) * 6;
    this.vy = -Math.random() * 10 - 12;
    this.gravity = 0.4;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravity;
  }

  draw() {
    ctx.beginPath();
    ctx.fillStyle = "black";
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "red";
    ctx.font = "20px Arial";
    ctx.fillText("💣", this.x - 12, this.y + 8);
  }
}

function startGame() {
  fruits = [];
  bombs = [];
  score = 0;
  lives = 3;
  gameRunning = true;
  gameLoop();
  spawnObjects();
}

function spawnObjects() {
  if (!gameRunning) return;
  let x = Math.random() * canvas.width;
  if (Math.random() < 0.2) {
    bombs.push(new Bomb(x, canvas.height, 25));
  } else {
    fruits.push(new Fruit(x, canvas.height, 25, randomColor()));
  }
  setTimeout(spawnObjects, 1000);
}

function randomColor() {
  const colors = ["red", "green", "orange", "yellow", "purple"];
  return colors[Math.floor(Math.random() * colors.length)];
}

function gameLoop() {
  if (!gameRunning) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // fruits
  for (let i = fruits.length - 1; i >= 0; i--) {
    let f = fruits[i];
    f.update();
    f.draw();
    if (f.y > canvas.height + 50 && !f.sliced) {
      fruits.splice(i, 1);
      lives--;
      updateUI();
      if (lives <= 0) endGame();
    }
  }

  // bombs
  for (let i = bombs.length - 1; i >= 0; i--) {
    let b = bombs[i];
    b.update();
    b.draw();
    if (b.y > canvas.height + 50) bombs.splice(i, 1);
  }

  drawSlices();
  updateUI();
  requestAnimationFrame(gameLoop);
}

function endGame() {
  gameRunning = false;
  alert("Game Over! Final Score: " + score);
}

// === Input & Slicing ===
canvas.addEventListener("mousemove", handleSlice);
canvas.addEventListener("touchmove", e => handleSlice(e.touches[0]));

function handleSlice(e) {
  if (!gameRunning) return;
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  // slice trail
  slices.push({ x, y, time: Date.now() });

  // fruit hit
  for (let i = fruits.length - 1; i >= 0; i--) {
    let f = fruits[i];
    let dx = x - f.x, dy = y - f.y;
    if (!f.sliced && Math.sqrt(dx * dx + dy * dy) < f.radius) {
      f.sliced = true;
      fruits.splice(i, 1);
      score += 10;
    }
  }

  // bomb hit
  for (let i = bombs.length - 1; i >= 0; i--) {
    let b = bombs[i];
    let dx = x - b.x, dy = y - b.y;
    if (Math.sqrt(dx * dx + dy * dy) < b.radius) {
      endGame();
    }
  }
}

function drawSlices() {
  const now = Date.now();
  ctx.strokeStyle = "white";
  ctx.shadowColor = "rgba(255,255,255,0.8)";
  ctx.shadowBlur = 15;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";

  ctx.beginPath();
  for (let i = 0; i < slices.length; i++) {
    let s = slices[i];
    if (now - s.time > 150) {
      slices.splice(i, 1);
      i--;
      continue;
    }
    if (i === 0) ctx.moveTo(s.x, s.y);
    else ctx.lineTo(s.x, s.y);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
}

function updateUI() {
  document.getElementById("score").innerText = "Score: " + score;
  document.getElementById("lives").innerText = "Lives: " + lives;
}
