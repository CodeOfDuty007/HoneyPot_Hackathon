# M.A.N.T.I.S. Frontend Design Document

**Project:** Modular Autonomous Network Threat Identification System (M.A.N.T.I.S.)  
**Developer:** Antigravity Software  
**Aesthetic:** Cyber-Premium / High-Agency Security UI  
**Primary Goal:** Deliver a zero-latency, highly visual narrative for hackathon judges demonstrating real-time AI vs. Human attribution.

---

## 1. Vision Statement
The M.A.N.T.I.S. dashboard acts as the "Strategic Command Center" of the Cowrie honeypot. It moves beyond passive logging to provide **real-time attribution** and **active defense visualization**. The interface is designed to prove the backend's intelligence instantly, utilizing dynamic animations and a premium dark-mode aesthetic to stand out in a competitive showcase.

---

## 2. Technology Stack
To guarantee lightning-fast load times, flawless 60fps animations, and zero live-demo dependency failures, the stack is intentionally lightweight.

* **Structure:** Semantic HTML5
* **Styling:** Vanilla CSS (CSS Variables for theming, Grid/Flexbox for layout)
* **Interactivity:** Vanilla JavaScript (ES6+ Modules)
* **Communication:** Socket.IO Client (Real-time connection to Flask backend)

---

## 3. Design Aesthetic & Theming
To achieve a "military-grade" feel, we utilize a high-contrast dark palette with glowing accents and glassmorphism.

### Color Tokens (CSS Variables)
| Variable | HEX Code | Usage |
| :--- | :--- | :--- |
| `--bg-main` | `#0B0C10` | Primary background |
| `--bg-panel` | `#1F2833` | Glassmorphic cards (0.8 opacity, blurred backdrop) |
| `--accent-cyan` | `#45A29E` | Secondary data, subtle borders |
| `--accent-teal` | `#66FCF1` | Primary text highlights, neon glows |
| `--text-main` | `#C5C6C7` | Standard body text |
| `--status-human`| `#00FF00` | Low threat / manual activity |
| `--status-ai` | `#FF0000` | Confirmed autonomous agent / Critical alert |

### Typography
* **Headers & UI Elements:** `Inter` or `Roboto` (Clean, authoritative readability).
* **Data & Terminal:** `JetBrains Mono` or `Fira Code` (High legibility for command syntax).

---

## 4. Core Dashboard Components (Grid Layout)

### A. The "Ghost in the Machine" Terminal (Left Column - 60% Width)
* **Function:** Streams live `std_in` and `std_out` from the Cowrie proxy.
* **Visuals:** Styled like a modern macOS/Linux terminal environment. 
* **Micro-interactions:**
  * **Auto-Scroll:** Locks to the bottom unless the user manually scrolls up.
  * **CRT Scanline Overlay:** A subtle 2% opacity repeating linear gradient.
  * **Blinking Cursor:** CSS animation at the end of the active line.

### B. The Identity Glitch Gauge (Right Column Top - 40% Width)
* **Function:** Visualizes the backend "Command-Delay Heuristic" (calculating the $\Delta t$ between commands).
* **Visuals:** A dual-state avatar transitioning between a "Human Silhouette" and "Robotic Circuitry".
* **Interactivity:**
  * High latency (human) keeps the avatar standard green.
  * Millisecond latency triggers a CSS glitch effect (`clip-path` and RGB shift), morphing the avatar into the red robotic state.

### C. Adaptive Defense Stream (Right Column Bottom - 40% Width)
* **Function:** The UI for the "Learning Engine," displaying the internal logic of the higher-parameter LLMs.
* **Visuals:** A scrolling event log with a "Typewriter" text effect.
* **Content Examples:**
  * `[LOG]: Analyzing sequence structure...`
  * `[THREAT]: Non-linear command execution detected.`
  * `[ACTION]: Injected synthetic delay to frustrate agent.`

### D. The "Hackathon Hero" Elements
* **Global Attack Map:** A glowing SVG world map watermark in the background that pulses lines from the attacker's IP to the server.
* **The Kill Switch:** A prominent, guarded "Manual Purge" button. Glows red when AI is detected, allowing for interactive demonstration.
* **Attack Replay:** A sidebar feature to replay previous AI vs. Human encounters at 2x speed if live attacks aren't occurring during the pitch.

---

## 5. JavaScript Architecture
The frontend logic is modularized for clean maintenance:

* `socket.js`: Handles backend Socket.IO connection and event routing (`onNewLog`, `onThreatUpdate`, `onDefenseAction`).
* `ui.js`: DOM manipulation logic (e.g., `appendTerminalLine()`, `updateGlitchAvatar()`).
* `animations.js`: Manages class toggles for smooth CSS transitions. (Note: Utilizing `will-change: transform` in CSS to ensure 60fps performance on the gauge and scroll).
