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

  // Total patients counter badge
  drawPatientCountBadge();

  // Friendly wing indicator badge
  fillRoundedRect(776, 12, 166, 28, 14, "#e8f6fb", "#b8dce8", 1.5);
  ctx.textAlign = "center";
  ctx.fillStyle = COLORS.blueDark;
  ctx.font = "600 13px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillText("Main Clinic Floor", 859, 26);
}

/**
 * Display the total number of patients currently in the hospital.
 */
function drawPatientCountBadge() {
  const count = getCurrentPatientCount();
  const isFull = count >= MAX_WAITING_CAPACITY;
  const bgColor = isFull ? "#fdecee" : "#ebf8f3";
  const borderColor = isFull ? COLORS.emergencyRed : COLORS.tealAccent;
  const textColor = isFull ? COLORS.emergencyRed : COLORS.greenDark;

  fillRoundedRect(584, 12, 178, 28, 14, bgColor, borderColor, 1.5);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = textColor;
  ctx.font = "bold 13px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillText(`Patients: ${count} / ${MAX_WAITING_CAPACITY}`, 673, 26);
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

// ============================================================================
// PART 3, 5 & 6: PATIENT SPRITES, ARRIVAL SYSTEM & URGENCY SYSTEM
// ============================================================================

const PATIENT_WALK_SPEED = 105; // Pixels per second inside the lobby
const MAX_WAITING_CAPACITY = 8;
const PATIENT_ARRIVAL_INTERVAL = 2.8; // Seconds between automatic arrivals
const TREATMENT_DURATION_SECONDS = 10; // Treatment duration in seconds

// Three urgency levels with green, yellow, and red visual indicators
const URGENCY_LEVELS = ["LOW", "MEDIUM", "HIGH"];
const URGENCY_CONFIG = {
  LOW: {
    level: "LOW",
    label: "LOW",
    dotColor: "#2f9e44",
    bgColor: "#ebfbee",
    borderColor: "#2f9e44",
    textColor: "#1b5e20"
  },
  MEDIUM: {
    level: "MEDIUM",
    label: "MEDIUM",
    dotColor: "#f59f00",
    bgColor: "#fff3bf",
    borderColor: "#e67700",
    textColor: "#7c4a03"
  },
  HIGH: {
    level: "HIGH",
    label: "HIGH",
    dotColor: "#e63946",
    bgColor: "#e63946",
    borderColor: "#9b1c26",
    textColor: "#ffffff"
  }
};

// Urgency data keyed by each patient's unique ID
const patientUrgencyById = new Map();
let selectedPatientId = null;
let selectedPatient = null;
let lastRenderedPanelSignature = "";

// Organized non-overlapping waiting spots (chairs 0-5 plus 2 standing spots)
const WAITING_SPOTS = [
  {
    id: "spot-0",
    waypoints: [
      { x: 184, y: 496 },
      { x: 58, y: 490 },
      { x: 58, y: 406 },
      { x: 97, y: 406 }
    ]
  },
  {
    id: "spot-1",
    waypoints: [
      { x: 184, y: 496 },
      { x: 238, y: 490 },
      { x: 238, y: 406 },
      { x: 205, y: 406 }
    ]
  },
  {
    id: "spot-2",
    waypoints: [
      { x: 184, y: 496 },
      { x: 58, y: 490 },
      { x: 58, y: 460 },
      { x: 97, y: 460 }
    ]
  },
  {
    id: "spot-3",
    waypoints: [
      { x: 184, y: 496 },
      { x: 238, y: 490 },
      { x: 238, y: 460 },
      { x: 205, y: 460 }
    ]
  },
  {
    id: "spot-4",
    waypoints: [
      { x: 184, y: 496 },
      { x: 151, y: 490 },
      { x: 151, y: 406 }
    ]
  },
  {
    id: "spot-5",
    waypoints: [
      { x: 184, y: 496 },
      { x: 151, y: 490 },
      { x: 151, y: 460 }
    ]
  },
  {
    id: "spot-6",
    waypoints: [
      { x: 184, y: 496 },
      { x: 238, y: 490 },
      { x: 238, y: 396 },
      { x: 326, y: 396 },
      { x: 326, y: 406 }
    ]
  },
  {
    id: "spot-7",
    waypoints: [
      { x: 184, y: 496 },
      { x: 276, y: 486 }
    ]
  }
];

// Four initial cartoon patients preserved from Part 3 (with initial urgency levels)
const PATIENT_DEFINITIONS = [
  {
    id: "patient-1",
    name: "Maya",
    skinTone: "#f5cfa0",
    shirtColor: "#ff758f",
    pantsColor: "#3d5a80",
    hairStyle: "puffs",
    hairColor: "#4a2c2a",
    accessory: "headband",
    urgency: "HIGH",
    entryDelay: 0.2,
    spotIndex: 0
  },
  {
    id: "patient-2",
    name: "Leo",
    skinTone: "#d49a6a",
    shirtColor: "#4ea8de",
    pantsColor: "#2b4c65",
    hairStyle: "spiky",
    hairColor: "#22223b",
    accessory: "glasses",
    urgency: "LOW",
    entryDelay: 1.0,
    spotIndex: 1
  },
  {
    id: "patient-3",
    name: "Aria",
    skinTone: "#8d5524",
    shirtColor: "#f4b942",
    pantsColor: "#2a9d8f",
    hairStyle: "curly",
    hairColor: "#1f1a1c",
    accessory: "bandage",
    urgency: "MEDIUM",
    entryDelay: 1.8,
    spotIndex: 2
  },
  {
    id: "patient-4",
    name: "Noah",
    skinTone: "#fbdcc4",
    shirtColor: "#52b788",
    pantsColor: "#457b9d",
    hairStyle: "parted",
    hairColor: "#b5532c",
    accessory: "cap",
    urgency: "LOW",
    entryDelay: 2.6,
    spotIndex: 3
  }
];

// Distinct appearance templates for automatically generated patients
const NEW_PATIENT_PROFILES = [
  {
    name: "Liam",
    skinTone: "#f1c27d",
    shirtColor: "#9b5de5",
    pantsColor: "#2b4c65",
    hairStyle: "parted",
    hairColor: "#3b2f2f",
    accessory: "glasses"
  },
  {
    name: "Zoe",
    skinTone: "#c68642",
    shirtColor: "#f9844a",
    pantsColor: "#355070",
    hairStyle: "puffs",
    hairColor: "#1f1a1c",
    accessory: "headband"
  },
  {
    name: "Owen",
    skinTone: "#fbdcc4",
    shirtColor: "#00bbf9",
    pantsColor: "#4a5759",
    hairStyle: "spiky",
    hairColor: "#8d5524",
    accessory: "cap"
  },
  {
    name: "Ruby",
    skinTone: "#8d5524",
    shirtColor: "#f15bb5",
    pantsColor: "#2a9d8f",
    hairStyle: "curly",
    hairColor: "#1b1b2f",
    accessory: "bandage"
  },
  {
    name: "Milo",
    skinTone: "#e0ac69",
    shirtColor: "#43aa8b",
    pantsColor: "#2b4c65",
    hairStyle: "spiky",
    hairColor: "#22223b",
    accessory: "none"
  },
  {
    name: "Nora",
    skinTone: "#f5cfa0",
    shirtColor: "#ff9f1c",
    pantsColor: "#3d5a80",
    hairStyle: "curly",
    hairColor: "#7f4f24",
    accessory: "headband"
  }
];

function assignUrgencyLevel() {
  const randomIndex = Math.floor(Math.random() * URGENCY_LEVELS.length);
  return URGENCY_LEVELS[randomIndex];
}

function getPatientUrgency(patientId) {
  return patientUrgencyById.get(patientId) || "LOW";
}

const INITIAL_GAME_TIME = 120;
const LOW_TIME_WARNING_SECONDS = 30;
const TARGET_TREATED_PATIENTS = 5;
const INITIAL_MEDICAL_RESOURCES = 10;
const LOW_RESOURCE_WARNING_THRESHOLD = 3;
const scoredPatientIds = new Set();
let score = 0;
let treatedCount = 0;
let medicalResources = INITIAL_MEDICAL_RESOURCES;
let timeRemaining = INITIAL_GAME_TIME;
let lowTimeWarningShown = false;
let gameState = "INTRO"; // "INTRO" | "PLAYING" | "WON" | "LOST"

// ============================================================================
// PART 17: WEB AUDIO SOUND EFFECTS & HOSPITAL AMBIENCE
// ============================================================================

const audioState = {
  enabled: true,
  unlocked: false,
  volume: 0.5,
  ctx: null,
  ambienceGain: null,
  ambienceOsc: null,
  lastSfxAt: {}
};

function ensureAudioContext() {
  if (!audioState.enabled || typeof window === "undefined") {
    return null;
  }
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    return null;
  }
  if (!audioState.ctx) {
    audioState.ctx = new AudioCtx();
  }
  if (audioState.ctx.state === "suspended" && typeof audioState.ctx.resume === "function") {
    audioState.ctx.resume().catch(() => {});
  }
  audioState.unlocked = true;
  return audioState.ctx;
}

function unlockAudioAndAmbience() {
  const actx = ensureAudioContext();
  if (!actx || !audioState.enabled) {
    return;
  }
  if (!audioState.ambienceOsc) {
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = "sine";
    osc.frequency.value = 110;
    gain.gain.value = 0.015 * audioState.volume;
    osc.connect(gain);
    gain.connect(actx.destination);
    osc.start();
    audioState.ambienceOsc = osc;
    audioState.ambienceGain = gain;
  }
}

function updateAmbienceVolume() {
  if (audioState.ambienceGain) {
    audioState.ambienceGain.gain.value = audioState.enabled ? 0.015 * audioState.volume : 0;
  }
}

function playTone(freq, duration, type = "sine", gainScale = 0.12, delay = 0) {
  if (!audioState.enabled || !audioState.unlocked) {
    return;
  }
  const actx = audioState.ctx;
  if (!actx) {
    return;
  }

  const now = actx.currentTime + delay;
  const osc = actx.createOscillator();
  const gain = actx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(Math.max(0.0001, gainScale * audioState.volume), now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(actx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

function playSoundEffect(name) {
  if (!audioState.enabled || !audioState.unlocked) {
    return;
  }
  const nowMs = Date.now();
  if (audioState.lastSfxAt[name] && nowMs - audioState.lastSfxAt[name] < 120) {
    return;
  }
  audioState.lastSfxAt[name] = nowMs;

  if (name === "click") {
    playTone(620, 0.06, "triangle", 0.08);
  } else if (name === "arrival") {
    playTone(523.25, 0.1, "sine", 0.09, 0);
    playTone(659.25, 0.12, "sine", 0.09, 0.08);
  } else if (name === "start_treatment") {
    playTone(440, 0.09, "triangle", 0.1, 0);
    playTone(554.37, 0.12, "triangle", 0.1, 0.07);
  } else if (name === "treatment_complete") {
    playTone(523.25, 0.1, "sine", 0.12, 0);
    playTone(659.25, 0.1, "sine", 0.12, 0.08);
    playTone(783.99, 0.16, "sine", 0.12, 0.16);
  } else if (name === "win") {
    playTone(523.25, 0.12, "triangle", 0.14, 0);
    playTone(659.25, 0.12, "triangle", 0.14, 0.1);
    playTone(783.99, 0.14, "triangle", 0.14, 0.2);
    playTone(1046.5, 0.24, "triangle", 0.15, 0.32);
  } else if (name === "lose") {
    playTone(392, 0.16, "sawtooth", 0.08, 0);
    playTone(329.63, 0.18, "sawtooth", 0.08, 0.16);
    playTone(261.63, 0.26, "sawtooth", 0.08, 0.34);
  } else if (name === "warning") {
    playTone(880, 0.08, "square", 0.06, 0);
    playTone(880, 0.08, "square", 0.06, 0.12);
  }
}

function toggleSound() {
  audioState.enabled = !audioState.enabled;
  if (audioState.enabled) {
    unlockAudioAndAmbience();
    playSoundEffect("click");
  }
  updateAmbienceVolume();
  renderSoundControls();
}

function setSoundVolume(value) {
  const num = Number(value);
  audioState.volume = Math.max(0, Math.min(1, Number.isFinite(num) ? num / 100 : 0.5));
  updateAmbienceVolume();
}

function renderSoundControls() {
  if (typeof document === "undefined" || typeof document.getElementById !== "function") {
    return;
  }
  const btn = document.getElementById("soundToggleBtn");
  if (btn) {
    btn.textContent = `Sound: ${audioState.enabled ? "ON" : "OFF"}`;
    btn.className = `env-switch-btn ${audioState.enabled ? "is-on" : "is-off"}`;
    if (typeof btn.setAttribute === "function") {
      btn.setAttribute("aria-pressed", String(audioState.enabled));
    }
  }
}

const envSwitches = {
  lightingOn: true,
  emergencyMode: false,
  powerNormal: true
};

function toggleLightingSwitch() {
  envSwitches.lightingOn = !envSwitches.lightingOn;
  if (medicalResources <= LOW_RESOURCE_WARNING_THRESHOLD) {
    playSoundEffect("warning");
  } else {
    playSoundEffect("treatment_complete");
  }
  showAssignmentFeedback(
    envSwitches.lightingOn
      ? "Hospital lighting switched ON (Normal lighting)."
      : "Hospital lighting switched OFF (Dim mode active).",
    envSwitches.lightingOn ? "info" : "error"
  );
  renderEnvSwitches();
  drawHospitalScreen();
}

function toggleEmergencySwitch() {
  envSwitches.emergencyMode = !envSwitches.emergencyMode;
  if (medicalResources <= LOW_RESOURCE_WARNING_THRESHOLD) {
    playSoundEffect("warning");
  } else {
    playSoundEffect("treatment_complete");
  }
  showAssignmentFeedback(
    envSwitches.emergencyMode
      ? "EMERGENCY MODE ON: Prioritize HIGH urgency patients!"
      : "Emergency mode OFF: Returned to normal operations.",
    envSwitches.emergencyMode ? "error" : "info"
  );
  renderEnvSwitches();
  drawHospitalScreen();
}

function togglePowerSwitch() {
  envSwitches.powerNormal = !envSwitches.powerNormal;
  if (medicalResources <= LOW_RESOURCE_WARNING_THRESHOLD) {
    playSoundEffect("warning");
  } else {
    playSoundEffect("treatment_complete");
  }
  showAssignmentFeedback(
    envSwitches.powerNormal
      ? "Hospital power restored to NORMAL."
      : "Warning: Hospital power is LOW!",
    envSwitches.powerNormal ? "success" : "error"
  );
  renderEnvSwitches();
  drawHospitalScreen();
}

function resetEnvSwitches() {
  envSwitches.lightingOn = true;
  envSwitches.emergencyMode = false;
  envSwitches.powerNormal = true;
  renderEnvSwitches();
}

function renderEnvSwitches() {
  if (typeof document === "undefined" || typeof document.getElementById !== "function") {
    return;
  }

  const lightBtn = document.getElementById("switchLightingBtn");
  const emergBtn = document.getElementById("switchEmergencyBtn");
  const powerBtn = document.getElementById("switchPowerBtn");

  if (lightBtn) {
    lightBtn.textContent = `Lighting: ${envSwitches.lightingOn ? "ON" : "OFF"}`;
    lightBtn.className = `env-switch-btn ${envSwitches.lightingOn ? "is-on" : "is-off"}`;
    if (typeof lightBtn.setAttribute === "function") {
      lightBtn.setAttribute("aria-pressed", String(envSwitches.lightingOn));
    }
  }

  if (emergBtn) {
    emergBtn.textContent = `Emergency: ${envSwitches.emergencyMode ? "ON" : "OFF"}`;
    emergBtn.className = `env-switch-btn ${envSwitches.emergencyMode ? "is-alert" : "is-off"}`;
    if (typeof emergBtn.setAttribute === "function") {
      emergBtn.setAttribute("aria-pressed", String(envSwitches.emergencyMode));
    }
  }

  if (powerBtn) {
    powerBtn.textContent = `Power: ${envSwitches.powerNormal ? "NORMAL" : "LOW"}`;
    powerBtn.className = `env-switch-btn ${envSwitches.powerNormal ? "is-on" : "is-alert"}`;
    if (typeof powerBtn.setAttribute === "function") {
      powerBtn.setAttribute("aria-pressed", String(envSwitches.powerNormal));
    }
  }
}

function drawEnvironmentalEffects() {
  // Dim hospital environment when Lighting is OFF
  if (!envSwitches.lightingOn) {
    ctx.save();
    ctx.fillStyle = "rgba(12, 24, 38, 0.38)";
    ctx.fillRect(0, 52, GAME_WIDTH, GAME_HEIGHT - 52);
    ctx.restore();
  }

  // Emergency mode alert banner in corridor
  if (envSwitches.emergencyMode) {
    const pulse = 0.85 + Math.sin(animationElapsed * 6) * 0.15;
    ctx.save();
    ctx.globalAlpha = pulse;
    fillRoundedRect(216, 272, 360, 26, 13, "#e63946", "#ffffff", 1.8);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 11.5px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillText("EMERGENCY MODE: PRIORITIZE HIGH URGENCY!", 396, 285.5);
    ctx.restore();
  }
}

const LEVEL_CONFIGS = {
  1: {
    targetTreated: 5,
    title: "LEVEL 1: MINI HOSPITAL",
    subtitle: "Goal: Treat 5 Patients in 120 Seconds",
    buttonText: "START LEVEL 1",
    winTitle: "LEVEL COMPLETED!"
  },
  2: {
    targetTreated: 8,
    title: "LEVEL 2 – EMERGENCY HOSPITAL",
    subtitle: "Goal: Treat 8 Patients (10 Resources & Limited Staff)",
    buttonText: "START LEVEL 2",
    winTitle: "LEVEL 2 COMPLETED!"
  }
};
let currentLevel = 1;

const treatmentRooms = [
  { id: "emergency", name: "Emergency Room", type: "EMERGENCY", bedX: 172, bedY: 174, badgeX: 172, badgeY: 244, status: "AVAILABLE", patientId: null },
  { id: "treatment1", name: "Treatment Room 1", type: "NORMAL", bedX: 477, bedY: 174, badgeX: 477, badgeY: 244, status: "AVAILABLE", patientId: null },
  { id: "treatment2", name: "Treatment Room 2", type: "NORMAL", bedX: 785, bedY: 174, badgeX: 785, badgeY: 244, status: "AVAILABLE", patientId: null }
];

function findAvailableRoomForPatient(urgency) {
  if (urgency === "HIGH" || envSwitches.emergencyMode) {
    const emergRoom = treatmentRooms.find((r) => r.type === "EMERGENCY" && r.status === "AVAILABLE");
    if (emergRoom) return emergRoom;
  }
  return treatmentRooms.find((r) => r.type === "NORMAL" && r.status === "AVAILABLE") || null;
}

function releaseRoomForPatient(patientId) {
  treatmentRooms.forEach((room) => {
    if (room.patientId === patientId) {
      room.status = "AVAILABLE";
      room.patientId = null;
    }
  });
}

function resetTreatmentRooms() {
  treatmentRooms.forEach((room) => {
    room.status = "AVAILABLE";
    room.patientId = null;
  });
}

function buildPathToRoom(patient, room) {
  const path = [];
  if (patient.y > 340) {
    path.push({ x: 184, y: 340 });
  }
  path.push({ x: 184, y: 304 });
  path.push({ x: room.badgeX, y: 304 });
  path.push({ x: room.bedX, y: room.bedY });
  return path;
}

function buildExitPathFromRoom(room) {
  if (!room) {
    return [{ x: 184, y: 496 }];
  }
  return [
    { x: room.badgeX, y: 304 },
    { x: 184, y: 304 },
    { x: 184, y: 496 }
  ];
}

function drawRoomStatusBadges() {
  treatmentRooms.forEach((room) => {
    drawStaffStatusBadge(room.badgeX, room.badgeY, room.status);
  });
}

function getTargetTreatedPatients() {
  return LEVEL_CONFIGS[currentLevel].targetTreated;
}

function isGameOver() {
  return gameState !== "PLAYING";
}

function triggerWinState() {
  if (gameState !== "PLAYING") {
    return;
  }
  gameState = "WON";
  playSoundEffect("win");
  if (medicalResources <= LOW_RESOURCE_WARNING_THRESHOLD) {
    playSoundEffect("warning");
  } else {
    playSoundEffect("treatment_complete");
  }
  showAssignmentFeedback(
    `LEVEL COMPLETED! Final Score: ${score} | Treated: ${treatedCount}/${TARGET_TREATED_PATIENTS}`,
    "success"
  );
  renderGameHud();
  if (treatedCount >= getTargetTreatedPatients()) {
    triggerWinState();
    return;
  }

  if (currentLevel === 2 && medicalResources <= 0) {
    triggerLoseState("No medical resources remaining");
    return;
  }

  renderGameHud();
  if (treatedCount >= getTargetTreatedPatients()) {
    triggerWinState();
    return;
  }

  if (currentLevel === 2 && medicalResources <= 0) {
    triggerLoseState("No medical resources remaining");
    return;
  }

  renderPatientInfoPanel(true);
  drawHospitalScreen();
}

function triggerLoseState() {
  if (gameState !== "PLAYING") {
    return;
  }
  timeRemaining = 0;
  gameState = "LOST";
  playSoundEffect("lose");
  if (medicalResources <= LOW_RESOURCE_WARNING_THRESHOLD) {
    playSoundEffect("warning");
  } else {
    playSoundEffect("treatment_complete");
  }
  showAssignmentFeedback(
    `GAME OVER! Final Score: ${score} | Treated: ${treatedCount}/${TARGET_TREATED_PATIENTS}`,
    "error"
  );
  renderGameHud();
  if (treatedCount >= getTargetTreatedPatients()) {
    triggerWinState();
    return;
  }

  if (currentLevel === 2 && medicalResources <= 0) {
    triggerLoseState("No medical resources remaining");
    return;
  }

  renderGameHud();
  if (treatedCount >= getTargetTreatedPatients()) {
    triggerWinState();
    return;
  }

  if (currentLevel === 2 && medicalResources <= 0) {
    triggerLoseState("No medical resources remaining");
    return;
  }

  renderPatientInfoPanel(true);
  drawHospitalScreen();
}

/**
 * Update a patient's urgency level by unique ID and refresh displays immediately.
 */
function setPatientUrgency(patientId, urgencyLevel) {
  if (isGameOver() || !URGENCY_CONFIG[urgencyLevel]) {
    return false;
  }

  patientUrgencyById.set(patientId, urgencyLevel);
  const targetPatient = patients.find((patient) => patient.id === patientId);
  if (targetPatient) {
    targetPatient.urgency = urgencyLevel;
  }

  renderPatientInfoPanel(true);
  drawHospitalScreen();
  return true;
}

function cyclePatientUrgency(patientId) {
  const current = getPatientUrgency(patientId);
  const currentIndex = URGENCY_LEVELS.indexOf(current);
  const nextUrgency = URGENCY_LEVELS[(currentIndex + 1) % URGENCY_LEVELS.length];
  setPatientUrgency(patientId, nextUrgency);
}

function createPatientFromConfig(config, index) {
  const spot = WAITING_SPOTS[config.spotIndex];
  const waypoints = spot.waypoints.map((pt) => ({ ...pt }));
  const urgency = URGENCY_CONFIG[config.urgency] ? config.urgency : assignUrgencyLevel();

  patientUrgencyById.set(config.id, urgency);

  return {
    ...config,
    urgency,
    assignedDoctorId: null,
    assignedNurseId: null,
    treatmentElapsed: 0,
    treatmentProgress: 0,
    waypoints,
    x: waypoints[0].x,
    y: waypoints[0].y,
    waypointIndex: 1,
    state: "entering",
    visible: false,
    arrivalTriggered: false,
    spawnProgress: 0,
    walkPhase: 0,
    idlePhase: index * 1.3
  };
}

function createPatients() {
  return PATIENT_DEFINITIONS.map((def, index) => createPatientFromConfig(def, index));
}

const patients = createPatients();
const arrivalEffects = [];
let nextPatientIdNumber = PATIENT_DEFINITIONS.length + 1;
let nextProfileIndex = 0;
let arrivalSpawnTimer = 0;
let animationElapsed = 0;
let lastFrameTime = null;

function getCurrentPatientCount() {
  return patients.filter((patient) => patient.visible).length;
}

function isWaitingAreaFull() {
  return patients.length >= MAX_WAITING_CAPACITY && getCurrentPatientCount() >= MAX_WAITING_CAPACITY;
}

/**
 * Trigger a soft welcome pulse at the hospital entrance when a patient arrives.
 */
function triggerArrivalEffect(patient) {
  arrivalEffects.push({
    x: patient.waypoints[0].x,
    y: patient.waypoints[0].y + 4,
    age: 0,
    duration: 0.9,
    color: patient.shirtColor
  });
}

/**
 * Find the first unoccupied waiting-area spot index (0..7), or -1 if full.
 */
function findAvailableWaitingSpotIndex() {
  const occupiedSpots = new Set(patients.map((patient) => patient.spotIndex));
  for (let i = 0; i < WAITING_SPOTS.length; i += 1) {
    if (!occupiedSpots.has(i)) {
      return i;
    }
  }
  return -1;
}

/**
 * Build a unique patient object with its own name, ID, and waiting spot.
 */
function generateNewPatient(spotIndex) {
  const usedNames = new Set(patients.map((patient) => patient.name));
  let profile = NEW_PATIENT_PROFILES[nextProfileIndex % NEW_PATIENT_PROFILES.length];
  nextProfileIndex += 1;

  let uniqueName = profile.name;
  if (usedNames.has(uniqueName)) {
    uniqueName = `${profile.name} ${nextPatientIdNumber}`;
  }

  const idNumber = nextPatientIdNumber;
  nextPatientIdNumber += 1;

  return createPatientFromConfig(
    {
      id: `patient-${idNumber}`,
      name: uniqueName,
      skinTone: profile.skinTone,
      shirtColor: profile.shirtColor,
      pantsColor: profile.pantsColor,
      hairStyle: profile.hairStyle,
      hairColor: profile.hairColor,
      accessory: profile.accessory,
      urgency: assignUrgencyLevel(),
      entryDelay: 0,
      spotIndex
    },
    patients.length
  );
}

/**
 * Automatically spawn new patients at regular intervals until waiting capacity is reached.
 */
function updateArrivalSystem(deltaTime) {
  // Update entrance welcome ripples
  for (let i = arrivalEffects.length - 1; i >= 0; i -= 1) {
    arrivalEffects[i].age += deltaTime;
    if (arrivalEffects[i].age >= arrivalEffects[i].duration) {
      arrivalEffects.splice(i, 1);
    }
  }

  // Wait until the initial Part 3 staggered arrivals have begun before spawning new arrivals
  if (animationElapsed < 3.0) {
    return;
  }

  if (patients.length >= MAX_WAITING_CAPACITY) {
    return;
  }

  arrivalSpawnTimer += deltaTime;
  if (arrivalSpawnTimer >= PATIENT_ARRIVAL_INTERVAL) {
    arrivalSpawnTimer = 0;
    const freeSpot = findAvailableWaitingSpotIndex();
    if (freeSpot !== -1) {
      const newPatient = generateNewPatient(freeSpot);
      newPatient.visible = true;
      newPatient.arrivalTriggered = true;
      triggerArrivalEffect(newPatient);
  playSoundEffect("arrival");
      patients.push(newPatient);
    }
  }
}

/**
 * Clamp a patient coordinate safely within the hospital interior bounds.
 */
function clampToHospitalBounds(patient) {
  const floor = HOSPITAL_LAYOUT.floor;
  patient.x = Math.max(floor.x + 16, Math.min(floor.x + floor.w - 16, patient.x));
  patient.y = Math.max(floor.y + 34, Math.min(floor.y + floor.h - 14, patient.y));
}

/**
 * Update entry animations and seated idle breathing for all patients.
 */
function updatePatients(deltaTime) {
  animationElapsed += deltaTime;

  patients.forEach((patient) => {
    if (animationElapsed < patient.entryDelay) {
      return;
    }

    if (!patient.visible) {
      patient.visible = true;
    }

    if (!patient.arrivalTriggered) {
      patient.arrivalTriggered = true;
      triggerArrivalEffect(patient);
    }

    if (patient.spawnProgress < 1) {
      patient.spawnProgress = Math.min(1, patient.spawnProgress + deltaTime * 2.4);
    }

    if (patient.state === "waiting" || patient.state === "in_treatment" || patient.state === "treated") {
      patient.idlePhase += deltaTime * 3.2;
      return;
    }

    const target = patient.waypoints[patient.waypointIndex];
    if (!target) {
      patient.state = "waiting";
      patient.walkPhase = 0;
      return;
    }

    const dx = target.x - patient.x;
    const dy = target.y - patient.y;
    const distance = Math.hypot(dx, dy);
    const step = PATIENT_WALK_SPEED * deltaTime;

    if (distance <= step) {
      patient.x = target.x;
      patient.y = target.y;
      patient.waypointIndex += 1;

      if (patient.waypointIndex >= patient.waypoints.length) {
        if (patient.state === "moving_to_room") {
          patient.state = "in_treatment";
          patient.walkPhase = 0;
        } else if (patient.state === "leaving") {
          patient.state = "exited";
          patient.visible = false;
        } else {
          patient.state = "waiting";
          patient.walkPhase = 0;
        }
      }
    } else {
      patient.x += (dx / distance) * step;
      patient.y += (dy / distance) * step;
      patient.walkPhase += deltaTime * 12;
    }

    clampToHospitalBounds(patient);
  });

  // Remove exited patients cleanly
  for (let i = patients.length - 1; i >= 0; i -= 1) {
    if (patients[i].state === "exited") {
      patients.splice(i, 1);
    }
  }
}

/**
 * Draw a clean name tag pill above a character.
 */
function drawPatientLabel(x, y, name, accentColor, pillH = 13, fontSize = 9.5) {
  ctx.font = `bold ${fontSize}px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif`;
  const textWidth = ctx.measureText(name).width;
  const pillW = Math.max(34, textWidth + 10);

  fillRoundedRect(
    x - pillW / 2,
    y - pillH / 2,
    pillW,
    pillH,
    6,
    "rgba(255, 255, 255, 0.94)",
    accentColor,
    1.3
  );

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = COLORS.titleDark;
  ctx.fillText(name, x, y + 0.5);
}

/**
 * Draw a color-coded urgency label (LOW green, MEDIUM yellow, HIGH red) near a patient.
 */
function drawPatientUrgencyBadge(x, y, urgencyLevel) {
  const cfg = URGENCY_CONFIG[urgencyLevel] || URGENCY_CONFIG.LOW;
  ctx.font = "bold 7.5px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  const textWidth = ctx.measureText(cfg.label).width;
  const pillW = Math.max(30, textWidth + 16);
  const pillH = 10;

  fillRoundedRect(
    x - pillW / 2,
    y - pillH / 2,
    pillW,
    pillH,
    5,
    cfg.bgColor,
    cfg.borderColor,
    1.1
  );

  // Colored urgency dot inside the pill
  const dotX = x - pillW / 2 + 6;
  ctx.fillStyle = cfg.level === "HIGH" ? "#ffffff" : cfg.dotColor;
  ctx.beginPath();
  ctx.arc(dotX, y, 2.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = cfg.textColor;
  ctx.fillText(cfg.label, x + 3.5, y + 0.4);
}

/**
 * Draw extra visual alert effects so HIGH urgency patients stand out immediately.
 */
function drawHighUrgencyAlert(patient, px, headX, headY) {
  const pulse = 0.5 + 0.5 * Math.sin(animationElapsed * 6 + patient.idlePhase);

  // Pulsing red alert ring beneath/around the high-urgency patient
  ctx.save();
  ctx.strokeStyle = URGENCY_CONFIG.HIGH.dotColor;
  ctx.globalAlpha = 0.35 + pulse * 0.45;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(px, patient.y + 8, 12 + pulse * 3.5, 5 + pulse * 1.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Pulsing red "!" badge near top-right of the patient's head
  const badgeScale = 0.92 + pulse * 0.16;
  const bx = headX + 10.5;
  const by = headY - 8.5;
  ctx.save();
  ctx.translate(bx, by);
  ctx.scale(badgeScale, badgeScale);
  ctx.fillStyle = URGENCY_CONFIG.HIGH.dotColor;
  ctx.beginPath();
  ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.white;
  ctx.lineWidth = 1.1;
  ctx.stroke();

  ctx.fillStyle = COLORS.white;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 7.5px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillText("!", 0, 0.5);
  ctx.restore();
}

/**
 * Draw distinct cartoon hairstyles for each patient.
 */
function drawPatientHair(headX, headY, hairStyle, hairColor) {
  ctx.fillStyle = hairColor;

  if (hairStyle === "puffs") {
    // Side hair puffs and bangs
    ctx.beginPath();
    ctx.arc(headX - 8, headY - 5, 4.2, 0, Math.PI * 2);
    ctx.arc(headX + 8, headY - 5, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(headX, headY - 2, 8.6, Math.PI, Math.PI * 2);
    ctx.fill();
  } else if (hairStyle === "spiky") {
    // Spiky hair crown
    ctx.beginPath();
    ctx.moveTo(headX - 8.5, headY - 2);
    ctx.lineTo(headX - 7, headY - 11);
    ctx.lineTo(headX - 3, headY - 7.5);
    ctx.lineTo(headX, headY - 12.5);
    ctx.lineTo(headX + 3.5, headY - 7.5);
    ctx.lineTo(headX + 7.5, headY - 11);
    ctx.lineTo(headX + 8.5, headY - 2);
    ctx.closePath();
    ctx.fill();
  } else if (hairStyle === "curly") {
    // Fluffy curls around the top and sides
    const curls = [
      [-7.5, -3],
      [-5.5, -7.5],
      [0, -9],
      [5.5, -7.5],
      [7.5, -3]
    ];
    curls.forEach(([ox, oy]) => {
      ctx.beginPath();
      ctx.arc(headX + ox, headY + oy, 4.2, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    // Neat side-parted hair
    ctx.beginPath();
    ctx.arc(headX, headY - 2, 8.6, Math.PI * 1.02, Math.PI * 1.98);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(headX - 2, headY - 6.5, 5.5, 3, -0.25, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draw patient accessories (glasses, headband, bandage, or cap).
 */
function drawPatientAccessory(headX, headY, accessory) {
  if (accessory === "headband") {
    ctx.strokeStyle = COLORS.tealAccent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(headX, headY - 1.5, 8.2, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (accessory === "glasses") {
    ctx.strokeStyle = "#2b3a4a";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(headX - 3.2, headY + 0.2, 2.7, 0, Math.PI * 2);
    ctx.moveTo(headX - 0.5, headY + 0.2);
    ctx.lineTo(headX + 0.5, headY + 0.2);
    ctx.arc(headX + 3.2, headY + 0.2, 2.7, 0, Math.PI * 2);
    ctx.stroke();
  } else if (accessory === "bandage") {
    fillRoundedRect(headX + 2.2, headY + 1.5, 4.6, 2.6, 1, "#ffffff", "#d0dce2", 0.8);
  } else if (accessory === "cap") {
    ctx.fillStyle = "#3a86ff";
    ctx.beginPath();
    ctx.arc(headX, headY - 3, 8.8, Math.PI, Math.PI * 2);
    ctx.fill();
    // Cap brim
    fillRoundedRect(headX - 6, headY - 5, 13.5, 3, 1.5, "#1d4ed8");
  }
}

/**
 * Draw a single 2D cartoon patient sprite at its current position.
 */
function drawPatient(patient) {
  const isWalking = patient.state === "entering" || patient.state === "moving_to_room" || patient.state === "leaving";
  const walkBob = isWalking ? Math.abs(Math.sin(patient.walkPhase)) * 2.5 : Math.sin(patient.idlePhase) * 0.6;
  const footStride = isWalking ? Math.sin(patient.walkPhase) * 2.2 : 0;
  const armSwing = isWalking ? Math.sin(patient.walkPhase) * 1.8 : 0;
  const popScale = 0.65 + 0.35 * patient.spawnProgress;

  ctx.save();
  ctx.globalAlpha = Math.min(1, patient.spawnProgress * 1.4);
  ctx.translate(patient.x, patient.y);
  ctx.scale(popScale, popScale);
  ctx.translate(-patient.x, -patient.y);

  const px = patient.x;
  const py = patient.y - walkBob;
  const headX = px;
  const headY = py - 9.5;
  const urgency = getPatientUrgency(patient.id);

  // Selected patient highlight ring beneath character
  if (selectedPatientId === patient.id) {
    drawSelectedPatientHighlight(px, patient.y);
  }

  // Ground / seat shadow
  ctx.fillStyle = "rgba(22, 38, 54, 0.16)";
  ctx.beginPath();
  ctx.ellipse(px, patient.y + 10.5, 8.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs & shoes
  fillRoundedRect(px - 6, py + 5 + footStride * 0.5, 5, 6, 2, patient.pantsColor);
  fillRoundedRect(px + 1, py + 5 - footStride * 0.5, 5, 6, 2, patient.pantsColor);
  fillRoundedRect(px - 6.5, py + 9 + footStride * 0.5, 5.5, 3, 1.5, "#2b3a4a");
  fillRoundedRect(px + 1, py + 9 - footStride * 0.5, 5.5, 3, 1.5, "#2b3a4a");

  // Arms
  fillRoundedRect(px - 10.5, py - 1 - armSwing, 3.5, 8, 1.8, patient.skinTone, "#2b3a4a", 1);
  fillRoundedRect(px + 7, py - 1 + armSwing, 3.5, 8, 1.8, patient.skinTone, "#2b3a4a", 1);

  // Shirt / torso
  fillRoundedRect(px - 7.5, py - 2, 15, 10.5, 4, patient.shirtColor, "#2b3a4a", 1.3);
  // White collar highlight
  ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
  ctx.beginPath();
  ctx.arc(px, py - 1.5, 3, 0, Math.PI);
  ctx.fill();

  // Head
  ctx.fillStyle = patient.skinTone;
  ctx.beginPath();
  ctx.arc(headX, headY, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#2b3a4a";
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Cheeks
  ctx.fillStyle = "rgba(255, 130, 140, 0.45)";
  ctx.beginPath();
  ctx.arc(headX - 4.6, headY + 2.2, 1.7, 0, Math.PI * 2);
  ctx.arc(headX + 4.6, headY + 2.2, 1.7, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = "#1d2d3a";
  ctx.beginPath();
  ctx.arc(headX - 3.1, headY + 0.2, 1.3, 0, Math.PI * 2);
  ctx.arc(headX + 3.1, headY + 0.2, 1.3, 0, Math.PI * 2);
  ctx.fill();

  // Friendly expression mouth
  ctx.strokeStyle = "#5c3a2e";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(headX, headY + 2.6, 2.2, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Hair and unique accessory
  drawPatientHair(headX, headY, patient.hairStyle, patient.hairColor);
  drawPatientAccessory(headX, headY, patient.accessory);

  // High-urgency pulsing indicator so critical patients stand out
  if (urgency === "HIGH") {
    drawHighUrgencyAlert(patient, px, headX, headY);
  }

  // Patient name label above character and urgency badge beneath
  const labelBorder = selectedPatientId === patient.id ? "#1d4ed8" : patient.shirtColor;
  drawPatientLabel(px, patient.y - 24.5, patient.name, labelBorder, 11, 8.5);
  drawPatientUrgencyBadge(px, patient.y + 14, urgency);

  if (patient.state === "in_treatment") {
    drawCanvasProgressBar(px, patient.y + 22.5, patient.treatmentProgress);
  }
  ctx.restore();
}

/**
 * Draw a compact treatment progress bar beneath an IN TREATMENT patient.
 */
function drawCanvasProgressBar(x, y, progress) {
  const barW = 36;
  const barH = 5;
  const clamped = Math.max(0, Math.min(1, progress));

  fillRoundedRect(x - barW / 2, y - barH / 2, barW, barH, 2.5, "#e2eff5", "#2b7a9b", 0.9);
  if (clamped > 0) {
    fillRoundedRect(
      x - barW / 2 + 0.5,
      y - barH / 2 + 0.5,
      Math.max(3, (barW - 1) * clamped),
      barH - 1,
      2,
      "#2a9d8f"
    );
  }
}

/**
 * Draw all visible patients sorted top-to-bottom for clean layering.
 */
function drawPatients() {
  const visiblePatients = patients
    .filter((patient) => patient.visible)
    .sort((a, b) => a.y - b.y);

  visiblePatients.forEach((patient) => {
    drawPatient(patient);
  });
}

// ============================================================================
// PART 4: DOCTOR AND NURSE SPRITES
// ============================================================================

// Two unique doctors near DOCTOR STATION and two unique nurses near NURSE STATION
const STAFF_DEFINITIONS = [
  {
    id: "doctor-1",
    role: "doctor",
    name: "Dr. Ethan",
    x: 847,
    y: 466,
    skinTone: "#f5cfa0",
    innerShirtColor: "#2b7a9b",
    pantsColor: "#2b4c65",
    hairStyle: "parted",
    hairColor: "#3d2b1f",
    accessory: "glasses",
    badgeColor: "#4ea8de",
    blinkInterval: 3.4,
    idleOffset: 0.2
  },
  {
    id: "doctor-2",
    role: "doctor",
    name: "Dr. Priya",
    x: 788,
    y: 308,
    skinTone: "#c68642",
    innerShirtColor: "#2a9d8f",
    pantsColor: "#28536b",
    hairStyle: "bun",
    hairColor: "#1b1b2f",
    accessory: "headMirror",
    badgeColor: "#2a9d8f",
    blinkInterval: 4.1,
    idleOffset: 1.7
  },
  {
    id: "nurse-1",
    role: "nurse",
    name: "Nurse Clara",
    x: 663,
    y: 466,
    skinTone: "#fbdcc4",
    uniformColor: "#52b788",
    pantsColor: "#40916c",
    hairStyle: "bob",
    hairColor: "#d4a34f",
    accessory: "nurseCap",
    badgeColor: "#52b788",
    blinkInterval: 3.7,
    idleOffset: 0.9
  },
  {
    id: "nurse-2",
    role: "nurse",
    name: "Nurse Sam",
    x: 604,
    y: 308,
    skinTone: "#8d5524",
    uniformColor: "#4ea8de",
    pantsColor: "#3a86b8",
    hairStyle: "curly",
    hairColor: "#1f1a1c",
    accessory: "clipboard",
    badgeColor: "#4ea8de",
    blinkInterval: 4.4,
    idleOffset: 2.3
  }
];

function createStaff() {
  return STAFF_DEFINITIONS.map((def) => ({
    ...def,
    status: "AVAILABLE",
    assignedPatientId: null,
    idlePhase: def.idleOffset,
    blinkTimer: def.idleOffset,
    isBlinking: false
  }));
}

const staffMembers = createStaff();

/**
 * Update subtle idle breathing/sway and periodic eye blinking for staff.
 */
function updateStaff(deltaTime) {
  staffMembers.forEach((staff) => {
    staff.idlePhase += deltaTime * 2.6;
    staff.blinkTimer += deltaTime;

    const cyclePos = staff.blinkTimer % staff.blinkInterval;
    staff.isBlinking = cyclePos > staff.blinkInterval - 0.14;
    clampToHospitalBounds(staff);
  });
}

/**
 * Draw hairstyles for doctors and nurses.
 */
function drawStaffHair(headX, headY, hairStyle, hairColor) {
  ctx.fillStyle = hairColor;

  if (hairStyle === "bun") {
    // Low/high hair bun plus neat crown
    ctx.beginPath();
    ctx.arc(headX + 6.5, headY - 7, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(headX, headY - 2, 8.6, Math.PI, Math.PI * 2);
    ctx.fill();
  } else if (hairStyle === "bob") {
    // Soft bob framing sides of head
    ctx.beginPath();
    ctx.arc(headX, headY - 1.5, 8.8, Math.PI * 0.92, Math.PI * 2.08);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(headX - 7.5, headY + 1, 2.5, 0, Math.PI * 2);
    ctx.arc(headX + 7.5, headY + 1, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Reuse existing patient hairstyles for "parted" and "curly"
    drawPatientHair(headX, headY, hairStyle, hairColor);
  }
}

/**
 * Draw a white lab coat and stethoscope on the body.
 */
function drawDoctorCoat(px, py, staff, armSway) {
  // Arms in white coat sleeves
  fillRoundedRect(px - 10.5, py - 1 - armSway, 3.5, 8.5, 1.8, COLORS.white, "#46708a", 1.1);
  fillRoundedRect(px + 7, py - 1 + armSway, 3.5, 8.5, 1.8, COLORS.white, "#46708a", 1.1);

  // White doctor coat body
  fillRoundedRect(px - 8, py - 2, 16, 11.5, 4, COLORS.white, "#46708a", 1.4);

  // Colored inner shirt V-neck peek
  ctx.fillStyle = staff.innerShirtColor;
  ctx.beginPath();
  ctx.moveTo(px - 3, py - 2);
  ctx.lineTo(px + 3, py - 2);
  ctx.lineTo(px, py + 4);
  ctx.closePath();
  ctx.fill();

  // Coat center seam
  ctx.strokeStyle = "#9ec4d6";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(px, py + 4);
  ctx.lineTo(px, py + 9);
  ctx.stroke();

  // Stethoscope draped around the neck
  ctx.strokeStyle = "#2b3a4a";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(px, py + 1.5, 4.5, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = "#c0d6e4";
  ctx.beginPath();
  ctx.arc(px, py + 6.2, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Doctor pocket ID badge
  fillRoundedRect(px + 2.5, py + 2.2, 3.5, 2.5, 0.8, staff.badgeColor);
}

/**
 * Draw colored nurse scrubs and handheld chart/badge.
 */
function drawNurseUniform(px, py, staff, armSway) {
  // Arms
  fillRoundedRect(px - 10.5, py - 1 - armSway, 3.5, 8, 1.8, staff.skinTone, "#2b3a4a", 1);
  fillRoundedRect(px + 7, py - 1 + armSway, 3.5, 8, 1.8, staff.skinTone, "#2b3a4a", 1);

  // Colored nurse scrub top
  fillRoundedRect(px - 7.5, py - 2, 15, 10.5, 4, staff.uniformColor, "#2b3a4a", 1.3);

  // Crisp white V-neck scrub collar
  ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(px - 3, py - 1.5);
  ctx.lineTo(px, py + 1.8);
  ctx.lineTo(px + 3, py - 1.5);
  ctx.stroke();

  // Small medical badge on scrub pocket
  fillRoundedRect(px + 2.5, py + 2.5, 3.4, 2.4, 0.8, COLORS.white);

  if (staff.accessory === "clipboard") {
    // Handheld patient chart / clipboard
    fillRoundedRect(px + 6.5, py + 0.5 + armSway, 6.5, 8, 1.5, "#dff2fc", "#2b7a9b", 1);
    ctx.fillStyle = "#2b7a9b";
    ctx.fillRect(px + 8, py + 2.8 + armSway, 3.5, 1.2);
    ctx.fillRect(px + 8, py + 5.2 + armSway, 3.5, 1.2);
  }
}

/**
 * Draw head accessories for staff (glasses, head mirror, or nurse cap).
 */
function drawStaffHeadAccessory(headX, headY, accessory) {
  if (accessory === "glasses") {
    drawPatientAccessory(headX, headY, "glasses");
  } else if (accessory === "headMirror") {
    ctx.strokeStyle = "#334e68";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(headX, headY - 2, 8.4, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    ctx.fillStyle = "#e2eef5";
    ctx.strokeStyle = "#5c8ba1";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(headX, headY - 7.5, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (accessory === "nurseCap") {
    fillRoundedRect(headX - 6.5, headY - 11.5, 13, 5, 2, COLORS.white, "#6ba4bd", 1.1);
    ctx.fillStyle = COLORS.emergencyRed;
    ctx.fillRect(headX - 0.8, headY - 10.6, 1.6, 3.2);
    ctx.fillRect(headX - 1.6, headY - 9.8, 3.2, 1.6);
  }
}

/**
 * Draw a single cartoon doctor or nurse character with idle animation and name label.
 */
function drawStaffMember(staff) {
  const idleBob = Math.sin(staff.idlePhase) * 0.7;
  const armSway = Math.sin(staff.idlePhase * 0.7) * 0.6;
  const px = staff.x;
  const py = staff.y - idleBob;
  const headX = px;
  const headY = py - 9.5;

  // Ground / stool shadow
  ctx.fillStyle = "rgba(22, 38, 54, 0.16)";
  ctx.beginPath();
  ctx.ellipse(px, staff.y + 10.5, 8.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs & shoes
  fillRoundedRect(px - 6, py + 5, 5, 6, 2, staff.pantsColor);
  fillRoundedRect(px + 1, py + 5, 5, 6, 2, staff.pantsColor);
  fillRoundedRect(px - 6.5, py + 9, 5.5, 3, 1.5, "#2b3a4a");
  fillRoundedRect(px + 1, py + 9, 5.5, 3, 1.5, "#2b3a4a");

  // Role-specific outfit & body accessories
  if (staff.role === "doctor") {
    drawDoctorCoat(px, py, staff, armSway);
  } else {
    drawNurseUniform(px, py, staff, armSway);
  }

  // Head
  ctx.fillStyle = staff.skinTone;
  ctx.beginPath();
  ctx.arc(headX, headY, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#2b3a4a";
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Cheeks
  ctx.fillStyle = "rgba(255, 130, 140, 0.42)";
  ctx.beginPath();
  ctx.arc(headX - 4.6, headY + 2.2, 1.6, 0, Math.PI * 2);
  ctx.arc(headX + 4.6, headY + 2.2, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Eyes (with blinking animation)
  if (staff.isBlinking) {
    ctx.strokeStyle = "#1d2d3a";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(headX - 4.3, headY + 0.2);
    ctx.lineTo(headX - 1.9, headY + 0.2);
    ctx.moveTo(headX + 1.9, headY + 0.2);
    ctx.lineTo(headX + 4.3, headY + 0.2);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#1d2d3a";
    ctx.beginPath();
    ctx.arc(headX - 3.1, headY + 0.2, 1.3, 0, Math.PI * 2);
    ctx.arc(headX + 3.1, headY + 0.2, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Friendly smile
  ctx.strokeStyle = "#5c3a2e";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(headX, headY + 2.6, 2.2, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Hair & head accessory
  drawStaffHair(headX, headY, staff.hairStyle, staff.hairColor);
  drawStaffHeadAccessory(headX, headY, staff.accessory);

  // Name label above staff member and availability badge beneath
  drawPatientLabel(px, staff.y - 29, staff.name, staff.badgeColor);
  drawStaffStatusBadge(px, staff.y + 16, staff.status);
}

/**
 * Draw AVAILABLE (green) or BUSY (red) status badge beneath a staff member.
 */
function drawStaffStatusBadge(x, y, status) {
  const isBusy = status === "BUSY";
  const bgColor = isBusy ? "#fff0f1" : "#ebfbee";
  const borderColor = isBusy ? "#e63946" : "#2f9e44";
  const textColor = isBusy ? "#9b1c26" : "#1b5e20";

  ctx.font = "bold 7px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  const pillW = isBusy ? 34 : 48;
  const pillH = 10;

  fillRoundedRect(x - pillW / 2, y - pillH / 2, pillW, pillH, 5, bgColor, borderColor, 1.1);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = textColor;
  ctx.fillText(status, x, y + 0.4);
}

/**
 * Draw all doctors and nurses sorted top-to-bottom for clean layering.
 */
function drawStaff() {
  const sortedStaff = [...staffMembers].sort((a, b) => a.y - b.y);
  sortedStaff.forEach((staff) => {
    drawStaffMember(staff);
  });
}

/**
 * Draw expanding entrance welcome rings for arriving patients.
 */
function drawArrivalEffects() {
  arrivalEffects.forEach((effect) => {
    const progress = effect.age / effect.duration;
    const radius = 12 + progress * 24;
    const alpha = Math.max(0, 1 - progress);

    ctx.save();
    ctx.strokeStyle = effect.color;
    ctx.globalAlpha = alpha * 0.85;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(effect.x, effect.y, radius, radius * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });
}

/**
 * Show a clear status banner in the central corridor when waiting area capacity is full.
 */
function drawWaitingFullBanner() {
  if (!isWaitingAreaFull()) {
    return;
  }

  const pulse = 0.88 + Math.sin(animationElapsed * 4) * 0.12;
  const bannerX = 216;
  const bannerY = 286;
  const bannerW = 340;
  const bannerH = 30;

  ctx.save();
  ctx.globalAlpha = pulse;
  fillRoundedRect(bannerX + 2, bannerY + 2, bannerW, bannerH, 15, COLORS.shadow);
  fillRoundedRect(bannerX, bannerY, bannerW, bannerH, 15, "#fff3f4", COLORS.emergencyRed, 2);

  // Small alert icon circle
  ctx.fillStyle = COLORS.emergencyRed;
  ctx.beginPath();
  ctx.arc(bannerX + 18, bannerY + 15, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.white;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 11px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillText("!", bannerX + 18, bannerY + 15.5);

  ctx.fillStyle = "#9b1c26";
  ctx.font = "bold 12px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillText("Waiting Area Full! Max Capacity (8/8)", bannerX + 180, bannerY + 15.5);
  ctx.restore();
}

/**
 * Render the complete hospital screen, staff, and active patient sprites.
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
  drawRoomStatusBadges();
  drawWaitingArea();
  drawStations();
  drawDecorations();
  drawArrivalEffects();
  drawStaff();
  drawPatients();
  drawEnvironmentalEffects();
  drawWaitingFullBanner();
  drawLevel1IntroOverlay();
  drawGameEndOverlay();
}

/**
 * Update countdown timer, trigger 30s warning, and stop at 0.
 */
function updateGameTimer(deltaTime) {
  if (isGameOver()) {
    return;
  }

  timeRemaining = Math.max(0, timeRemaining - deltaTime);

  if (!lowTimeWarningShown && timeRemaining <= LOW_TIME_WARNING_SECONDS && timeRemaining > 0) {
    lowTimeWarningShown = true;
    if (medicalResources <= LOW_RESOURCE_WARNING_THRESHOLD) {
    playSoundEffect("warning");
  } else {
    playSoundEffect("treatment_complete");
  }
  showAssignmentFeedback("Warning: 30 seconds remaining!", "error");
  }

  if (timeRemaining <= 0) {
    triggerLoseState();
  }
}

function getWaitingPatientCount() {
  return patients.filter((p) => p.visible && p.state !== "in_treatment" && p.state !== "treated").length;
}

/**
 * Update the top Game HUD with score, timer, treated count, and waiting count.
 */
function renderGameHud() {
  if (typeof document === "undefined" || typeof document.getElementById !== "function") {
    return;
  }

  const scoreEl = document.getElementById("hudScore");
  const timerEl = document.getElementById("hudTimer");
  const timerBoxEl = document.getElementById("hudTimerBox");
  const treatedEl = document.getElementById("hudTreated");
  const waitingEl = document.getElementById("hudWaiting");

  if (scoreEl) scoreEl.textContent = String(score);
  if (timerEl) timerEl.textContent = `${Math.ceil(timeRemaining)}s`;
  if (timerBoxEl) {
    timerBoxEl.classList.toggle("is-low-time", timeRemaining <= LOW_TIME_WARNING_SECONDS);
  }
  if (treatedEl) treatedEl.textContent = `${treatedCount} / ${getTargetTreatedPatients()}`;
  if (waitingEl) waitingEl.textContent = String(getWaitingPatientCount());

  const levelEl = document.getElementById("hudLevel");
  if (levelEl) levelEl.textContent = `Level ${currentLevel}`;

  const resourcesEl = document.getElementById("hudResources");
  const resourcesBoxEl = document.getElementById("hudResourcesBox");
  if (resourcesEl) resourcesEl.textContent = `${medicalResources} / ${INITIAL_MEDICAL_RESOURCES}`;
  if (resourcesBoxEl) {
    resourcesBoxEl.classList.toggle("is-low-time", medicalResources <= LOW_RESOURCE_WARNING_THRESHOLD);
  }

  const emergBedsEl = document.getElementById("hudEmergencyBeds");
  if (emergBedsEl) {
    const availEmerg = treatmentRooms.filter((r) => r.type === "EMERGENCY" && r.status === "AVAILABLE").length;
    const totalEmerg = treatmentRooms.filter((r) => r.type === "EMERGENCY").length;
    emergBedsEl.textContent = `${availEmerg} / ${totalEmerg}`;
  }
}

const START_BUTTON_BOUNDS = {
  x: (GAME_WIDTH - 200) / 2,
  y: (GAME_HEIGHT - 270) / 2 + 212,
  w: 200,
  h: 38
};

function isPointInBounds(x, y, bounds) {
  return x >= bounds.x && x <= bounds.x + bounds.w && y >= bounds.y && y <= bounds.y + bounds.h;
}

function selectLevel(levelNumber) {
  currentLevel = levelNumber === 2 ? 2 : 1;
  restartGame();
  gameState = "INTRO";
  renderGameHud();
  renderPatientInfoPanel(true);
  drawHospitalScreen();
}

function startLevel1() {
  if (gameState !== "INTRO") {
    return;
  }
  gameState = "PLAYING";
  resetEnvSwitches();
  resetTreatmentRooms();
  renderGameHud();
  renderPatientInfoPanel(true);
  drawHospitalScreen();
}

/**
 * Display Level 1 title, hospital introduction, and instructions before gameplay starts.
 */
function drawLevel1IntroOverlay() {
  if (gameState !== "INTRO") {
    return;
  }

  const cfg = LEVEL_CONFIGS[currentLevel];
  const accent = currentLevel === 2 ? "#e63946" : "#2a9d8f";

  ctx.save();
  ctx.fillStyle = "rgba(22, 38, 54, 0.52)";
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  const cardW = 470;
  const cardH = 270;
  const cardX = (GAME_WIDTH - cardW) / 2;
  const cardY = (GAME_HEIGHT - cardH) / 2;

  fillRoundedRect(cardX + 4, cardY + 6, cardW, cardH, 16, "rgba(0, 0, 0, 0.25)");
  fillRoundedRect(cardX, cardY, cardW, cardH, 16, "#ffffff", accent, 3);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = accent;
  ctx.font = "bold 23px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillText(cfg.title, GAME_WIDTH / 2, cardY + 38);

  ctx.fillStyle = "#162636";
  ctx.font = "bold 14.5px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillText(cfg.subtitle, GAME_WIDTH / 2, cardY + 72);

  ctx.fillStyle = "#4a6678";
  ctx.font = "12.5px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  if (currentLevel === 2) {
    ctx.fillText("1. Resources (10) and Staff (2 Doctors, 2 Nurses) are limited!", GAME_WIDTH / 2, cardY + 108);
    ctx.fillText("2. Prioritize HIGH urgency patients & use Environmental Switches.", GAME_WIDTH / 2, cardY + 134);
    ctx.fillText("3. Treat 8 patients before time or resources run out!", GAME_WIDTH / 2, cardY + 160);
  } else {
    ctx.fillText("1. Click any patient in the waiting area or list to select them.", GAME_WIDTH / 2, cardY + 108);
    ctx.fillText("2. Assign an AVAILABLE Doctor & Nurse, then click Start Treatment.", GAME_WIDTH / 2, cardY + 134);
    ctx.fillText("3. Prioritize HIGH (Red) > MEDIUM (Yellow) > LOW (Green) urgency!", GAME_WIDTH / 2, cardY + 160);
  }

  fillRoundedRect(
    START_BUTTON_BOUNDS.x,
    START_BUTTON_BOUNDS.y,
    START_BUTTON_BOUNDS.w,
    START_BUTTON_BOUNDS.h,
    10,
    accent
  );
  ctx.fillStyle = COLORS.white;
  ctx.font = "bold 15px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillText(
    cfg.buttonText,
    GAME_WIDTH / 2,
    START_BUTTON_BOUNDS.y + START_BUTTON_BOUNDS.h / 2 + 0.5
  );
  ctx.restore();
}

const END_BUTTON_BOUNDS = {
  x: (GAME_WIDTH - 190) / 2,
  y: (GAME_HEIGHT - 228) / 2 + 170,
  w: 190,
  h: 36
};

function isPointInEndButton(x, y) {
  return (
    x >= END_BUTTON_BOUNDS.x &&
    x <= END_BUTTON_BOUNDS.x + END_BUTTON_BOUNDS.w &&
    y >= END_BUTTON_BOUNDS.y &&
    y <= END_BUTTON_BOUNDS.y + END_BUTTON_BOUNDS.h
  );
}

/**
 * Reset all game state, score, timer, staff, patients, and UI without duplicating listeners or loops.
 */
function restartGame() {
  gameState = "PLAYING";
  score = 0;
  treatedCount = 0;
  medicalResources = INITIAL_MEDICAL_RESOURCES;
  timeRemaining = INITIAL_GAME_TIME;
  lowTimeWarningShown = false;
  scoredPatientIds.clear();
  selectedPatientId = null;
  selectedPatient = null;
  patientUrgencyById.clear();
  arrivalEffects.length = 0;
  nextPatientIdNumber = PATIENT_DEFINITIONS.length + 1;
  nextProfileIndex = 0;
  arrivalSpawnTimer = 0;
  animationElapsed = 0;
  lastFrameTime = null;
  lastRenderedPanelSignature = "";

  patients.splice(0, patients.length, ...createPatients());
  staffMembers.forEach((staff, idx) => {
    const def = STAFF_DEFINITIONS[idx];
    staff.status = "AVAILABLE";
    staff.assignedPatientId = null;
    staff.idlePhase = def.idleOffset;
    staff.blinkTimer = def.idleOffset;
    staff.isBlinking = false;
  });

  if (typeof document !== "undefined" && typeof document.getElementById === "function") {
    const fillEl = document.getElementById("treatmentProgressFill");
    const textEl = document.getElementById("treatmentProgressText");
    if (fillEl && fillEl.style) fillEl.style.width = "0%";
    if (textEl) textEl.textContent = "0%";

    const bannerEl = document.getElementById("assignmentFeedback");
    if (bannerEl) {
      bannerEl.textContent = "";
      bannerEl.className = "feedback-banner is-hidden";
    }
  }

  resetEnvSwitches();
  resetTreatmentRooms();
  renderGameHud();
  renderPatientInfoPanel(true);
  drawHospitalScreen();
}

/**
 * Display LEVEL COMPLETED! or GAME OVER! overlay with PLAY AGAIN / RESTART GAME button.
 */
function drawGameEndOverlay() {
  if (!isGameOver()) {
    return;
  }

  const isWin = gameState === "WON";
  const titleText = isWin ? LEVEL_CONFIGS[currentLevel].winTitle : "GAME OVER!";
  const buttonText = isWin ? "PLAY AGAIN" : "RESTART GAME";
  const accentColor = isWin ? "#2a9d8f" : "#e63946";

  ctx.save();
  ctx.fillStyle = "rgba(22, 38, 54, 0.58)";
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  const cardW = 380;
  const cardH = 228;
  const cardX = (GAME_WIDTH - cardW) / 2;
  const cardY = (GAME_HEIGHT - cardH) / 2;

  fillRoundedRect(cardX + 4, cardY + 6, cardW, cardH, 16, "rgba(0, 0, 0, 0.25)");
  fillRoundedRect(cardX, cardY, cardW, cardH, 16, "#ffffff", accentColor, 3);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = accentColor;
  ctx.font = "bold 26px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillText(titleText, GAME_WIDTH / 2, cardY + 42);

  ctx.fillStyle = "#162636";
  ctx.font = "bold 30px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillText(`Final Score: ${score}`, GAME_WIDTH / 2, cardY + 92);

  ctx.fillStyle = "#4a6678";
  ctx.font = "600 15px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillText(
    `Patients Treated: ${treatedCount} / ${getTargetTreatedPatients()}`,
    GAME_WIDTH / 2,
    cardY + 136
  );

  // Interactive PLAY AGAIN / RESTART GAME button
  fillRoundedRect(
    END_BUTTON_BOUNDS.x,
    END_BUTTON_BOUNDS.y,
    END_BUTTON_BOUNDS.w,
    END_BUTTON_BOUNDS.h,
    10,
    accentColor
  );
  ctx.fillStyle = COLORS.white;
  ctx.font = "bold 14px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
  ctx.fillText(buttonText, GAME_WIDTH / 2, END_BUTTON_BOUNDS.y + END_BUTTON_BOUNDS.h / 2 + 0.5);
  ctx.restore();
}

/**
 * Draw a clear glowing highlight beneath the currently selected patient.
 */
function drawSelectedPatientHighlight(px, baseY) {
  const pulse = 0.5 + 0.5 * Math.sin(animationElapsed * 5);

  ctx.save();
  ctx.fillStyle = "rgba(78, 168, 222, 0.24)";
  ctx.beginPath();
  ctx.ellipse(px, baseY + 8, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#1d4ed8";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(px, baseY + 8, 15 + pulse * 1.5, 6.5 + pulse * 0.8, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.ellipse(px, baseY + 8, 18.5, 8.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Return numeric priority rank for sorting (HIGH > MEDIUM > LOW).
 */
function getUrgencyPriority(urgency) {
  if (urgency === "HIGH") return 3;
  if (urgency === "MEDIUM") return 2;
  return 1;
}

function getPriorityLabel(urgency) {
  if (urgency === "HIGH") return "High Priority";
  if (urgency === "MEDIUM") return "Normal Priority";
  return "Lower Priority";
}

/**
 * Display a success, error, or info message in the panel feedback banner.
 */
function showAssignmentFeedback(message, type = "info") {
  if (typeof document === "undefined" || typeof document.getElementById !== "function") {
    return;
  }

  const bannerEl = document.getElementById("assignmentFeedback");
  if (!bannerEl) {
    return;
  }

  bannerEl.textContent = message;
  bannerEl.className = `feedback-banner is-${type}`;
}

/**
 * Assign an available doctor or nurse to the selected patient.
 */
function assignStaffToPatient(patientId, staffId) {
  if (isGameOver()) {
    return false;
  }
  const patient = patients.find((p) => p.id === patientId && p.visible);
  if (!patient) {
    if (medicalResources <= LOW_RESOURCE_WARNING_THRESHOLD) {
    playSoundEffect("warning");
  } else {
    playSoundEffect("treatment_complete");
  }
  showAssignmentFeedback("Please select a patient from the waiting area or list first.", "error");
    return false;
  }

  const staff = staffMembers.find((s) => s.id === staffId);
  if (!staff) {
    return false;
  }

  if (staff.status === "BUSY") {
    const assignedPatient = patients.find((p) => p.id === staff.assignedPatientId);
    const targetName = assignedPatient ? assignedPatient.name : "another patient";
    if (medicalResources <= LOW_RESOURCE_WARNING_THRESHOLD) {
    playSoundEffect("warning");
  } else {
    playSoundEffect("treatment_complete");
  }
  showAssignmentFeedback(
      `Error: ${staff.name} is currently BUSY with ${targetName} and cannot be assigned.`,
      "error"
    );
    return false;
  }

  if (staff.role === "doctor" && patient.assignedDoctorId) {
    const currentDoc = staffMembers.find((s) => s.id === patient.assignedDoctorId);
    if (medicalResources <= LOW_RESOURCE_WARNING_THRESHOLD) {
    playSoundEffect("warning");
  } else {
    playSoundEffect("treatment_complete");
  }
  showAssignmentFeedback(
      `${patient.name} already has ${currentDoc ? currentDoc.name : "a doctor"} assigned.`,
      "error"
    );
    return false;
  }

  if (staff.role === "nurse" && patient.assignedNurseId) {
    const currentNurse = staffMembers.find((s) => s.id === patient.assignedNurseId);
    if (medicalResources <= LOW_RESOURCE_WARNING_THRESHOLD) {
    playSoundEffect("warning");
  } else {
    playSoundEffect("treatment_complete");
  }
  showAssignmentFeedback(
      `${patient.name} already has ${currentNurse ? currentNurse.name : "a nurse"} assigned.`,
      "error"
    );
    return false;
  }

  staff.status = "BUSY";
  staff.assignedPatientId = patient.id;

  if (staff.role === "doctor") {
    patient.assignedDoctorId = staff.id;
  } else {
    patient.assignedNurseId = staff.id;
  }

  const urgency = getPatientUrgency(patient.id);
  const priorityNote =
    urgency === "HIGH"
      ? "Priority assignment!"
      : urgency === "MEDIUM"
        ? "Normal priority."
        : "Lower priority.";

  if (medicalResources <= LOW_RESOURCE_WARNING_THRESHOLD) {
    playSoundEffect("warning");
  } else {
    playSoundEffect("treatment_complete");
  }
  showAssignmentFeedback(
    `Success: ${staff.name} assigned to ${patient.name} (${urgency} urgency - ${priorityNote})`,
    "success"
  );

  renderPatientInfoPanel(true);
  drawHospitalScreen();
  return true;
}

/**
 * Start treatment for a patient who has both a doctor and a nurse assigned.
 */
function startPatientTreatment(patientId) {
  if (isGameOver()) {
    return false;
  }
  const patient = patients.find((p) => p.id === patientId && p.visible);
  if (!patient) {
    if (medicalResources <= LOW_RESOURCE_WARNING_THRESHOLD) {
    playSoundEffect("warning");
  } else {
    playSoundEffect("treatment_complete");
  }
  showAssignmentFeedback("Please select a patient first.", "error");
    return false;
  }

  if (patient.state === "in_treatment" || patient.state === "treated") {
    if (medicalResources <= LOW_RESOURCE_WARNING_THRESHOLD) {
    playSoundEffect("warning");
  } else {
    playSoundEffect("treatment_complete");
  }
  showAssignmentFeedback(`${patient.name} is already IN TREATMENT.`, "error");
    return false;
  }

  if (medicalResources <= 0) {
    if (medicalResources <= LOW_RESOURCE_WARNING_THRESHOLD) {
    playSoundEffect("warning");
  } else {
    playSoundEffect("treatment_complete");
  }
  showAssignmentFeedback(
      "No medical resources remaining (0/10)! Cannot start treatment.",
      "error"
    );
    return false;
  }

  if (!patient.assignedDoctorId || !patient.assignedNurseId) {
    showAssignmentFeedback(
      `Assign both a Doctor and a Nurse to ${patient.name} before starting treatment.`,
      "error"
    );
    return false;
  }

  const urgency = getPatientUrgency(patient.id);
  const room = findAvailableRoomForPatient(urgency);
  if (!room) {
    showAssignmentFeedback(
      urgency === "HIGH"
        ? "All Emergency and Treatment rooms are currently OCCUPIED!"
        : "Normal Treatment Rooms are currently OCCUPIED!",
      "error"
    );
    return false;
  }

  room.status = "OCCUPIED";
  room.patientId = patient.id;
  patient.assignedRoomId = room.id;
  patient.waypoints = buildPathToRoom(patient, room);
  patient.waypointIndex = 0;

  patient.state = "moving_to_room";
  patient.treatmentElapsed = 0;
  patient.treatmentProgress = 0;
  playSoundEffect("start_treatment");

  showAssignmentFeedback(
    `${patient.name} is moving to ${room.name} for treatment (${TREATMENT_DURATION_SECONDS}s).`,
    "info"
  );

  renderPatientInfoPanel(true);
  renderTreatmentProgressUI();
  drawHospitalScreen();
  return true;
}

/**
 * Complete treatment, release assigned staff to AVAILABLE, and remove patient from waiting area.
 */
function finishPatientTreatment(patient) {
  if (patient.state === "treated") {
    return;
  }
  patient.state = "treated";
  patient.treatmentProgress = 1;

  if (!scoredPatientIds.has(patient.id)) {
    scoredPatientIds.add(patient.id);
    const urgency = getPatientUrgency(patient.id);
    const basePoints = urgency === "HIGH" ? 30 : urgency === "MEDIUM" ? 20 : 10;
    score += basePoints;
    treatedCount += 1;
    medicalResources = Math.max(0, medicalResources - 1);
  }

  const releasedNames = [];
  if (patient.assignedDoctorId) {
    const doc = staffMembers.find((s) => s.id === patient.assignedDoctorId);
    if (doc) {
      doc.status = "AVAILABLE";
      doc.assignedPatientId = null;
      releasedNames.push(doc.name);
    }
    patient.assignedDoctorId = null;
  }

  if (patient.assignedNurseId) {
    const nurse = staffMembers.find((s) => s.id === patient.assignedNurseId);
    if (nurse) {
      nurse.status = "AVAILABLE";
      nurse.assignedPatientId = null;
      releasedNames.push(nurse.name);
    }
    patient.assignedNurseId = null;
  }

  const room = treatmentRooms.find((r) => r.id === patient.assignedRoomId);
  releaseRoomForPatient(patient.id);
  patient.assignedRoomId = null;
  patientUrgencyById.delete(patient.id);

  patient.state = "leaving";
  patient.waypoints = buildExitPathFromRoom(room);
  patient.waypointIndex = 0;

  if (selectedPatientId === patient.id) {
    selectedPatientId = null;
    selectedPatient = null;
  }

  const resourceNote =
    medicalResources === 0
      ? " Warning: Medical resources depleted (0 left)!"
      : medicalResources <= LOW_RESOURCE_WARNING_THRESHOLD
        ? ` Warning: Low resources (${medicalResources} left)!`
        : "";

  if (medicalResources <= LOW_RESOURCE_WARNING_THRESHOLD) {
    playSoundEffect("warning");
  } else {
    playSoundEffect("treatment_complete");
  }
  showAssignmentFeedback(
    `Treatment complete for ${patient.name} (TREATED)! ${releasedNames.join(" & ")} now AVAILABLE.${resourceNote}`,
    medicalResources <= LOW_RESOURCE_WARNING_THRESHOLD ? "error" : "success"
  );

  renderGameHud();
  if (treatedCount >= getTargetTreatedPatients()) {
    triggerWinState();
    return;
  }

  if (currentLevel === 2 && medicalResources <= 0) {
    triggerLoseState("No medical resources remaining");
    return;
  }

  renderPatientInfoPanel(true);
  drawHospitalScreen();
}

/**
 * Update treatment progress independently for all IN TREATMENT patients.
 */
function updateTreatments(deltaTime) {
  const completedPatients = [];

  patients.forEach((patient) => {
    if (patient.state !== "in_treatment") {
      return;
    }

    patient.treatmentElapsed += deltaTime;
    patient.treatmentProgress = Math.min(1, patient.treatmentElapsed / TREATMENT_DURATION_SECONDS);

    if (patient.treatmentElapsed >= TREATMENT_DURATION_SECONDS) {
      completedPatients.push(patient);
    }
  });

  completedPatients.forEach((patient) => {
    finishPatientTreatment(patient);
  });
}

/**
 * Select the highest-priority unassigned patient waiting in the hospital.
 */
function selectHighestPriorityPatient() {
  if (isGameOver()) {
    return null;
  }
  const candidates = patients
    .filter((p) => p.visible && p.state !== "in_treatment" && (!p.assignedDoctorId || !p.assignedNurseId))
    .sort((a, b) => getUrgencyPriority(getPatientUrgency(b.id)) - getUrgencyPriority(getPatientUrgency(a.id)));

  if (candidates.length === 0) {
    if (medicalResources <= LOW_RESOURCE_WARNING_THRESHOLD) {
    playSoundEffect("warning");
  } else {
    playSoundEffect("treatment_complete");
  }
  showAssignmentFeedback("No unassigned patients are currently waiting.", "info");
    return null;
  }

  selectPatient(candidates[0].id);
  return candidates[0];
}

/**
 * Return a readable status description for a patient.
 */
function getPatientStatusLabel(patient) {
  if (patient.state === "moving_to_room") {
    return "Moving to Room";
  }
  if (patient.state === "in_treatment") {
    return "IN TREATMENT";
  }
  if (patient.state === "treated" || patient.state === "leaving") {
    return "TREATED";
  }
  if (patient.assignedDoctorId || patient.assignedNurseId) {
    return "Staff Assigned";
  }
  return patient.state === "entering" ? "Entering Waiting Area" : "Waiting in Lobby";
}

/**
 * Select a patient by ID (or pass null to clear selection) and sync UI + canvas.
 */
function selectPatient(patientId) {
  if (isGameOver()) {
    return;
  }
  if (patientId === null) {
    selectedPatientId = null;
  } else {
    const exists = patients.some((patient) => patient.id === patientId && patient.visible);
    selectedPatientId = exists ? patientId : null;
  }

  renderGameHud();
  if (treatedCount >= getTargetTreatedPatients()) {
    triggerWinState();
    return;
  }

  if (currentLevel === 2 && medicalResources <= 0) {
    triggerLoseState("No medical resources remaining");
    return;
  }

  renderPatientInfoPanel(true);
  drawHospitalScreen();
}

/**
 * Update the Selected Patient details box inside the right-side information panel.
 */
function renderSelectedPatientDetails() {
  const noSelectionEl = document.getElementById("noSelectionMessage");
  const detailsEl = document.getElementById("selectedPatientDetails");
  if (!noSelectionEl || !detailsEl) {
    return;
  }

  const selectedPatient = patients.find(
    (patient) => patient.id === selectedPatientId && patient.visible
  );

  if (!selectedPatient) {
    noSelectionEl.classList.remove("is-hidden");
    detailsEl.classList.add("is-hidden");
    return;
  }

  noSelectionEl.classList.add("is-hidden");
  detailsEl.classList.remove("is-hidden");

  const swatchEl = document.getElementById("detailPatientSwatch");
  const nameEl = document.getElementById("detailPatientName");
  const idEl = document.getElementById("detailPatientId");
  const priorityTagEl = document.getElementById("detailPriorityTag");
  const statusEl = document.getElementById("detailPatientStatus");
  const urgencyEl = document.getElementById("detailPatientUrgency");
  const requiredStaffEl = document.getElementById("detailRequiredStaff");
  const doctorEl = document.getElementById("detailAssignedDoctor");
  const nurseEl = document.getElementById("detailAssignedNurse");
  const startBtn = document.getElementById("startTreatmentBtn");
  const progressBox = document.getElementById("treatmentProgressBox");

  const urgency = getPatientUrgency(selectedPatient.id);
  const urgencyClass = `urgency-${urgency.toLowerCase()}`;

  if (swatchEl) {
    swatchEl.style.backgroundColor = selectedPatient.shirtColor;
  }
  if (nameEl) {
    nameEl.textContent = selectedPatient.name;
  }
  if (idEl) {
    idEl.textContent = selectedPatient.id;
  }
  if (priorityTagEl) {
    priorityTagEl.textContent = getPriorityLabel(urgency);
  }
  if (statusEl) {
    statusEl.textContent = getPatientStatusLabel(selectedPatient);
  }
  if (urgencyEl) {
    urgencyEl.textContent = urgency;
    urgencyEl.className = `urgency-pill ${urgencyClass}`;
  }
  if (requiredStaffEl) {
    requiredStaffEl.textContent = "Doctor + Nurse";
  }

  const assignedDoc = staffMembers.find((s) => s.id === selectedPatient.assignedDoctorId);
  const assignedNurse = staffMembers.find((s) => s.id === selectedPatient.assignedNurseId);

  if (doctorEl) {
    doctorEl.textContent = assignedDoc ? assignedDoc.name : "Unassigned";
    doctorEl.classList.toggle("is-unassigned", !assignedDoc);
  }
  if (nurseEl) {
    nurseEl.textContent = assignedNurse ? assignedNurse.name : "Unassigned";
    nurseEl.classList.toggle("is-unassigned", !assignedNurse);
  }
  const hasBothStaff = Boolean(assignedDoc && assignedNurse);
  const isInTreatment = selectedPatient.state === "in_treatment";

  if (startBtn) {
    startBtn.classList.toggle("is-hidden", isInTreatment);
    startBtn.classList.toggle("is-disabled", !hasBothStaff);
    startBtn.disabled = !hasBothStaff;
  }

  if (progressBox) {
    progressBox.classList.toggle("is-hidden", !isInTreatment);
  }
  renderTreatmentProgressUI();

  if (typeof document.querySelectorAll === "function") {
    const buttons = document.querySelectorAll(".urgency-btn[data-urgency]");
    buttons.forEach((btn) => {
      const isMatch = btn.dataset.urgency === urgency;
      btn.classList.toggle("is-active", isMatch);
      if (typeof btn.setAttribute === "function") {
        btn.setAttribute("aria-pressed", String(isMatch));
      }
    });
  }
}

/**
 * Smoothly update the treatment progress bar for the selected patient.
 */
function renderTreatmentProgressUI() {
  if (typeof document === "undefined" || typeof document.getElementById !== "function") {
    return;
  }

  const fillEl = document.getElementById("treatmentProgressFill");
  const textEl = document.getElementById("treatmentProgressText");
  if (!fillEl || !textEl) {
    return;
  }

  const selectedPatient = patients.find(
    (p) => p.id === selectedPatientId && p.visible && p.state === "in_treatment"
  );
  if (!selectedPatient) {
    return;
  }

  const percent = Math.round(selectedPatient.treatmentProgress * 100);
  if (fillEl.style) {
    fillEl.style.width = `${percent}%`;
  }
  textEl.textContent = `${percent}%`;
}

/**
 * Render all doctors and nurses with live AVAILABLE / BUSY status and Assign buttons.
 */
function renderStaffList() {
  if (typeof document === "undefined" || typeof document.getElementById !== "function") {
    return;
  }

  const staffListEl = document.getElementById("staffList");
  const summaryEl = document.getElementById("staffSummaryText");
  if (!staffListEl) {
    return;
  }

  const availableCount = staffMembers.filter((s) => s.status === "AVAILABLE").length;
  if (summaryEl) {
    summaryEl.textContent = `${availableCount} Available`;
  }

  staffListEl.innerHTML = "";
  staffMembers.forEach((staff) => {
    const isBusy = staff.status === "BUSY";
    const card = document.createElement("li");
    card.className = `staff-card${isBusy ? " is-busy" : ""}`;
    card.dataset.staffId = staff.id;

    const topRow = document.createElement("div");
    topRow.className = "staff-top-row";

    const nameEl = document.createElement("span");
    nameEl.className = "staff-name";
    nameEl.textContent = staff.name;

    const roleTag = document.createElement("span");
    roleTag.className = `staff-role-tag${staff.role === "nurse" ? " is-nurse" : ""}`;
    roleTag.textContent = staff.role === "doctor" ? "Doctor" : "Nurse";

    topRow.appendChild(nameEl);
    topRow.appendChild(roleTag);

    const bottomRow = document.createElement("div");
    bottomRow.className = "staff-bottom-row";

    const statusBadge = document.createElement("span");
    statusBadge.className = `staff-status-badge ${isBusy ? "is-busy" : "is-available"}`;
    statusBadge.textContent = staff.status;

    const assignBtn = document.createElement("button");
    assignBtn.type = "button";
    assignBtn.className = `staff-assign-btn${isBusy ? " is-busy-btn" : ""}`;
    assignBtn.textContent = "Assign";
    assignBtn.addEventListener("click", () => {
      assignStaffToPatient(selectedPatientId, staff.id);
    });

    bottomRow.appendChild(statusBadge);
    bottomRow.appendChild(assignBtn);

    card.appendChild(topRow);
    card.appendChild(bottomRow);

    if (isBusy && staff.assignedPatientId) {
      const assignedPatient = patients.find((p) => p.id === staff.assignedPatientId);
      const noteEl = document.createElement("span");
      noteEl.className = "staff-assigned-note";
      noteEl.textContent = `With: ${assignedPatient ? assignedPatient.name : staff.assignedPatientId}`;
      card.appendChild(noteEl);
    }

    staffListEl.appendChild(card);
  });
}

/**
 * Update the Patient Information Panel whenever patient, staff, or urgency changes.
 */
function renderPatientInfoPanel(force = false) {
  if (typeof document === "undefined" || typeof document.getElementById !== "function") {
    return;
  }

  const listEl = document.getElementById("patientList");
  const countEl = document.getElementById("panelPatientCount");
  if (!listEl || !countEl) {
    return;
  }

  const visiblePatients = patients
    .filter((patient) => patient.visible)
    .sort((a, b) => getUrgencyPriority(getPatientUrgency(b.id)) - getUrgencyPriority(getPatientUrgency(a.id)));

  const staffSig = staffMembers.map((s) => `${s.id}:${s.status}:${s.assignedPatientId || ""}`).join(",");
  const signature = [
    selectedPatientId || "none",
    staffSig,
    ...visiblePatients.map(
      (p) => `${p.id}:${p.state}:${getPatientUrgency(p.id)}:${p.assignedDoctorId || ""}:${p.assignedNurseId || ""}`
    )
  ].join("|");

  if (!force && signature === lastRenderedPanelSignature) {
    return;
  }
  lastRenderedPanelSignature = signature;

  countEl.textContent = `${visiblePatients.length} / ${MAX_WAITING_CAPACITY}`;
  countEl.classList.toggle("is-full", visiblePatients.length >= MAX_WAITING_CAPACITY);

  renderSelectedPatientDetails();
  renderStaffList();

  if (visiblePatients.length === 0) {
    listEl.innerHTML = '<li class="patient-empty">Waiting for patients to arrive...</li>';
    return;
  }

  listEl.innerHTML = "";
  visiblePatients.forEach((patient) => {
    const urgency = getPatientUrgency(patient.id);
    const urgencyClass = `urgency-${urgency.toLowerCase()}`;

    const card = document.createElement("li");
    card.className = `patient-card is-${urgency.toLowerCase()}`;
    if (selectedPatientId === patient.id) {
      card.classList.add("is-selected");
    }
    card.dataset.patientId = patient.id;

    const meta = document.createElement("div");
    meta.className = "patient-meta";

    const nameRow = document.createElement("div");
    nameRow.className = "patient-name-row";

    const swatch = document.createElement("span");
    swatch.className = "patient-color-swatch";
    swatch.style.backgroundColor = patient.shirtColor;

    const nameEl = document.createElement("span");
    nameEl.className = "patient-name";
    nameEl.textContent = patient.name;

    nameRow.appendChild(swatch);
    nameRow.appendChild(nameEl);

    const subRow = document.createElement("div");
    subRow.className = "patient-sub-row";

    const idTag = document.createElement("span");
    idTag.className = "patient-id-tag";
    idTag.textContent = patient.id;

    const statusText = document.createElement("span");
    statusText.textContent = patient.state === "in_treatment"
      ? "IN TREATMENT"
      : patient.assignedDoctorId || patient.assignedNurseId
        ? "Assigned"
        : patient.state === "entering"
          ? "Entering"
          : "Waiting";

    subRow.appendChild(idTag);
    subRow.appendChild(statusText);

    if (patient.assignedDoctorId || patient.assignedNurseId) {
      const staffChip = document.createElement("span");
      staffChip.className = "patient-assigned-chip";
      const roles = [];
      if (patient.assignedDoctorId) roles.push("Dr");
      if (patient.assignedNurseId) roles.push("Nurse");
      staffChip.textContent = roles.join("+");
      subRow.appendChild(staffChip);
    }

    meta.appendChild(nameRow);
    meta.appendChild(subRow);

    const urgencyBadge = document.createElement("span");
    urgencyBadge.className = `urgency-pill ${urgencyClass}`;
    urgencyBadge.textContent = urgency;

    card.addEventListener("click", () => {
      selectPatient(patient.id);
    });

    card.appendChild(meta);
    card.appendChild(urgencyBadge);
    listEl.appendChild(card);
  });
}

/**
 * Convert a pointer event on the canvas into logical (960x540) coordinates.
 */
function getLogicalCanvasPoint(event) {
  if (!canvas) {
    return null;
  }

  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) {
    return null;
  }

  return {
    x: ((event.clientX - rect.left) / rect.width) * GAME_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * GAME_HEIGHT
  };
}

/**
 * Find the visible patient under a logical canvas point, or null if none.
 */
function getPatientAtCanvasPoint(x, y) {
  const frontToBack = patients
    .filter((patient) => patient.visible)
    .sort((a, b) => b.y - a.y);

  for (let i = 0; i < frontToBack.length; i += 1) {
    const patient = frontToBack[i];
    const withinX = Math.abs(x - patient.x) <= 20;
    const withinY = y >= patient.y - 32 && y <= patient.y + 20;
    if (withinX && withinY) {
      return patient;
    }
  }
  return null;
}

/**
 * Select a patient when clicked directly on the HTML5 Canvas.
 */
function handleCanvasClick(event) {
  unlockAudioAndAmbience();
  const point = getLogicalCanvasPoint(event);
  if (!point) {
    return;
  }

  if (gameState === "INTRO") {
    if (isPointInBounds(point.x, point.y, START_BUTTON_BOUNDS)) {
      startLevel1();
    }
    return;
  }

  if (isGameOver()) {
    if (isPointInEndButton(point.x, point.y)) {
      restartGame();
    }
    return;
  }

  const clickedPatient = getPatientAtCanvasPoint(point.x, point.y);
  selectPatient(clickedPatient ? clickedPatient.id : null);
}

/**
 * Update cursor style when hovering over a clickable patient, start button, or end-screen button.
 */
function handleCanvasMouseMove(event) {
  if (!canvas || !canvas.style) {
    return;
  }
  const point = getLogicalCanvasPoint(event);
  if (gameState === "INTRO") {
    canvas.style.cursor = point && isPointInBounds(point.x, point.y, START_BUTTON_BOUNDS) ? "pointer" : "default";
    return;
  }
  if (isGameOver()) {
    canvas.style.cursor = point && isPointInEndButton(point.x, point.y) ? "pointer" : "default";
    return;
  }
  const hovered = point ? getPatientAtCanvasPoint(point.x, point.y) : null;
  canvas.style.cursor = hovered ? "pointer" : "default";
}

/**
 * Wire up the urgency change buttons and clear-selection button in the panel.
 */
function bindPatientPanelControls() {
  if (typeof document === "undefined") {
    return;
  }

  if (typeof document.getElementById === "function") {
    const clearBtn = document.getElementById("clearSelectionBtn");
    if (clearBtn && typeof clearBtn.addEventListener === "function") {
      clearBtn.addEventListener("click", () => {
        selectPatient(null);
      });
    }

    const selectPriorityBtn = document.getElementById("selectPriorityBtn");
    if (selectPriorityBtn && typeof selectPriorityBtn.addEventListener === "function") {
      selectPriorityBtn.addEventListener("click", () => {
        selectHighestPriorityPatient();
      });
    }

    const startBtn = document.getElementById("startTreatmentBtn");
    if (startBtn && typeof startBtn.addEventListener === "function") {
      startBtn.addEventListener("click", () => {
        if (selectedPatientId) {
          startPatientTreatment(selectedPatientId);
        }
      });
    }

    const lightBtn = document.getElementById("switchLightingBtn");
    if (lightBtn && typeof lightBtn.addEventListener === "function") {
      lightBtn.addEventListener("click", toggleLightingSwitch);
    }

    const emergBtn = document.getElementById("switchEmergencyBtn");
    if (emergBtn && typeof emergBtn.addEventListener === "function") {
      emergBtn.addEventListener("click", toggleEmergencySwitch);
    }

    const powerBtn = document.getElementById("switchPowerBtn");
    if (powerBtn && typeof powerBtn.addEventListener === "function") {
      powerBtn.addEventListener("click", togglePowerSwitch);
    }

    const restartBtn = document.getElementById("restartGameBtn");
    if (restartBtn && typeof restartBtn.addEventListener === "function") {
      restartBtn.addEventListener("click", restartGame);
    }

    const level2Btn = document.getElementById("level2Btn");
    if (level2Btn && typeof level2Btn.addEventListener === "function") {
      level2Btn.addEventListener("click", () => {
        unlockAudioAndAmbience();
        playSoundEffect("click");
        selectLevel(2);
      });
    }

    const soundBtn = document.getElementById("soundToggleBtn");
    if (soundBtn && typeof soundBtn.addEventListener === "function") {
      soundBtn.addEventListener("click", toggleSound);
    }

    const volSlider = document.getElementById("soundVolumeSlider");
    if (volSlider && typeof volSlider.addEventListener === "function") {
      volSlider.addEventListener("input", (e) => setSoundVolume(e.target.value));
    }
  }

  if (typeof document.querySelectorAll === "function") {
    const urgencyButtons = document.querySelectorAll(".urgency-btn[data-urgency]");
    urgencyButtons.forEach((btn) => {
      if (typeof btn.addEventListener === "function") {
        btn.addEventListener("click", () => {
          if (selectedPatientId) {
            setPatientUrgency(selectedPatientId, btn.dataset.urgency);
          }
        });
      }
    });
  }
}

/**
 * Animation loop for patient arrivals, movement, staff idle breathing, and blinking.
 */
function animationLoop(timestamp) {
  if (lastFrameTime === null) {
    lastFrameTime = timestamp;
  }

  // Cap delta time so switching tabs never causes sudden jumps
  const deltaTime = Math.min((timestamp - lastFrameTime) / 1000, 0.05);
  lastFrameTime = timestamp;

  if (gameState === "PLAYING") {
    updateGameTimer(deltaTime);
    updateArrivalSystem(deltaTime);
    updatePatients(deltaTime);
    updateTreatments(deltaTime);
  }
  updateStaff(deltaTime);
  renderGameHud();
  renderPatientInfoPanel(false);
  renderTreatmentProgressUI();
  drawHospitalScreen();

  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(animationLoop);
  }
}

function initGame() {
  resizeCanvas();
  bindPatientPanelControls();
  renderPatientInfoPanel(true);

  if (canvas && typeof canvas.addEventListener === "function") {
    canvas.addEventListener("click", handleCanvasClick);
    canvas.addEventListener("mousemove", handleCanvasMouseMove);
  }

  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(animationLoop);
  }
}

// Re-render cleanly when the window resizes or the page finishes loading
window.addEventListener("resize", resizeCanvas);
if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", initGame);
} else {
  initGame();
}
