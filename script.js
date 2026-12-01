"use strict";

// 1. Get the canvas element and its 2D drawing context
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// 2. Logical game resolution (16:9) so drawing coordinates stay consistent
const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;

/**
 * Resize the canvas internal backing buffer for crisp rendering
 * on all screen sizes and high-DPI (Retina) displays.
 */
function resizeCanvas() {
  if (!canvas || !ctx) {
    return;
  }

  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) {
    return;
  }

  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);

  // Scale drawing coordinates from logical (960x540) to actual canvas pixels
  const scaleX = canvas.width / GAME_WIDTH;
  const scaleY = canvas.height / GAME_HEIGHT;
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

  drawGameScreen();
}

/**
 * Draw a simple hospital-themed background.
 */
function drawBackground() {
  // Soft clinic wall gradient
  const wallGradient = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  wallGradient.addColorStop(0, "#e6f4f9");
  wallGradient.addColorStop(0.72, "#f4fbfd");
  wallGradient.addColorStop(0.72, "#d7eaef");
  wallGradient.addColorStop(1, "#c4dfe6");

  ctx.fillStyle = wallGradient;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Subtle floor tile lines at the bottom section
  ctx.strokeStyle = "rgba(43, 76, 101, 0.12)";
  ctx.lineWidth = 2;

  const floorTop = GAME_HEIGHT * 0.72;
  for (let x = 0; x <= GAME_WIDTH; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, floorTop);
    ctx.lineTo(x, GAME_HEIGHT);
    ctx.stroke();
  }

  // Baseboard trim separating wall and floor
  ctx.fillStyle = "#9ec4d0";
  ctx.fillRect(0, floorTop - 6, GAME_WIDTH, 10);
}

/**
 * Draw a simple medical cross emblem above the title.
 */
function drawHospitalEmblem(centerX, centerY) {
  // White circular badge
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(centerX, centerY, 44, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#2a9d8f";
  ctx.lineWidth = 4;
  ctx.stroke();

  // Red/coral medical cross
  ctx.fillStyle = "#e63946";
  ctx.fillRect(centerX - 10, centerY - 26, 20, 52);
  ctx.fillRect(centerX - 26, centerY - 10, 52, 20);
}

/**
 * Draw the basic game screen with the Mini Hospital title.
 */
function drawGameScreen() {
  if (!ctx) {
    return;
  }

  // Clear the canvas before redrawing
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Draw background
  drawBackground();

  // Draw hospital emblem
  drawHospitalEmblem(GAME_WIDTH / 2, 165);

  // Draw game code label
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#2a9d8f";
  ctx.font = "bold 20px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillText("G0277", GAME_WIDTH / 2, 240);

  // Draw main game title
  ctx.fillStyle = "#162636";
  ctx.font = "bold 56px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillText("Mini Hospital", GAME_WIDTH / 2, 295);

  // Draw subtle subtitle
  ctx.fillStyle = "#4a6678";
  ctx.font = "18px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillText("2D HTML5 Canvas Game", GAME_WIDTH / 2, 348);
}

// Re-render cleanly when the window resizes or the page finishes loading
window.addEventListener("resize", resizeCanvas);
if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", resizeCanvas);
} else {
  resizeCanvas();
}
