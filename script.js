"use strict";

// 1. Get the canvas element and its 2D drawing context
const canvas = document.getElementById("gameCanvas");
const ctx = canvas ? canvas.getContext("2d") : null;

// 2. Logical game resolution (16:9) so drawing coordinates stay consistent
const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;

// 3. Friendly hospital color palette (light blue, white, soft green)
const COLORS = {
  headerBg: "#ffffff",
  headerBorder: "#b8dce8",
  titleDark: "#162636",
  tealAccent: "#2a9d8f",
  blueAccent: "#4ea8de",
  blueDark: "#2b7a9b",
  greenSoft: "#74c69d",
  greenDark: "#2f855a",
  emergencyRed: "#e63946",
  floorBase: "#f5fbfd",
  floorAlt: "#ebf5fa",
  floorGrout: "#dcecf3",
  wallFill: "#9ec4d6",
  wallStroke: "#5c8ba1",
  windowGlass: "#a7e6ff",
  windowShine: "#e5f8ff",
  doorFrame: "#6ba4bd",
  doorLeaf: "#d4eef8",
  woodSoft: "#e9c496",
  woodTrim: "#c89b68",
  white: "#ffffff",
  shadow: "rgba(22, 38, 54, 0.12)"
};

// 4. Structured hospital layout data (ready for future patients & staff)
const HOSPITAL_LAYOUT = {
  building: { x: 16, y: 60, w: 928, h: 466 },
  floor: { x: 24, y: 68, w: 912, h: 450 },
  rooms: {
    emergency: { x: 24, y: 68, w: 296, h: 196, tint: "#fdf3f4", label: "EMERGENCY" },
    treatment1: { x: 326, y: 68, w: 302, h: 196, tint: "#eefaf3", label: "TREATMENT ROOM 1" },
    treatment2: { x: 634, y: 68, w: 302, h: 196, tint: "#eef7fc", label: "TREATMENT ROOM 2" },
    waiting: { x: 24, y: 344, w: 332, h: 174, tint: "#edf6fb", label: "WAITING AREA" },
    reception: { x: 362, y: 344, w: 206, h: 174, tint: "#f0faf7", label: "RECEPTION" },
    nurseStation: { x: 574, y: 344, w: 178, h: 174, tint: "#edf9f2", label: "NURSE STATION" },
    doctorStation: { x: 758, y: 344, w: 178, h: 174, tint: "#edf6fc", label: "DOCTOR STATION" }
  },
  // Reusable anchor points for future parts (patients, doctors, nurses)
  waitingChairs: [
    { x: 78, y: 392, color: "#6ec1e4" },
    { x: 132, y: 392, color: "#6ec1e4" },
    { x: 186, y: 392, color: "#6ec1e4" },
    { x: 78, y: 440, color: "#74c69d" },
    { x: 132, y: 440, color: "#74c69d" },
    { x: 186, y: 440, color: "#74c69d" }
  ],
  beds: {
    emergency: { x: 138, y: 124, w: 68, h: 100, blanketColor: "#f28482" },
    treatment1: { x: 443, y: 124, w: 68, h: 100, blanketColor: "#6ec1e4" },
    treatment2: { x: 751, y: 124, w: 68, h: 100, blanketColor: "#74c69d" }
  },
  stations: {
    reception: { x: 392, y: 404, w: 146, h: 38 },
    nurse: { x: 602, y: 412, w: 122, h: 36 },
    doctor: { x: 786, y: 412, w: 122, h: 36 }
  },
  entrance: { x: 136, y: 518, w: 96 }
};

/**
 * Draw a rounded rectangle path safely across all browsers.
 */
function roundedRectPath(x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function fillRoundedRect(x, y, w, h, r, fillColor, strokeColor = null, lineWidth = 2) {
  roundedRectPath(x, y, w, h, r);
  ctx.fillStyle = fillColor;
  ctx.fill();
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

/**
 * Resize the canvas backing buffer for crisp rendering on any screen or HiDPI display.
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

  const scaleX = canvas.width / GAME_WIDTH;
  const scaleY = canvas.height / GAME_HEIGHT;
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

  drawHospitalScreen();
}

/**
 * Draw the top header bar keeping the Mini Hospital title visible.
 */
function drawHeader() {
  ctx.fillStyle = COLORS.headerBg;
  ctx.fillRect(0, 0, GAME_WIDTH, 52);

  // Subtle bottom divider
  ctx.fillStyle = COLORS.headerBorder;
  ctx.fillRect(0, 50, GAME_WIDTH, 2);

  // Mini hospital cross emblem
  const badgeX = 34;
  const badgeY = 25;
  ctx.fillStyle = "#eef9f6";
  ctx.beginPath();
  ctx.arc(badgeX, badgeY, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.tealAccent;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = COLORS.emergencyRed;
  ctx.fillRect(badgeX - 3.5, badgeY - 9, 7, 18);
  ctx.fillRect(badgeX - 9, badgeY - 3.5, 18, 7);

  // Main title
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = COLORS.titleDark;
  ctx.font = "bold 22px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillText("G0277 – Mini Hospital", 60, 26);

  // Friendly wing indicator badge
  fillRoundedRect(776, 12, 166, 28, 14, "#e8f6fb", "#b8dce8", 1.5);
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.blueDark;
  ctx.font = "600 13px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillText("Main Clinic Floor", 859, 26);
}

/**
 * Draw outer canvas backdrop and hospital tiled floor.
 */
function drawFloorTiles() {
  // Soft outer surround
  ctx.fillStyle = "#dfeff6";
  ctx.fillRect(0, 52, GAME_WIDTH, GAME_HEIGHT - 52);

  const { x, y, w, h } = HOSPITAL_LAYOUT.floor;
  const tileSize = 36;

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  // Base tiled grid across the entire hospital interior
  for (let ty = y; ty < y + h; ty += tileSize) {
    for (let tx = x; tx < x + w; tx += tileSize) {
      const isEven = ((Math.floor((tx - x) / tileSize) + Math.floor((ty - y) / tileSize)) % 2) === 0;
      ctx.fillStyle = isEven ? COLORS.floorBase : COLORS.floorAlt;
      ctx.fillRect(tx, ty, tileSize, tileSize);
      ctx.strokeStyle = COLORS.floorGrout;
      ctx.lineWidth = 1;
      ctx.strokeRect(tx, ty, tileSize, tileSize);
    }
  }

  // Soft room floor tints
  Object.values(HOSPITAL_LAYOUT.rooms).forEach((room) => {
    ctx.fillStyle = room.tint;
    ctx.globalAlpha = 0.72;
    ctx.fillRect(room.x, room.y, room.w, room.h);
    ctx.globalAlpha = 1;
  });

  // Cozy waiting area rug
  fillRoundedRect(54, 380, 264, 102, 12, "#d8eef8", "#aad4ea", 2);

  // Hallway direction stripe along the central corridor
  ctx.fillStyle = "rgba(78, 168, 222, 0.14)";
  ctx.fillRect(x, 296, w, 14);

  ctx.restore();
}

/**
 * Draw a wall segment (used for outer & inner hospital walls).
 */
function drawWallSegment(x, y, w, h) {
  ctx.fillStyle = COLORS.wallFill;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = COLORS.wallStroke;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
}

/**
 * Draw an exterior hospital window along a wall.
 */
function drawWindow(x, y, w, h, horizontal = true) {
  ctx.fillStyle = COLORS.white;
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);

  ctx.fillStyle = COLORS.windowGlass;
  ctx.fillRect(x, y, w, h);

  // Glass shine highlight
  ctx.fillStyle = COLORS.windowShine;
  if (horizontal) {
    ctx.fillRect(x + 4, y + 1.5, w - 8, 2);
  } else {
    ctx.fillRect(x + 1.5, y + 4, 2, h - 8);
  }

  ctx.strokeStyle = COLORS.blueDark;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x, y, w, h);

  // Center mullion divider
  ctx.fillStyle = COLORS.white;
  if (horizontal) {
    ctx.fillRect(x + w / 2 - 1.5, y, 3, h);
  } else {
    ctx.fillRect(x, y + h / 2 - 1.5, w, 3);
  }
}

/**
 * Draw a hospital doorway with frame and open door swing indicator.
 */
function drawDoor(x, y, width, swingUp = true, isDouble = false) {
  // Threshold floor strip
  ctx.fillStyle = "#e6f2f7";
  ctx.fillRect(x, y, width, 6);

  // Door frame posts
  ctx.fillStyle = COLORS.blueDark;
  ctx.fillRect(x - 3, y - 1, 5, 8);
  ctx.fillRect(x + width - 2, y - 1, 5, 8);

  if (isDouble) {
    const half = width / 2;
    drawSingleDoorLeaf(x + 2, y + (swingUp ? 0 : 6), half - 3, swingUp, true);
    drawSingleDoorLeaf(x + width - 2, y + (swingUp ? 0 : 6), half - 3, swingUp, false);
  } else {
    drawSingleDoorLeaf(x + 2, y + (swingUp ? 0 : 6), Math.min(34, width - 4), swingUp, true);
  }
}

function drawSingleDoorLeaf(hingeX, hingeY, length, swingUp, hingeOnLeft) {
  const dirY = swingUp ? -1 : 1;
  const dirX = hingeOnLeft ? 1 : -1;

  // Faint door swing arc
  ctx.save();
  ctx.strokeStyle = "rgba(43, 122, 155, 0.28)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  if (hingeOnLeft) {
    ctx.arc(hingeX, hingeY, length, swingUp ? -Math.PI / 2 : 0, swingUp ? 0 : Math.PI / 2);
  } else {
    ctx.arc(hingeX, hingeY, length, swingUp ? -Math.PI : Math.PI / 2, swingUp ? -Math.PI / 2 : Math.PI);
  }
  ctx.stroke();
  ctx.restore();

  // Open door panel
  ctx.fillStyle = COLORS.doorLeaf;
  ctx.strokeStyle = COLORS.doorFrame;
  ctx.lineWidth = 2;
  const leafX = hingeOnLeft ? hingeX : hingeX - 5;
  const leafY = swingUp ? hingeY - length : hingeY;
  ctx.fillRect(leafX, leafY, 5, length);
  ctx.strokeRect(leafX, leafY, 5, length);

  // Small door handle dot
  ctx.fillStyle = COLORS.blueDark;
  ctx.beginPath();
  ctx.arc(hingeX + dirX * 2.5, hingeY + dirY * (length - 6), 2, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draw all hospital walls, windows, doors, and main entrance.
 */
function drawWallsWindowsAndDoors() {
  const b = HOSPITAL_LAYOUT.building;
  const ent = HOSPITAL_LAYOUT.entrance;

  // Outer perimeter walls (8px thick)
  drawWallSegment(b.x, b.y, b.w, 8); // Top wall
  drawWallSegment(b.x, b.y, 8, b.h); // Left wall
  drawWallSegment(b.x + b.w - 8, b.y, 8, b.h); // Right wall

  // Bottom outer wall split around main entrance
  drawWallSegment(b.x, b.y + b.h - 8, ent.x - b.x, 8);
  drawWallSegment(ent.x + ent.w, b.y + b.h - 8, b.x + b.w - (ent.x + ent.w), 8);

  // Interior vertical walls (Top wing)
  drawWallSegment(320, 68, 6, 196);
  drawWallSegment(628, 68, 6, 196);

  // Top wing horizontal corridor wall with 3 doorways
  drawWallSegment(24, 264, 108, 6);
  drawWallSegment(212, 264, 235, 6);
  drawWallSegment(507, 264, 248, 6);
  drawWallSegment(815, 264, 121, 6);

  drawDoor(132, 264, 80, true, true);  // Emergency double door
  drawDoor(447, 264, 60, true, false); // Treatment 1 door
  drawDoor(755, 264, 60, true, false); // Treatment 2 door

  // Bottom wing vertical walls
  drawWallSegment(356, 404, 6, 114); // Partial divider between Waiting & Reception
  drawWallSegment(568, 344, 6, 174); // Reception / Nurse Station divider
  drawWallSegment(752, 344, 6, 174); // Nurse / Doctor Station divider

  // Bottom wing horizontal corridor wall with open lobby archways & station doors
  drawWallSegment(24, 338, 86, 6);
  drawWallSegment(270, 338, 122, 6);
  drawWallSegment(538, 338, 95, 6);
  drawWallSegment(693, 338, 124, 6);
  drawWallSegment(877, 338, 59, 6);

  drawDoor(633, 338, 60, true, false); // Nurse Station door
  drawDoor(817, 338, 60, true, false); // Doctor Station door

  // Exterior Windows (Top wall)
  drawWindow(72, 60, 72, 8, true);
  drawWindow(200, 60, 72, 8, true);
  drawWindow(380, 60, 72, 8, true);
  drawWindow(504, 60, 72, 8, true);
  drawWindow(688, 60, 72, 8, true);
  drawWindow(812, 60, 72, 8, true);

  // Exterior Windows (Left & Right walls)
  drawWindow(16, 124, 8, 68, false);
  drawWindow(16, 396, 8, 68, false);
  drawWindow(936, 124, 8, 68, false);
  drawWindow(936, 396, 8, 68, false);

  // Exterior Windows (Bottom wall)
  drawWindow(268, 518, 66, 8, true);
  drawWindow(628, 518, 68, 8, true);
  drawWindow(812, 518, 68, 8, true);

  // Main Hospital Entrance (bottom-left sliding glass doors + welcome mat)
  fillRoundedRect(ent.x + 10, ent.y - 20, ent.w - 20, 18, 4, "#cce8f4", "#7db8d4", 1.5);
  ctx.fillStyle = COLORS.blueDark;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 10px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillText("ENTRANCE", ent.x + ent.w / 2, ent.y - 11);

  // Sliding glass panels
  ctx.fillStyle = COLORS.windowGlass;
  ctx.fillRect(ent.x, ent.y, ent.w, 8);
  ctx.strokeStyle = COLORS.blueDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(ent.x, ent.y, ent.w, 8);
  ctx.beginPath();
  ctx.moveTo(ent.x + ent.w / 2, ent.y);
  ctx.lineTo(ent.x + ent.w / 2, ent.y + 8);
  ctx.stroke();
}

/**
 * Draw a colored label badge at the top of a room or station.
 */
function drawZoneLabel(centerX, y, text, bgColor, hasCross = false) {
  ctx.font = "bold 12px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  const textWidth = ctx.measureText(text).width;
  const paddingX = hasCross ? 26 : 16;
  const pillW = textWidth + paddingX * 2;
  const pillH = 24;

  // Soft shadow
  fillRoundedRect(centerX - pillW / 2, y + 2, pillW, pillH, 12, COLORS.shadow);
  fillRoundedRect(centerX - pillW / 2, y, pillW, pillH, 12, bgColor);

  if (hasCross) {
    const cx = centerX - pillW / 2 + 15;
    const cy = y + pillH / 2;
    ctx.fillStyle = COLORS.white;
    ctx.fillRect(cx - 2, cy - 5.5, 4, 11);
    ctx.fillRect(cx - 5.5, cy - 2, 11, 4);
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = COLORS.white;
  ctx.fillText(text, hasCross ? centerX + 7 : centerX, y + pillH / 2 + 0.5);
}

/**
 * Draw a top-down 2D hospital bed inside a room.
 */
function drawHospitalBed(bed) {
  const { x, y, w, h, blanketColor } = bed;

  // Soft floor shadow
  fillRoundedRect(x + 3, y + 4, w, h, 8, COLORS.shadow);

  // Outer bed frame
  fillRoundedRect(x, y, w, h, 8, "#ffffff", "#8ebad0", 2);

  // Headboard and footboard
  fillRoundedRect(x + 2, y + 2, w - 4, 10, 4, "#7fb3cc");
  fillRoundedRect(x + 4, y + h - 9, w - 8, 7, 3, "#a8cedf");

  // White pillow
  fillRoundedRect(x + 12, y + 16, w - 24, 18, 6, "#f7fbff", "#c8e0ec", 1.5);

  // Colored blanket + folded top sheet
  fillRoundedRect(x + 6, y + 40, w - 12, h - 52, 6, blanketColor);
  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  ctx.fillRect(x + 6, y + 40, w - 12, 7);

  // Side safety rails
  ctx.fillStyle = "#c0dce8";
  fillRoundedRect(x - 2, y + 26, 4, 44, 2, "#b3d4e3", "#74a4bb", 1);
  fillRoundedRect(x + w - 2, y + 26, 4, 44, 2, "#b3d4e3", "#74a4bb", 1);
}

/**
 * Draw medical room equipment (cabinets, tables, monitors, stools).
 */
function drawMedicalSideTable(x, y, hasChart = false) {
  fillRoundedRect(x + 2, y + 2, 30, 30, 5, COLORS.shadow);
  fillRoundedRect(x, y, 30, 30, 5, "#ffffff", "#9ac2d6", 1.8);
  if (hasChart) {
    fillRoundedRect(x + 7, y + 6, 16, 18, 2, "#dff2fc", "#4ea8de", 1.2);
    ctx.fillStyle = "#4ea8de";
    ctx.fillRect(x + 10, y + 11, 10, 2);
    ctx.fillRect(x + 10, y + 16, 7, 2);
  } else {
    // Small lamp / bottle icon
    ctx.fillStyle = COLORS.greenSoft;
    ctx.beginPath();
    ctx.arc(x + 15, y + 15, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMedicalCabinet(x, y, w = 44, h = 24) {
  fillRoundedRect(x + 2, y + 2, w, h, 4, COLORS.shadow);
  fillRoundedRect(x, y, w, h, 4, "#ffffff", "#8ebad0", 1.8);
  ctx.fillStyle = "#cbe8f5";
  ctx.fillRect(x + 4, y + 4, w - 8, 6);
  // Tiny red cross mark
  ctx.fillStyle = COLORS.emergencyRed;
  ctx.fillRect(x + w / 2 - 1.5, y + 12, 3, 8);
  ctx.fillRect(x + w / 2 - 4, y + 14.5, 8, 3);
}

function drawDoctorStool(cx, cy, color = "#6ec1e4") {
  ctx.fillStyle = COLORS.shadow;
  ctx.beginPath();
  ctx.arc(cx + 2, cy + 2, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.blueDark;
  ctx.lineWidth = 1.8;
  ctx.stroke();
}

function drawHeartMonitor(x, y) {
  fillRoundedRect(x + 2, y + 2, 34, 34, 6, COLORS.shadow);
  fillRoundedRect(x, y, 34, 34, 6, "#ffffff", "#74a4bb", 1.8);
  fillRoundedRect(x + 5, y + 5, 24, 18, 3, "#1b3b4b");

  // Heartbeat ECG line
  ctx.strokeStyle = "#5ef2b6";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x + 7, y + 15);
  ctx.lineTo(x + 12, y + 15);
  ctx.lineTo(x + 15, y + 9);
  ctx.lineTo(x + 18, y + 20);
  ctx.lineTo(x + 21, y + 12);
  ctx.lineTo(x + 27, y + 15);
  ctx.stroke();
}

/**
 * Draw the Emergency Room and the two Treatment Rooms.
 */
function drawTopWingRooms() {
  const { emergency, treatment1, treatment2 } = HOSPITAL_LAYOUT.rooms;

  // 1. Emergency Room
  drawZoneLabel(emergency.x + emergency.w / 2, 82, emergency.label, COLORS.emergencyRed, true);
  drawHospitalBed(HOSPITAL_LAYOUT.beds.emergency);
  drawHeartMonitor(74, 130);
  drawMedicalCabinet(64, 188, 46, 26);
  // IV stand
  ctx.fillStyle = "#8ebad0";
  ctx.beginPath();
  ctx.arc(230, 146, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#bfe8f7";
  ctx.fillRect(226, 134, 8, 10);
  drawMedicalCabinet(256, 82, 46, 22);

  // 2. Treatment Room 1
  drawZoneLabel(treatment1.x + treatment1.w / 2, 82, treatment1.label, COLORS.tealAccent);
  drawHospitalBed(HOSPITAL_LAYOUT.beds.treatment1);
  drawMedicalSideTable(396, 132, false);
  drawMedicalCabinet(342, 82, 46, 22);
  drawDoctorStool(540, 174, "#74c69d");
  drawMedicalCabinet(566, 82, 46, 22);

  // 3. Treatment Room 2
  drawZoneLabel(treatment2.x + treatment2.w / 2, 82, treatment2.label, COLORS.blueDark);
  drawHospitalBed(HOSPITAL_LAYOUT.beds.treatment2);
  drawMedicalSideTable(704, 132, true);
  drawMedicalCabinet(650, 82, 46, 22);
  drawDoctorStool(848, 174, "#6ec1e4");
  drawMedicalCabinet(874, 82, 46, 22);
}

/**
 * Draw a friendly waiting room chair.
 */
function drawWaitingChair(x, y, seatColor) {
  // Shadow
  fillRoundedRect(x + 2, y + 3, 38, 28, 7, COLORS.shadow);
  // Seat cushion
  fillRoundedRect(x, y, 38, 28, 7, seatColor, "#4689a8", 1.6);
  // Backrest
  fillRoundedRect(x + 2, y - 5, 34, 10, 4, COLORS.white, "#4689a8", 1.5);
  // Armrests
  fillRoundedRect(x - 2, y + 6, 5, 18, 2, "#e5f3fa", "#4689a8", 1.2);
  fillRoundedRect(x + 35, y + 6, 5, 18, 2, "#e5f3fa", "#4689a8", 1.2);
}

/**
 * Draw the Patient Waiting Area with chairs and side table.
 */
function drawWaitingArea() {
  const waiting = HOSPITAL_LAYOUT.rooms.waiting;
  drawZoneLabel(waiting.x + waiting.w / 2, 350, waiting.label, COLORS.blueAccent);

  HOSPITAL_LAYOUT.waitingChairs.forEach((chair) => {
    drawWaitingChair(chair.x, chair.y, chair.color);
  });

  // Side magazine table
  fillRoundedRect(256, 412, 40, 40, 8, COLORS.woodSoft, COLORS.woodTrim, 1.8);
  fillRoundedRect(264, 420, 14, 18, 2, COLORS.white, "#9ec4d6", 1);
  fillRoundedRect(272, 425, 14, 18, 2, "#bfe8f7", "#4ea8de", 1);
}

/**
 * Draw the Reception Desk, Nurse Station, and Doctor Station.
 */
function drawStations() {
  const { reception, nurseStation, doctorStation } = HOSPITAL_LAYOUT.rooms;
  const desks = HOSPITAL_LAYOUT.stations;

  // 1. Reception Desk
  drawZoneLabel(reception.x + reception.w / 2, 350, reception.label, COLORS.tealAccent);
  drawDoctorStool(465, 462, "#6ec1e4");

  const rDesk = desks.reception;
  fillRoundedRect(rDesk.x + 2, rDesk.y + 3, rDesk.w, rDesk.h, 10, COLORS.shadow);
  fillRoundedRect(rDesk.x, rDesk.y, rDesk.w, rDesk.h, 10, COLORS.white, COLORS.tealAccent, 2.5);
  fillRoundedRect(rDesk.x + 6, rDesk.y + 5, rDesk.w - 12, 10, 4, "#cceef5");
  // Reception monitor & notepad
  fillRoundedRect(rDesk.x + 20, rDesk.y + 18, 26, 12, 3, "#2b4c65");
  fillRoundedRect(rDesk.x + 104, rDesk.y + 18, 22, 13, 2, "#fff5cc", "#d8be6a", 1);
  // Reception nameplate on front of desk
  fillRoundedRect(rDesk.x + 48, rDesk.y + 18, 50, 14, 4, COLORS.tealAccent);
  ctx.fillStyle = COLORS.white;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 8px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillText("CHECK-IN", rDesk.x + 73, rDesk.y + 25.5);

  // 2. Nurse Station
  drawZoneLabel(nurseStation.x + nurseStation.w / 2, 350, nurseStation.label, COLORS.greenDark);
  drawDoctorStool(663, 466, "#74c69d");

  const nDesk = desks.nurse;
  fillRoundedRect(nDesk.x + 2, nDesk.y + 3, nDesk.w, nDesk.h, 8, COLORS.shadow);
  fillRoundedRect(nDesk.x, nDesk.y, nDesk.w, nDesk.h, 8, COLORS.white, COLORS.greenSoft, 2.5);
  fillRoundedRect(nDesk.x + 8, nDesk.y + 6, nDesk.w - 16, 8, 3, "#dff5ea");
  // First-aid kit & monitor
  fillRoundedRect(nDesk.x + 16, nDesk.y + 17, 24, 13, 3, "#ffffff", COLORS.emergencyRed, 1.5);
  ctx.fillStyle = COLORS.emergencyRed;
  ctx.fillRect(nDesk.x + 26.5, nDesk.y + 19.5, 3, 8);
  ctx.fillRect(nDesk.x + 24, nDesk.y + 22, 8, 3);
  fillRoundedRect(nDesk.x + 80, nDesk.y + 17, 26, 12, 3, "#2b4c65");
  // Supply shelf along bottom wall
  drawMedicalCabinet(616, 488, 94, 20);

  // 3. Doctor Station
  drawZoneLabel(doctorStation.x + doctorStation.w / 2, 350, doctorStation.label, COLORS.blueDark);
  drawDoctorStool(847, 466, "#6ec1e4");

  const dDesk = desks.doctor;
  fillRoundedRect(dDesk.x + 2, dDesk.y + 3, dDesk.w, dDesk.h, 8, COLORS.shadow);
  fillRoundedRect(dDesk.x, dDesk.y, dDesk.w, dDesk.h, 8, COLORS.white, COLORS.blueAccent, 2.5);
  fillRoundedRect(dDesk.x + 8, dDesk.y + 6, dDesk.w - 16, 8, 3, "#dff1fb");
  // Laptop & patient chart
  fillRoundedRect(dDesk.x + 16, dDesk.y + 17, 28, 12, 3, "#2b4c65");
  fillRoundedRect(dDesk.x + 84, dDesk.y + 17, 20, 14, 2, "#dff2fc", "#4ea8de", 1.2);
  // Medical bookshelf along bottom wall
  fillRoundedRect(800, 488, 94, 20, 4, COLORS.woodSoft, COLORS.woodTrim, 1.8);
  ctx.fillStyle = COLORS.blueAccent;
  ctx.fillRect(810, 492, 16, 12);
  ctx.fillStyle = COLORS.greenSoft;
  ctx.fillRect(830, 492, 16, 12);
  ctx.fillStyle = COLORS.white;
  ctx.fillRect(850, 492, 16, 12);
}

/**
 * Draw friendly potted plants in corridor corners.
 */
function drawPlant(cx, cy) {
  ctx.fillStyle = COLORS.shadow;
  ctx.beginPath();
  ctx.arc(cx + 2, cy + 2, 12, 0, Math.PI * 2);
  ctx.fill();

  // Ceramic pot
  ctx.fillStyle = "#e9c496";
  ctx.beginPath();
  ctx.arc(cx, cy, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.woodTrim;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Leaves
  const leafAngles = [0, 1.2, 2.4, 3.6, 4.8];
  leafAngles.forEach((angle, idx) => {
    ctx.fillStyle = idx % 2 === 0 ? "#52b788" : "#74c69d";
    ctx.beginPath();
    ctx.ellipse(
      cx + Math.cos(angle) * 6,
      cy + Math.sin(angle) * 6,
      6.5,
      4,
      angle,
      0,
      Math.PI * 2
    );
    ctx.fill();
  });
}

function drawDecorations() {
  drawPlant(42, 286);
  drawPlant(916, 286);
  drawPlant(334, 486);
}

/**
 * Render the complete Part 2 hospital screen.
 */
function drawHospitalScreen() {
  if (!ctx) {
    return;
  }

  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  drawHeader();
  drawFloorTiles();
  drawWallsWindowsAndDoors();
  drawTopWingRooms();
  drawWaitingArea();
  drawStations();
  drawDecorations();
}

// Re-render cleanly when the window resizes or the page finishes loading
window.addEventListener("resize", resizeCanvas);
if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", resizeCanvas);
} else {
  resizeCanvas();
}
