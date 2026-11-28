# ⚜️ KRONOS ATELIER • HAUTE HORLOGERIE GENÈVE
### Immersive 3D Luxury Watch Showcase & Bespoke Configurator

A hyper-realistic, interactive 3D luxury watch website inspired by high-end horology ateliers (Audemars Piguet, Rolex, Patek Philippe, and Richard Mille).

---

## ✨ Key Features

1. **Procedural 3D Watch Architecture (`Three.js`)**:
   - **Case & Octagonal Bezel**: Chamfered facets with 8 functional countersunk titanium hex screws.
   - **Sapphire Crystal**: Dual-sided anti-reflective domed sapphire with realistic IOR physical refraction.
   - **Skeleton Calibre K-01 Movement**: Working 60-second flying tourbillon cage rotating at 1 RPM, oscillating balance wheel at 4Hz, authentic gear train wheels, and 33 synthetic ruby jewels.
   - **Dynamic Winding Rotor**: 22K gold oscillating weight that physically swings and reacts to mouse physics and gravity.
   - **Real-Time Clock Synchronization**: Hour, minute, and sweeping high-beat second hands synchronized to the user's local clock.

2. **Exploded View Disassembly**:
   - Smoothly splits the timepiece into 7 distinct micro-mechanical layers along the Z-axis in 3D space with cinematic damping.

3. **Bespoke 3D Configurator**:
   - **Metals**: 18K Imperial Rose Gold, Brushed Grade 5 Titanium, Stealth Forged Carbon, Platinum 950 Ice.
   - **Dials**: Obsidian Matte Black, Openworked Skeleton, Royal Navy Blue Guilloché, Emerald Sunburst.
   - **Straps**: Hand-stitched Alligator Leather, Articulated Titanium Link Bracelet, Vulcanized Fluoroelastomer Sport Strap.
   - **Nocturne Lume Mode**: Instant Super-LumiNova luminescence glow (Electric Cyan, Classic Green, Warm Amber).
   - **Live Pricing Engine**: Dynamic luxury price calculation based on chosen materials.
   - **Custom Inscription**: Live exhibition caseback text engraving preview.

4. **Micro-Complications & Acoustics**:
   - **Working Chronograph**: Subdial stopwatch with start/pause/reset buttons and millisecond readouts.
   - **Web Audio Sound Synthesis**: Procedural 4Hz mechanical escapement tick-tock, ratchet winding crown clicks, and harmonic action chimes.

5. **VIP Acquisition Suite**:
   - Luxury bespoke reservation modal with auto-generated individual serial number allocation (`KRN-2026-XXX`) and celebratory confetti.

---

## 🚀 How to Run & Preview

You can open the website in any modern web browser:

### Option 1: Direct File Opening
Double-click `index.html` in your file explorer or open it directly in Chrome, Edge, Safari, or Firefox:
```text
C:\Users\Abcom\.gemini\antigravity\scratch\kronos-luxury-watches\index.html
```

### Option 2: Local HTTP Server (Python)
Open a terminal in this folder and run:
```bash
python server.py
```
Then visit:
```text
http://localhost:8080
```

### Option 3: VS Code / Live Server
Right-click `index.html` and click **"Open with Live Server"**.

---

## 📁 Project Architecture
```text
kronos-luxury-watches/
├── index.html            # Main semantic markup, sections, and luxury UI layout
├── styles.css            # Dark luxury typography, glassmorphism HUD, and animations
├── server.py             # Lightweight local HTTP preview server
├── README.md             # Documentation and usage guide
├── js/
│   ├── audio.js          # Procedural Web Audio API sound synthesis engine
│   ├── watch-model.js    # 3D procedural Three.js watch geometry, materials, and clock sync
│   ├── scene.js          # Studio lighting rig, camera orchestration, and orbit controls
│   ├── configurator.js   # Bespoke materials, pricing matrix, and chronograph logic
│   └── main.js           # Scrollytelling, annotation hotspots, and VIP reservation modal
└── assets/               # Local textures and icons
```
