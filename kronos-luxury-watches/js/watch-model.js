/**
 * KRONOS ATELIER — Photorealistic 3D Watch Model Engine
 * Rebuilt from the ground up for maximum visual fidelity.
 *
 * Key upgrades over original:
 *  - True round watch case with correct aspect ratios (41mm × 11mm proportions)
 *  - Smooth LatheGeometry case body with realistic shoulders and lug profiles
 *  - Proper crystal dome using SphereGeometry cap (not flat cylinder)
 *  - Realistic applied hour markers with individual raised 3D geometry
 *  - Dauphine-style faceted hands (tapered with ridge)
 *  - Textured sunburst dial using canvas-generated DataTexture
 *  - Full rubber/leather strap with integrated lug ends
 *  - Accurate crown knurling (22 flutes)
 *  - Smooth-sweep seconds synchronized to system clock
 *  - 4 Hz beat balance wheel + tourbillon cage 1 RPM
 *  - MeshPhysicalMaterial with clearcoat on case & crystal
 */

class LuxuryWatchModel {
  constructor(THREE) {
    this.THREE = THREE;
    this.root = new THREE.Group();
    this.root.name = 'KronosWatch';

    // Animation states
    this.tourbillonAngle = 0;
    this.balanceAngle = 0;
    this.balanceDir = 1;
    this.rotorAngle = 0;
    this.rotorVelocity = 0;
    this.chronoRunning = false;
    this.chronoStartTime = 0;
    this.chronoElapsed = 0;
    this.isLumeActive = false;
    this.lumeIntensity = 0.08;

    // Exploded view
    this.layers = {};
    this.explodedOffsets = {
      crystal: 3.2,
      bezel: 2.8,
      rehaut: 2.2,
      hands: 1.5,
      dial: 0.9,
      movement: 0.2,
      caseMiddle: 0,
      rotor: -1.2,
      caseback: -2.2,
      strap: -0.1
    };
    this.currentExplodedProgress = 0;
    this.targetExplodedProgress = 0;

    // Material themes
    this.currentThemeKey = 'roseGold';
    this._buildMaterials();
    this._buildWatch();
    Object.values(this.layers).forEach(g => this.root.add(g));
  }

  /* =====================================================================
     MATERIAL LIBRARY
     ===================================================================== */
  _buildMaterials() {
    const THREE = this.THREE;

    this.themes = {
      roseGold:     { name: '18K Rose Gold',      metal: 0xd4956a, metalness: 0.96, roughness: 0.18, accent: 0xd4af37, dial: 0x0a0708, strap: 0x2b1510 },
      titanium:     { name: 'Gr.5 Titanium',       metal: 0x9ba4b0, metalness: 0.90, roughness: 0.28, accent: 0x38bdf8, dial: 0x0d0f12, strap: 0x151820 },
      forgedCarbon: { name: 'Forged Carbon',       metal: 0x222529, metalness: 0.20, roughness: 0.60, accent: 0xf59e0b, dial: 0x090a0c, strap: 0x0f1013 },
      platinum:     { name: 'Platinum 950',        metal: 0xe8eef4, metalness: 0.98, roughness: 0.12, accent: 0x60a5fa, dial: 0x0a1120, strap: 0x1b2436 }
    };

    const t = this.themes.roseGold;

    // === Case metal — high clearcoat for polished/brushed look ===
    this.matCase = new THREE.MeshPhysicalMaterial({
      color: t.metal,
      metalness: t.metalness,
      roughness: t.roughness,
      clearcoat: 0.6,
      clearcoatRoughness: 0.15,
      envMapIntensity: 2.0
    });

    // === Mirror-polished bevels ===
    this.matPolished = new THREE.MeshPhysicalMaterial({
      color: t.metal,
      metalness: 0.99,
      roughness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 3.0
    });

    // === Sapphire crystal — physical glass ===
    this.matCrystal = new THREE.MeshPhysicalMaterial({
      color: 0xd8f0ff,
      metalness: 0.0,
      roughness: 0.0,
      transmission: 0.95,
      transparent: true,
      opacity: 0.3,
      ior: 1.77,
      reflectivity: 0.9,
      clearcoat: 1.0,
      clearcoatRoughness: 0.0,
      thickness: 0.3,
      envMapIntensity: 1.5
    });

    // === Dial ===
    this.matDial = new THREE.MeshStandardMaterial({
      color: t.dial,
      metalness: 0.65,
      roughness: 0.35,
      map: this._makeSunburstTexture(t.dial)
    });

    // === Subdial rings ===
    this.matSubdial = new THREE.MeshStandardMaterial({
      color: 0x1a1c22,
      metalness: 0.80,
      roughness: 0.30,
      envMapIntensity: 1.2
    });

    // === Brass movement (gears) ===
    this.matBrass = new THREE.MeshStandardMaterial({
      color: 0xcfa428,
      metalness: 0.92,
      roughness: 0.22,
      envMapIntensity: 1.8
    });

    // === Blued steel ===
    this.matBlued = new THREE.MeshStandardMaterial({
      color: 0x1e3a5f,
      metalness: 0.88,
      roughness: 0.20,
      envMapIntensity: 1.5
    });

    // === Ruby jewel ===
    this.matRuby = new THREE.MeshPhysicalMaterial({
      color: 0xc00030,
      transmission: 0.65,
      transparent: true,
      opacity: 0.92,
      roughness: 0.08,
      ior: 1.76,
      reflectivity: 0.95,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05
    });

    // === Watch hands ===
    this.matHands = new THREE.MeshPhysicalMaterial({
      color: t.metal,
      metalness: 0.98,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 2.5
    });

    // === Second hand (red accent) ===
    this.matSecond = new THREE.MeshStandardMaterial({
      color: 0xe8001a,
      metalness: 0.60,
      roughness: 0.30
    });

    // === SuperLumiNova ===
    this.matLume = new THREE.MeshStandardMaterial({
      color: 0xc8ffe4,
      emissive: 0x00f3c0,
      emissiveIntensity: 0.08,
      roughness: 0.55
    });
    this.lumeMeshes = [];

    // === Gold rotor ===
    this.matRotor = new THREE.MeshPhysicalMaterial({
      color: 0xcfaa30,
      metalness: 0.95,
      roughness: 0.18,
      clearcoat: 0.8,
      clearcoatRoughness: 0.08,
      envMapIntensity: 2.2
    });

    // === Strap (leather/rubber) ===
    this.matStrap = new THREE.MeshStandardMaterial({
      color: t.strap,
      metalness: 0.03,
      roughness: 0.82
    });

    // === White metal screws ===
    this.matScrew = new THREE.MeshPhysicalMaterial({
      color: 0xdde4ec,
      metalness: 0.96,
      roughness: 0.14,
      clearcoat: 0.9,
      clearcoatRoughness: 0.06
    });
  }

  /* =====================================================================
     SUNBURST DIAL TEXTURE (canvas-generated)
     ===================================================================== */
  _makeSunburstTexture(dialHex) {
    const THREE = this.THREE;
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Base fill
    const r = (dialHex >> 16) & 0xff;
    const g = (dialHex >> 8) & 0xff;
    const b = dialHex & 0xff;
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, 0, size, size);

    // Sunburst radiating lines
    const cx = size / 2, cy = size / 2;
    for (let i = 0; i < 120; i++) {
      const angle = (i / 120) * Math.PI * 2;
      const bright = i % 2 === 0 ? 0.09 : 0.03;
      ctx.strokeStyle = `rgba(255,255,255,${bright})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * size, cy + Math.sin(angle) * size);
      ctx.stroke();
    }

    // Vignette ring
    const grad = ctx.createRadialGradient(cx, cy, size * 0.25, cx, cy, size * 0.52);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }

  /* =====================================================================
     WATCH BUILD ORCHESTRATION
     ===================================================================== */
  _buildWatch() {
    this._addLayer('strap');
    this._addLayer('caseback');
    this._addLayer('rotor');
    this._addLayer('caseMiddle');
    this._addLayer('movement');
    this._addLayer('dial');
    this._addLayer('hands');
    this._addLayer('rehaut');
    this._addLayer('bezel');
    this._addLayer('crystal');

    this._buildCaseMiddle();
    this._buildBezel();
    this._buildCrystal();
    this._buildRehaut();
    this._buildDial();
    this._buildHands();
    this._buildMovement();
    this._buildRotor();
    this._buildCaseback();
    this._buildStrap();
  }

  _addLayer(name) {
    this.layers[name] = new this.THREE.Group();
    this.layers[name].name = name;
  }

  /* =====================================================================
     CASE MIDDLE — lathe-based round case with shoulders & lugs
     ===================================================================== */
  _buildCaseMiddle() {
    const THREE = this.THREE;
    const g = this.layers.caseMiddle;

    // Lathe profile: [radius, height] pairs describing the case silhouette
    // This creates a proper round case with stepped shoulders
    const pts = [
      [0.00, -0.52], // bottom center
      [1.90, -0.52], // caseback inner edge
      [2.20, -0.42], // bottom shoulder
      [2.38, -0.30], // mid case
      [2.40,  0.00], // equator (widest)
      [2.38,  0.30], // upper mid
      [2.25,  0.44], // bezel seat shoulder
      [2.10,  0.52], // bezel seat top
      [2.10,  0.52]  // ensure closed
    ].map(([x, y]) => new THREE.Vector2(x, y));

    const caseGeo = new THREE.LatheGeometry(pts, 80);
    const caseMesh = new THREE.Mesh(caseGeo, this.matCase);
    caseMesh.castShadow = true;
    g.add(caseMesh);

    // Integrated lug pairs — 4 lugs, top and bottom
    const lugData = [
      { angle:  Math.PI * 0.08, side:  1 },
      { angle: -Math.PI * 0.08, side:  1 },
      { angle:  Math.PI * 0.08 + Math.PI, side: -1 },
      { angle: -Math.PI * 0.08 + Math.PI, side: -1 }
    ];

    lugData.forEach(({ angle, side }) => {
      const lug = this._makeLug(side);
      lug.rotation.y = angle;
      g.add(lug);
    });

    // Crown (3 o'clock) — knurled cylinder
    const crownGrp = new THREE.Group();
    crownGrp.position.set(2.55, 0, 0.0);
    crownGrp.rotation.z = -Math.PI / 2;

    // Crown tube body
    const crownPts = [
      [0.28, 0.0],
      [0.32, 0.08],
      [0.33, 0.28],
      [0.33, 0.44],
      [0.30, 0.52],
      [0.26, 0.56]
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const crownGeo = new THREE.LatheGeometry(crownPts, 24);
    const crownMesh = new THREE.Mesh(crownGeo, this.matCase);
    crownGrp.add(crownMesh);

    // Crown knurling (flutes)
    for (let f = 0; f < 22; f++) {
      const fAngle = (f / 22) * Math.PI * 2;
      const flute = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.04, 0.46),
        this.matPolished
      );
      flute.position.set(Math.cos(fAngle) * 0.335, Math.sin(fAngle) * 0.335, 0.26);
      crownGrp.add(flute);
    }

    // Crown seal disc
    const sealGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.04, 20);
    const seal = new THREE.Mesh(sealGeo, this.matPolished);
    seal.position.y = 0.58;
    crownGrp.add(seal);

    g.add(crownGrp);

    // Chronograph pushers
    [-1.0, 1.0].forEach(yOff => {
      const pGrp = new THREE.Group();
      pGrp.position.set(2.42, yOff, 0);
      pGrp.rotation.z = -Math.PI / 2;
      const pusher = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.17, 0.4, 16),
        this.matCase
      );
      pGrp.add(pusher);
      const pusherCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.05, 16),
        this.matPolished
      );
      pusherCap.position.y = 0.22;
      pGrp.add(pusherCap);
      g.add(pGrp);
    });
  }

  _makeLug(side /* 1 = top, -1 = bottom */) {
    const THREE = this.THREE;
    const grp = new THREE.Group();

    // Main lug body — tapered towards the strap end
    const pts = [
      [0.28, 0.00],
      [0.30, 0.30],
      [0.28, 0.60],
      [0.24, 0.90],
      [0.20, 1.20]
    ].map(([x, y]) => new THREE.Vector2(x, y));

    const lugGeo = new THREE.LatheGeometry(pts, 12, 0, Math.PI * 0.55);
    const lugMesh = new THREE.Mesh(lugGeo, this.matCase);
    lugMesh.castShadow = true;

    grp.position.set(2.0, 0, side * 0.44);
    grp.rotation.set(side === 1 ? Math.PI / 2 : -Math.PI / 2, 0, 0);

    grp.add(lugMesh);

    // Mirror lug (other side of watch face)
    const lugMesh2 = lugMesh.clone();
    lugMesh2.rotation.y = Math.PI;
    grp.add(lugMesh2);

    return grp;
  }

  /* =====================================================================
     BEZEL — octagonal, hand-chamfered
     ===================================================================== */
  _buildBezel() {
    const THREE = this.THREE;
    const g = this.layers.bezel;

    // Octagonal bezel base
    const bezelGeo = new THREE.CylinderGeometry(2.26, 2.35, 0.26, 8, 1, false);
    const bezelMesh = new THREE.Mesh(bezelGeo, this.matCase);
    bezelMesh.rotation.y = Math.PI / 8;
    bezelMesh.position.z = 0.52 + 0.13;
    bezelMesh.rotation.x = Math.PI / 2;
    g.add(bezelMesh);

    // Polished inner bevel ring
    const innerRingGeo = new THREE.TorusGeometry(2.08, 0.06, 10, 48);
    const innerRing = new THREE.Mesh(innerRingGeo, this.matPolished);
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.z = 0.63;
    g.add(innerRing);

    // Outer polished chamfer
    const chamferGeo = new THREE.TorusGeometry(2.32, 0.045, 10, 48);
    const chamfer = new THREE.Mesh(chamferGeo, this.matPolished);
    chamfer.rotation.x = Math.PI / 2;
    chamfer.position.z = 0.63;
    g.add(chamfer);

    // 8 hex screws in the bezel corners
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const sx = Math.cos(angle) * 2.17;
      const sy = Math.sin(angle) * 2.17;

      const screwGrp = new THREE.Group();
      screwGrp.position.set(sx, sy, 0.72);

      // Hex head
      const hexGeo = new THREE.CylinderGeometry(0.10, 0.10, 0.07, 6);
      const hex = new THREE.Mesh(hexGeo, this.matScrew);
      hex.rotation.x = Math.PI / 2;
      screwGrp.add(hex);

      // Slot recess
      const slotGeo = new THREE.BoxGeometry(0.14, 0.022, 0.02);
      const slot = new THREE.Mesh(slotGeo, this.matCase);
      slot.rotation.z = angle;
      slot.position.z = 0.038;
      screwGrp.add(slot);

      g.add(screwGrp);
    }
  }

  /* =====================================================================
     CRYSTAL — domed sapphire
     ===================================================================== */
  _buildCrystal() {
    const THREE = this.THREE;
    const g = this.layers.crystal;

    // Upper dome (sphere cap)
    const domePhi = Math.PI * 0.18; // small cap angle for subtle dome
    const domeGeo = new THREE.SphereGeometry(2.08, 60, 20, 0, Math.PI * 2, 0, domePhi);
    const domeMesh = new THREE.Mesh(domeGeo, this.matCrystal);
    domeMesh.rotation.x = Math.PI / 2;
    // Position so its flat base sits at z=0.65
    domeMesh.position.z = 0.63 + 2.08 * Math.cos(domePhi) * 0.12;
    g.add(domeMesh);

    // Flat crystal base disc (fills the bottom of the dome)
    const baseGeo = new THREE.CircleGeometry(2.07, 60);
    const baseMesh = new THREE.Mesh(baseGeo, this.matCrystal);
    baseMesh.position.z = 0.64;
    g.add(baseMesh);

    // Anti-reflective coating rim glow
    const arGeo = new THREE.RingGeometry(2.00, 2.08, 60);
    const arMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide
    });
    const arMesh = new THREE.Mesh(arGeo, arMat);
    arMesh.position.z = 0.68;
    g.add(arMesh);
  }

  /* =====================================================================
     REHAUT — inner chapter ring with applied markers
     ===================================================================== */
  _buildRehaut() {
    const THREE = this.THREE;
    const g = this.layers.rehaut;

    // Angled inner ring
    const rehautGeo = new THREE.CylinderGeometry(1.97, 2.10, 0.22, 60, 1, true);
    const rehautMesh = new THREE.Mesh(rehautGeo, this.matCase);
    rehautMesh.rotation.x = Math.PI / 2;
    rehautMesh.position.z = 0.56;
    g.add(rehautMesh);

    // Applied 3D hour markers (raised gold indices)
    this.lumeMeshes = [];
    for (let h = 0; h < 12; h++) {
      const angle = (h / 12) * Math.PI * 2 - Math.PI / 2;
      const r = 1.78;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;

      const mGrp = new THREE.Group();
      mGrp.position.set(x, y, 0.52);
      mGrp.rotation.z = angle + Math.PI / 2;

      const isTwelve = h === 0;
      const w = isTwelve ? 0.14 : 0.082;
      const len = isTwelve ? 0.36 : 0.26;

      // Polished metal base
      const baseGeo = new THREE.BoxGeometry(w, len, 0.075);
      const baseMesh = new THREE.Mesh(baseGeo, this.matPolished);
      baseMesh.position.y = isTwelve ? -0.005 : 0;
      mGrp.add(baseMesh);

      // LumiNova insert
      const lumeGeo = new THREE.BoxGeometry(w * 0.55, len * 0.68, 0.028);
      const lumeMesh = new THREE.Mesh(lumeGeo, this.matLume);
      lumeMesh.position.set(0, 0, 0.040);
      mGrp.add(lumeMesh);
      this.lumeMeshes.push(lumeMesh);

      g.add(mGrp);
    }

    // Minute track dots (60 dots, skipping each 5th)
    for (let m = 0; m < 60; m++) {
      if (m % 5 === 0) continue;
      const angle = (m / 60) * Math.PI * 2 - Math.PI / 2;
      const r = 1.91;
      const dotGeo = new THREE.CircleGeometry(0.014, 8);
      const dot = new THREE.Mesh(dotGeo, this.matPolished);
      dot.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0.515);
      g.add(dot);
    }
  }

  /* =====================================================================
     DIAL — sunburst + subdials + tourbillon aperture
     ===================================================================== */
  _buildDial() {
    const THREE = this.THREE;
    const g = this.layers.dial;

    // Main dial disc
    const dialGeo = new THREE.CircleGeometry(1.94, 72);
    const dialMesh = new THREE.Mesh(dialGeo, this.matDial);
    dialMesh.position.z = 0.46;
    g.add(dialMesh);

    // Raised edge ring (chapter ring step)
    const stepGeo = new THREE.TorusGeometry(1.93, 0.038, 8, 72);
    const stepMesh = new THREE.Mesh(stepGeo, this.matPolished);
    stepMesh.rotation.x = Math.PI / 2;
    stepMesh.position.z = 0.47;
    g.add(stepMesh);

    // Guilloché decorative rings
    [1.1, 1.4, 1.65].forEach(r => {
      const rGeo = new THREE.RingGeometry(r, r + 0.018, 72);
      const rMesh = new THREE.Mesh(rGeo, this.matPolished);
      rMesh.position.z = 0.468;
      g.add(rMesh);
    });

    // --- Subdial: 9 o'clock (30-min chrono) ---
    this.sub1Needle = this._makeSubdial(g, -0.90, 0.18, '9h');

    // --- Subdial: 3 o'clock (running seconds / GMT) ---
    this.sub2Needle = this._makeSubdial(g, 0.90, 0.18, '3h');

    // --- Tourbillon aperture: 6 o'clock ---
    const apertureRingGeo = new THREE.RingGeometry(0.60, 0.70, 48);
    const apertureRing = new THREE.Mesh(apertureRingGeo, this.matPolished);
    apertureRing.position.set(0, -0.82, 0.465);
    g.add(apertureRing);

    const apertureGeo = new THREE.CircleGeometry(0.60, 48);
    const apertureMat = new THREE.MeshStandardMaterial({ color: 0x060708, roughness: 0.9 });
    const aperture = new THREE.Mesh(apertureGeo, apertureMat);
    aperture.position.set(0, -0.82, 0.462);
    g.add(aperture);

    // Brand text placeholder (raised plate)
    const plateMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.2 });
    const plateGeo = new THREE.BoxGeometry(0.80, 0.14, 0.018);
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.position.set(0, 0.95, 0.47);
    g.add(plate);

    const subPlateMat = new THREE.MeshStandardMaterial({ color: 0x888ea8, metalness: 0.7, roughness: 0.4 });
    const subPlate = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.09, 0.012), subPlateMat);
    subPlate.position.set(0, 0.72, 0.47);
    g.add(subPlate);
  }

  _makeSubdial(parentGroup, px, py, label) {
    const THREE = this.THREE;

    // Ring
    const ringGeo = new THREE.RingGeometry(0.33, 0.40, 36);
    const ring = new THREE.Mesh(ringGeo, this.matPolished);
    ring.position.set(px, py, 0.465);
    parentGroup.add(ring);

    // Fill
    const fillGeo = new THREE.CircleGeometry(0.33, 36);
    const fillMat = new THREE.MeshStandardMaterial({ color: 0x101215, roughness: 0.5 });
    const fill = new THREE.Mesh(fillGeo, fillMat);
    fill.position.set(px, py, 0.462);
    parentGroup.add(fill);

    // Needle
    const needleGrp = new THREE.Group();
    needleGrp.position.set(px, py, 0.470);

    const nBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.26, 0.018),
      this.matHands
    );
    nBody.position.y = 0.09;
    needleGrp.add(nBody);

    const nCounter = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.08, 0.018),
      this.matHands
    );
    nCounter.position.y = -0.07;
    needleGrp.add(nCounter);

    parentGroup.add(needleGrp);
    return needleGrp;
  }

  /* =====================================================================
     HANDS — Dauphine-style faceted (tapered + ridge)
     ===================================================================== */
  _buildHands() {
    const THREE = this.THREE;
    const g = this.layers.hands;

    const centerZ = 0.50;

    // Center cannon pinion cap
    const capGeo = new THREE.CylinderGeometry(0.11, 0.14, 0.14, 24);
    const cap = new THREE.Mesh(capGeo, this.matPolished);
    cap.rotation.x = Math.PI / 2;
    cap.position.z = centerZ + 0.22;
    g.add(cap);

    // — Hour hand (Dauphine) —
    this.hourHandGroup = new THREE.Group();
    this.hourHandGroup.position.z = centerZ + 0.12;

    const hourPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.055, 0.08),
      new THREE.Vector2(0.075, 0.30),
      new THREE.Vector2(0.055, 0.60),
      new THREE.Vector2(0.012, 0.90),
      new THREE.Vector2(0.0, 0.92)
    ];
    this._addDauphineHand(this.hourHandGroup, hourPts, this.matHands, this.matLume, true);
    g.add(this.hourHandGroup);

    // — Minute hand —
    this.minuteHandGroup = new THREE.Group();
    this.minuteHandGroup.position.z = centerZ + 0.17;

    const minPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.045, 0.06),
      new THREE.Vector2(0.065, 0.28),
      new THREE.Vector2(0.045, 0.80),
      new THREE.Vector2(0.010, 1.30),
      new THREE.Vector2(0.0, 1.32)
    ];
    this._addDauphineHand(this.minuteHandGroup, minPts, this.matHands, this.matLume, true);
    g.add(this.minuteHandGroup);

    // — Second hand (needle + counterweight) —
    this.secondHandGroup = new THREE.Group();
    this.secondHandGroup.position.z = centerZ + 0.22;

    // Long needle
    const secNeedle = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 1.52, 0.014),
      this.matSecond
    );
    secNeedle.position.y = 0.56;
    this.secondHandGroup.add(secNeedle);

    // Counterweight disc
    const cwGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.025, 18);
    const cw = new THREE.Mesh(cwGeo, this.matSecond);
    cw.rotation.x = Math.PI / 2;
    cw.position.y = -0.30;
    this.secondHandGroup.add(cw);

    // Lume tip
    const secTip = new THREE.Mesh(
      new THREE.BoxGeometry(0.030, 0.18, 0.016),
      this.matLume
    );
    secTip.position.y = 1.30;
    this.secondHandGroup.add(secTip);
    this.lumeMeshes.push(secTip);

    g.add(this.secondHandGroup);
  }

  _addDauphineHand(parent, pts2d, metalMat, lumeMat, addLume) {
    const THREE = this.THREE;

    // Extrude the Dauphine shape
    const shape = new THREE.Shape(pts2d);

    // Mirror the right side to left to form the full shape
    const mirroredPts = [...pts2d].reverse().map(p => new THREE.Vector2(-p.x, p.y));
    shape.setFromPoints([...pts2d, ...mirroredPts]);

    const extSettings = {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2
    };

    const handGeo = new THREE.ExtrudeGeometry(shape, extSettings);
    handGeo.translate(0, 0, -0.02);
    const handMesh = new THREE.Mesh(handGeo, metalMat);
    parent.add(handMesh);

    // Lume insert strip on the top face
    if (addLume) {
      const totalLen = pts2d[pts2d.length - 1].y;
      const lumeH = totalLen * 0.56;
      const lumeW = 0.040;
      const lumeGeo = new THREE.BoxGeometry(lumeW, lumeH, 0.012);
      const lumeMesh = new THREE.Mesh(lumeGeo, lumeMat);
      lumeMesh.position.set(0, totalLen * 0.42, 0.034);
      parent.add(lumeMesh);
      this.lumeMeshes.push(lumeMesh);
    }
  }

  /* =====================================================================
     MOVEMENT — tourbillon, gears, balance wheel
     ===================================================================== */
  _buildMovement() {
    const THREE = this.THREE;
    const g = this.layers.movement;

    // Baseplate (skeletonized)
    const basePts = [
      [0.0, -0.46],
      [1.85, -0.46],
      [1.88,  0.0],
      [1.85,  0.46],
      [0.0,   0.46]
    ].map(([x, y]) => new THREE.Vector2(x, y));

    const bpGeo = new THREE.LatheGeometry(basePts, 48);
    const bp = new THREE.Mesh(bpGeo, this.matCase);
    bp.position.z = 0.0;
    g.add(bp);

    // Gear train
    this.gears = [];
    [
      { x: -0.40, y:  0.42, r: 0.40, t: 20, speed:  1.0 },
      { x:  0.38, y:  0.46, r: 0.33, t: 16, speed: -1.4 },
      { x:  0.12, y:  0.08, r: 0.26, t: 14, speed:  2.2 },
      { x: -0.18, y: -0.22, r: 0.34, t: 18, speed: -1.8 }
    ].forEach(d => {
      const grp = this._makeGearWheel(d.r, d.t);
      grp.position.set(d.x, d.y, 0.08);
      g.add(grp);
      this.gears.push({ group: grp, speed: d.speed });
    });

    // Tourbillon cage at 6 o'clock position
    this.tourbillonCage = new THREE.Group();
    this.tourbillonCage.position.set(0, -0.82, 0.10);

    // 3-arm cage in titanium
    for (let arm = 0; arm < 3; arm++) {
      const armAngle = (arm / 3) * Math.PI * 2;
      const armGeo = new THREE.BoxGeometry(0.52, 0.038, 0.030);
      const armMesh = new THREE.Mesh(armGeo, this.matCase);
      armMesh.position.set(Math.cos(armAngle) * 0.24, Math.sin(armAngle) * 0.24, 0);
      armMesh.rotation.z = armAngle;
      this.tourbillonCage.add(armMesh);
    }

    // Balance wheel inside cage
    this.balanceWheel = new THREE.Group();

    const balRimGeo = new THREE.TorusGeometry(0.42, 0.030, 10, 36);
    const balRim = new THREE.Mesh(balRimGeo, this.matBrass);
    this.balanceWheel.add(balRim);

    // 4 crossings (spokes)
    for (let s = 0; s < 4; s++) {
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.025, 0.018),
        this.matBrass
      );
      spoke.rotation.z = (s / 4) * Math.PI;
      this.balanceWheel.add(spoke);
    }

    // Rim regulating weights
    for (let w = 0; w < 6; w++) {
      const wa = (w / 6) * Math.PI * 2;
      const wMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.034, 10),
        this.matPolished
      );
      wMesh.position.set(Math.cos(wa) * 0.42, Math.sin(wa) * 0.42, 0);
      this.balanceWheel.add(wMesh);
    }

    // Blued steel hairspring
    const springPts = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const a = t * Math.PI * 5;
      const r = 0.08 + t * 0.18;
      springPts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0));
    }
    const springGeo = new THREE.BufferGeometry().setFromPoints(springPts);
    const spring = new THREE.Line(springGeo, new THREE.LineBasicMaterial({ color: 0x1e3a8a, linewidth: 1 }));
    this.balanceWheel.add(spring);

    this.tourbillonCage.add(this.balanceWheel);

    // Center jewel
    const cj = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 12), this.matRuby);
    cj.rotation.x = Math.PI / 2;
    this.tourbillonCage.add(cj);

    g.add(this.tourbillonCage);
  }

  _makeGearWheel(radius, teeth) {
    const THREE = this.THREE;
    const grp = new THREE.Group();

    // Main disc
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 0.035, 36),
      this.matBrass
    );
    disc.rotation.x = Math.PI / 2;
    grp.add(disc);

    // Spokes
    for (let s = 0; s < 4; s++) {
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(radius * 1.7, 0.025, 0.040),
        this.matBrass
      );
      spoke.rotation.z = (s / 4) * Math.PI;
      grp.add(spoke);
    }

    // Teeth
    for (let t = 0; t < teeth; t++) {
      const ta = (t / teeth) * Math.PI * 2;
      const tooth = new THREE.Mesh(
        new THREE.BoxGeometry(0.030, 0.07, 0.038),
        this.matBrass
      );
      tooth.position.set(Math.cos(ta) * (radius + 0.035), Math.sin(ta) * (radius + 0.035), 0);
      tooth.rotation.z = ta;
      grp.add(tooth);
    }

    // Center jewel
    const jGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.052, 12);
    const j = new THREE.Mesh(jGeo, this.matRuby);
    j.rotation.x = Math.PI / 2;
    j.position.z = 0.028;
    grp.add(j);

    return grp;
  }

  /* =====================================================================
     ROTOR — 22K gold semicircular oscillating weight
     ===================================================================== */
  _buildRotor() {
    const THREE = this.THREE;
    const g = this.layers.rotor;

    this.rotorGroup = new THREE.Group();
    this.rotorGroup.position.z = -0.28;

    // Semi-circular heavy sector (180°)
    const sectorShape = new THREE.Shape();
    sectorShape.moveTo(0, 0);
    sectorShape.absarc(0, 0, 1.78, 0, Math.PI, false);
    sectorShape.lineTo(0, 0);

    const sectorHole = new THREE.Path();
    sectorHole.absarc(0, 0, 0.62, 0, Math.PI, false);
    sectorShape.holes.push(sectorHole);

    const sectorGeo = new THREE.ShapeGeometry(sectorShape, 48);
    const sector = new THREE.Mesh(sectorGeo, this.matRotor);
    this.rotorGroup.add(sector);

    // Extrude thickness
    const sectorExtGeo = new THREE.ExtrudeGeometry(sectorShape, {
      depth: 0.09, bevelEnabled: false
    });
    const sectorExt = new THREE.Mesh(sectorExtGeo, this.matRotor);
    sectorExt.position.z = -0.045;
    this.rotorGroup.add(sectorExt);

    // Côtes de Genève decorative lines on rotor face
    for (let i = 0; i < 12; i++) {
      const lineGeo = new THREE.BoxGeometry(1.4, 0.015, 0.005);
      const line = new THREE.Mesh(lineGeo, this.matPolished);
      line.position.set(0, 0.5 + i * 0.1, 0.048);
      this.rotorGroup.add(line);
    }

    // Spokes
    for (let s = 0; s < 3; s++) {
      const angle = (s / 3) * Math.PI;
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.045, 0.06),
        this.matRotor
      );
      spoke.rotation.z = angle;
      spoke.position.y = 0.3;
      this.rotorGroup.add(spoke);
    }

    // Ball-bearing hub
    const hubGeo = new THREE.CylinderGeometry(0.30, 0.30, 0.10, 24);
    const hub = new THREE.Mesh(hubGeo, this.matPolished);
    hub.rotation.x = Math.PI / 2;
    this.rotorGroup.add(hub);

    g.add(this.rotorGroup);
  }

  /* =====================================================================
     CASEBACK — exhibition sapphire display back
     ===================================================================== */
  _buildCaseback() {
    const THREE = this.THREE;
    const g = this.layers.caseback;

    // Outer ring
    const ringGeo = new THREE.RingGeometry(1.42, 2.22, 60);
    const ring = new THREE.Mesh(ringGeo, this.matCase);
    ring.position.z = -0.52;
    g.add(ring);

    // Stepped edge
    const stepGeo = new THREE.TorusGeometry(1.80, 0.06, 8, 60);
    const step = new THREE.Mesh(stepGeo, this.matPolished);
    step.rotation.x = Math.PI / 2;
    step.position.z = -0.52;
    g.add(step);

    // Exhibition sapphire glass window
    const backGlassGeo = new THREE.CircleGeometry(1.40, 60);
    const backGlass = new THREE.Mesh(backGlassGeo, this.matCrystal);
    backGlass.position.z = -0.50;
    g.add(backGlass);

    // Engraving groove ring
    const engGeo = new THREE.TorusGeometry(1.95, 0.025, 6, 60);
    const eng = new THREE.Mesh(engGeo, this.matPolished);
    eng.rotation.x = Math.PI / 2;
    eng.position.z = -0.54;
    g.add(eng);
  }

  /* =====================================================================
     STRAP — leather band with stitching detail
     ===================================================================== */
  _buildStrap() {
    const THREE = this.THREE;
    const g = this.layers.strap;

    ['top', 'bottom'].forEach((side, si) => {
      const dirZ = side === 'top' ? 1 : -1;

      // Main strap body — curved to follow wrist
      const pts = [];
      const segments = 10;
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const arcAngle = (t - 0.5) * 1.2; // arc curvature
        const z = dirZ * (0.52 + 0.05 + t * 2.5 + Math.sin(t * Math.PI) * 0.4);
        const y = dirZ * Math.cos(arcAngle) * 1.5 - dirZ * 1.5;
        pts.push(new THREE.Vector2(z, y));
      }

      // Use box segments for strap links instead of a path (simpler for leather)
      for (let i = 0; i <= 5; i++) {
        const frac = i / 5;
        const zPos = dirZ * (0.60 + frac * 2.6);
        const yPos = -dirZ * (2.2 + frac * 1.0);

        const strapSeg = new THREE.Mesh(
          new THREE.BoxGeometry(1.80, 0.52 - frac * 0.08, 0.14),
          this.matStrap
        );
        strapSeg.position.set(0, yPos, zPos);
        strapSeg.rotation.x = -dirZ * frac * 0.22;
        g.add(strapSeg);

        // Stitching line (each segment)
        if (i < 5) {
          const stitchGeo = new THREE.BoxGeometry(1.50, 0.010, 0.012);
          const stitchMat = new THREE.MeshStandardMaterial({ color: 0xf5c060, roughness: 0.9 });
          const stitch = new THREE.Mesh(stitchGeo, stitchMat);
          stitch.position.set(0, yPos + dirZ * 0.19, zPos + dirZ * 0.072);
          g.add(stitch);
        }
      }

      // Lug-end keeper (metal bar connecting strap to case)
      const keeperGeo = new THREE.CylinderGeometry(0.09, 0.09, 1.95, 16);
      const keeper = new THREE.Mesh(keeperGeo, this.matPolished);
      keeper.position.set(0, dirZ * -2.22, dirZ * 0.59);
      keeper.rotation.z = Math.PI / 2;
      g.add(keeper);
    });
  }

  /* =====================================================================
     PUBLIC API
     ===================================================================== */
  setExplodedProgress(p) { this.targetExplodedProgress = Math.max(0, Math.min(1, p)); }
  toggleExploded() {
    this.targetExplodedProgress = this.targetExplodedProgress > 0.5 ? 0 : 1;
    return this.targetExplodedProgress > 0.5;
  }

  setLumeMode(active) { this.isLumeActive = active; }

  applyTheme(key) {
    if (!this.themes[key]) return;
    this.currentThemeKey = key;
    const t = this.themes[key];
    this.matCase.color.setHex(t.metal);
    this.matCase.metalness = t.metalness;
    this.matCase.roughness = t.roughness;
    this.matPolished.color.setHex(t.metal);
    this.matHands.color.setHex(t.metal);
    this.matDial.color.setHex(t.dial);
    this.matDial.map = this._makeSunburstTexture(t.dial);
    this.matDial.map.needsUpdate = true;
    this.matStrap.color.setHex(t.strap);
    if (window.watchAudio) window.watchAudio.playWindingClick();
  }

  setDialColor(hex) { this.matDial.color.setHex(hex); this.matDial.map = this._makeSunburstTexture(hex); this.matDial.map.needsUpdate = true; }
  setStrapColor(hex) { this.matStrap.color.setHex(hex); }
  setLumeColor(hex) { this.matLume.emissive.setHex(hex); }

  startChronograph() { if (!this.chronoRunning) { this.chronoRunning = true; this.chronoStartTime = performance.now() - this.chronoElapsed; } }
  stopChronograph() { if (this.chronoRunning) { this.chronoRunning = false; this.chronoElapsed = performance.now() - this.chronoStartTime; } }
  resetChronograph() { this.chronoRunning = false; this.chronoElapsed = 0; if (this.sub1Needle) this.sub1Needle.rotation.z = 0; if (this.sub2Needle) this.sub2Needle.rotation.z = 0; }

  /* =====================================================================
     PER-FRAME UPDATE
     ===================================================================== */
  update(delta, mouseX = 0, mouseY = 0) {
    const TAU = Math.PI * 2;

    // 1. Exploded view interpolation
    this.currentExplodedProgress += (this.targetExplodedProgress - this.currentExplodedProgress) * Math.min(delta * 5.0, 1);
    for (const [key, grp] of Object.entries(this.layers)) {
      grp.position.z = (this.explodedOffsets[key] || 0) * this.currentExplodedProgress;
    }

    // 2. Clock hands — real local time
    const now = new Date();
    const h = now.getHours() % 12;
    const m = now.getMinutes();
    const s = now.getSeconds();
    const ms = now.getMilliseconds();

    const smoothS = s + ms / 1000;           // sweeping seconds
    const smoothM = m + smoothS / 60;
    const smoothH = h + smoothM / 60;

    if (this.secondHandGroup) this.secondHandGroup.rotation.z = -(smoothS / 60) * TAU;
    if (this.minuteHandGroup) this.minuteHandGroup.rotation.z = -(smoothM / 60) * TAU;
    if (this.hourHandGroup)   this.hourHandGroup.rotation.z   = -(smoothH / 12) * TAU;

    // 3. Tourbillon — 1 RPM (Math.PI*2 / 60 rad/sec)
    this.tourbillonAngle += delta * (TAU / 60);
    if (this.tourbillonCage) this.tourbillonCage.rotation.z = this.tourbillonAngle;

    // 4. Balance wheel — 4 Hz beat (±126° swing, alternating)
    this.balanceAngle += delta * TAU * 4 * this.balanceDir;
    if (Math.abs(this.balanceAngle) > 2.20) {
      this.balanceDir *= -1;
      this.balanceAngle = Math.sign(this.balanceAngle) * 2.20;
    }
    if (this.balanceWheel) this.balanceWheel.rotation.z = this.balanceAngle;

    // 5. Gear train
    if (this.gears) {
      this.gears.forEach(g => { g.group.rotation.z += delta * g.speed * 1.8; });
    }

    // 6. Oscillating rotor physics
    const rotorTarget = mouseX * 2.2 + Math.sin(performance.now() * 0.0008) * 0.4;
    this.rotorVelocity += (rotorTarget - this.rotorAngle) * delta * 3.5;
    this.rotorVelocity *= 0.93;
    this.rotorAngle += this.rotorVelocity * delta;
    if (this.rotorGroup) this.rotorGroup.rotation.z = this.rotorAngle;

    // 7. Chronograph subdial needles
    if (this.chronoRunning) {
      const curTime = (performance.now() - this.chronoStartTime) / 1000;
      if (this.sub1Needle) this.sub1Needle.rotation.z = -(curTime / 1800) * TAU;
      if (this.sub2Needle) this.sub2Needle.rotation.z = -(curTime / 60) * TAU;
    }

    // 8. Super-LumiNova glow
    const lumTarget = this.isLumeActive ? 2.8 : 0.08;
    this.lumeIntensity += (lumTarget - this.lumeIntensity) * Math.min(delta * 3.5, 1);
    this.matLume.emissiveIntensity = this.lumeIntensity;
  }
}

window.LuxuryWatchModel = LuxuryWatchModel;
