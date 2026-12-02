# G0277 – Mini Hospital

A 2D HTML5 Canvas hospital simulation game built with **HTML5**, **CSS3**, and **Vanilla JavaScript**.

## Project Overview

**G0277 – Mini Hospital** places you in charge of a busy 2D clinic floor. Patients arrive automatically through the hospital entrance, wait in the lobby with **LOW**, **MEDIUM**, or **HIGH** urgency levels, and must be assigned an available **Doctor** and **Nurse** before walking to a treatment room for a 10-second treatment.

## Game Objectives

- **Level 1**: Successfully treat **5 patients** within **120 seconds**.
- **Level 2 (Emergency Hospital)**: Successfully treat **8 patients** within **120 seconds** using **10 medical resource units** and limited staff (`2` Doctors, `2` Nurses).

## Game Features

- **2D Hospital Interior**: Tiled floors, outer/inner walls, windows, doors, Reception Desk, Waiting Area, Nurse Station, Doctor Station, **Emergency Room**, and **2 Normal Treatment Rooms**.
- **Animated Characters**: Cartoon patient sprites with unique names/IDs and 2 Doctors (`Dr. Ethan`, `Dr. Priya`) + 2 Nurses (`Nurse Clara`, `Nurse Sam`) with idle and blinking animations.
- **Urgency & Priority System**: `LOW` (green), `MEDIUM` (yellow), and `HIGH` (red with pulsing alert) urgency indicators, plus priority sorting.
- **Room Navigation**: `HIGH` urgency patients walk to the **Emergency Room**; `LOW` and `MEDIUM` urgency patients walk to **Normal Treatment Rooms**, then exit after treatment.
- **Environmental Switches**: Interactive **Lighting** (`ON`/`OFF` dim mode), **Emergency Mode** (`OFF`/`ON` alert), and **Power** (`NORMAL`/`LOW`) controls.
- **Web Audio Sound Effects**: Synthesized sound effects for clicks, arrivals, treatment start/completion, low-resource warnings, win/lose fanfares, and gentle hospital ambience, with **Sound ON/OFF** and a **Volume** slider.
- **Win, Lose & Restart**: `LEVEL COMPLETED!` (`PLAY AGAIN`), `GAME OVER!` (`RESTART GAME`), and a HUD **Restart Game** button.

## Technologies Used

- **HTML5** (`index.html`, `<canvas>`)
- **CSS3** (`style.css`, Flexbox/Grid responsive layout)
- **Vanilla JavaScript** (`script.js`, Canvas 2D API & Web Audio API)

## How to Run the Game

1. Open `index.html` directly in any modern web browser (Chrome, Edge, Firefox, Safari).
2. Click **START LEVEL 1** on the intro screen (or click **Level 2** in the top HUD to play Level 2).

## Controls and Instructions

1. **Select a Patient**: Click any patient sprite in the waiting area on the canvas or click a patient card in the right-side **Patient Information** panel.
2. **Assign Staff**: Click **Assign** on an `AVAILABLE` Doctor and an `AVAILABLE` Nurse.
3. **Start Treatment**: Click **Start Treatment** to send the patient to an available room for the 10-second treatment.
4. **Manage Switches & Audio**: Use the top HUD buttons for **Lighting**, **Emergency**, **Power**, **Sound ON/OFF**, **Volume**, **Restart Game**, and **Level 2**.

## Game Rules and Scoring System

- **LOW** urgency treatment: **10 points**
- **MEDIUM** urgency treatment: **20 points**
- **HIGH** urgency treatment: **30 points**
- **Speed Bonus**: **+5 points** for quick treatment (`<= 15s` wait)
- **Medical Resources**: Starts at **10 / 10**; each completed treatment consumes **1** unit.
- **Waiting Capacity**: Maximum **8** patients in the waiting area.

## Credits

- All 2D graphics are rendered procedurally using the HTML5 Canvas 2D API.
- All sound effects and ambience are synthesized procedurally using the browser's Web Audio API (no external copyrighted assets).
