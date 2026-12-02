# G0277 – Mini Hospital: Project Documentation

## 1. Introduction
**G0277 – Mini Hospital** is a 2D browser-based hospital management simulation game developed using HTML5 Canvas, CSS3, and Vanilla JavaScript. The player manages patient flow, urgency triage, staff assignment, medical resources, and hospital environmental controls across two playable levels.

## 2. Problem Statement
Managing a clinic requires balancing limited medical staff, treatment rooms, and supplies under time pressure while prioritizing critical patients. This project models those core triage and resource-allocation decisions in an approachable, interactive 2D simulation.

## 3. Objectives
- Build a responsive 2D hospital environment on an HTML5 Canvas (`960×540` logical resolution with HiDPI scaling).
- Implement automatic patient arrivals, urgency classification (`LOW`, `MEDIUM`, `HIGH`), and interactive selection.
- Enforce realistic constraints: single-patient staff availability, 8-patient waiting capacity, treatment room availability, and 10 medical resource units.
- Provide two complete playable levels (Level 1 and Level 2) with win/lose states, restart functionality, and Web Audio feedback.

## 4. System Features
- **Hospital Layout & Navigation**: Reception, Waiting Area (6 chairs + 2 standing spots), Nurse Station, Doctor Station, Emergency Room, and 2 Normal Treatment Rooms connected by corridors and doorways.
- **Patient & Staff Sprites**: Custom-drawn 2D cartoon characters with names, IDs, walking animations, idle breathing, and staff blinking.
- **Interactive HUD & Side Panel**: Live Score, Countdown Timer (`120s`), Treated counter, Waiting counter, Resources (`10 / 10`), Emergency Beds (`1 / 1`), Environmental Switches, Sound/Volume controls, and Patient/Staff management cards.

## 5. Game Mechanics
- **Selection & Assignment**: Players select a waiting patient and assign one `AVAILABLE` Doctor and one `AVAILABLE` Nurse. `BUSY` staff cannot be double-assigned.
- **Treatment & Scoring**: Clicking **Start Treatment** routes `HIGH` urgency patients to the **Emergency Room** and `LOW`/`MEDIUM` patients to **Normal Treatment Rooms** for a 10-second treatment. Points (`10`/`20`/`30` + `5` speed bonus) are awarded once upon completion, staff and rooms return to `AVAILABLE`, and `1` resource unit is consumed.
- **Win/Lose Conditions**:
  - **Level 1**: Treat `5` patients in `120s` to win (`LEVEL COMPLETED!`).
  - **Level 2**: Treat `8` patients in `120s` with `10` resources to win (`LEVEL 2 COMPLETED!`). Running out of time or resources triggers `GAME OVER!`.

## 6. Technologies Used
- **HTML5** (`index.html`)
- **CSS3** (`style.css`)
- **JavaScript ES6+** (`script.js`, Canvas 2D API, Web Audio API)

## 7. Implementation Details
- `script.js` organizes the simulation into modular sections: layout rendering, patient arrival/navigation, staff sprites/assignment, urgency mapping (`patientUrgencyById`), 10-second treatment updates, scoring/timer (`scoredPatientIds`), environmental switches (`envSwitches`), level configs (`LEVEL_CONFIGS`), and Web Audio synthesis (`audioState`).

## 8. Testing Summary
- Verified JavaScript syntax with `node --check script.js` (exit code `0`).
- Verified via automated Node simulations:
  - Patient arrival capacity (`8 / 8`), unique IDs, and non-overlapping navigation.
  - Staff `AVAILABLE`/`BUSY` enforcement and release after treatment.
  - 10-second treatment progress, single-award scoring, and `30s` low-time warning.
  - Level 1 (`5 / 5`) and Level 2 (`8 / 8`) win/lose conditions, restart resets, environmental switches, and sound/volume controls.

## 9. Future Enhancements
- Additional hospital levels with more treatment rooms and staff.
- Persistent high-score storage using `localStorage`.

## 10. Conclusion
**G0277 – Mini Hospital** delivers a complete, self-contained 2D hospital simulation with clean visuals, responsive layout, procedural audio, and two playable levels.
