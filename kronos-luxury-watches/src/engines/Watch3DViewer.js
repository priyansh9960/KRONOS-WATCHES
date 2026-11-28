import * as THREE from 'three';

/**
 * KRONOS × ATELIER — Photorealistic 3D Interactive Watch Viewer (Three.js r152)
 * Supports all 7 Jacob & Co.-inspired complications, 8 metals (including Sapphire Crystal cases),
 * 8 bezels (including Baguette Diamond/Rainbow/Ruby/Emerald), and 360° drag-to-orbit.
 */

class Watch3DViewer {
  constructor(containerEl, initialConfig = {}) {
    this.container = containerEl;
    this.THREE = THREE;
    if (!this.container || !this.THREE) {
      throw new Error('Watch3DViewer requires a valid container and Three.js');
    }
    if (!Watch3DViewer.isWebGLAvailable()) {
      throw new Error('WebGL is not supported on this device');
    }

    this.config = {
      complication: initialConfig.complication || 'tourbillon',
      metal: initialConfig.metal || 'roseGold',
      bezel: initialConfig.bezel || 'octagonal',
      dial: initialConfig.dial || 'black',
      handStyle: initialConfig.handStyle || 'dauphine',
      strap: initialConfig.strap || 'leather',
      accentColor: initialConfig.accentColor || '#d4af37',
      lume: initialConfig.lume || '#00f3c8',
      lumeOn: Boolean(initialConfig.lumeOn),
      engraving: initialConfig.engraving || 'KRONOS • NO. 089'
    };

    this.chrono = { running: false, startTime: 0, elapsed: 0 };

    this.isMobile = /iPhone|iPad|Android/i.test(navigator.userAgent);
    this.isDragging = false;
    this.prevPointer = { x: 0, y: 0 };
    this.rotTarget = { x: -0.22, y: 0.34 };
    this.rotCurrent = { x: -0.22, y: 0.34 };
    this.rotVelocity = { x: 0, y: 0 };
    this.autoIdle = true;
    this.camDistTarget = 8.4;
    this.camDistCurrent = 8.4;
    this.camLookTarget = new this.THREE.Vector3(0, 0, 0);
    this.camLookCurrent = new this.THREE.Vector3(0, 0, 0);
    this.explodedTarget = 0;
    this.explodedCurrent = 0;
    this.rotorAngle = 0.6;
    this.rotorVel = 0;
    this.lumeIntensity = this.config.lumeOn ? 2.4 : 0.05;

    this._animFrame = null;
    this._disposed = false;
    this.clock = new this.THREE.Clock();

    this._initScene();
    this._initEnvironment();
    this._initLights();
    this._initMaterials();
    this._buildWatch();
    this._bindEvents();
    this._applyAllConfig();
    this._animate();
  }

  static isWebGLAvailable() {
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch {
      return false;
    }
  }

  _initScene() {
    const THREE = this.THREE;
    const w = this.container.clientWidth || 500;
    const h = this.container.clientHeight || 500;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
    this.camera.position.set(0, 0, this.camDistCurrent);

    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 2));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;
    if ('outputColorSpace' in this.renderer) this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    else this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = this.renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.cursor = 'grab';

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.stop();
      this.container.dispatchEvent(new CustomEvent('kronos:webgllost'));
    });

    this.container.innerHTML = '';
    this.container.appendChild(canvas);
  }

  _initEnvironment() {
    const THREE = this.THREE;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0c0e14);

    const box1 = new THREE.Mesh(new THREE.PlaneGeometry(18, 8), new THREE.MeshBasicMaterial({ color: 0xfff6e8, side: THREE.DoubleSide }));
    box1.position.set(0, 10, 4);
    box1.rotation.x = Math.PI / 2.2;
    envScene.add(box1);

    const stripL = new THREE.Mesh(new THREE.PlaneGeometry(4, 18), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }));
    stripL.position.set(-11, 2, 5);
    stripL.rotation.y = Math.PI / 3;
    envScene.add(stripL);

    const stripR = new THREE.Mesh(new THREE.PlaneGeometry(5, 16), new THREE.MeshBasicMaterial({ color: 0xbfd8ff, side: THREE.DoubleSide }));
    stripR.position.set(11, -1, 4);
    stripR.rotation.y = -Math.PI / 3;
    envScene.add(stripR);

    const rt = pmrem.fromScene(envScene, 0.03);
    this.envRenderTarget = rt;
    this.scene.environment = rt.texture;
    pmrem.dispose();
  }

  _initLights() {
    const THREE = this.THREE;
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
    this.scene.add(this.ambientLight);

    this.keyLight = new THREE.DirectionalLight(0xfff4e0, 2.4);
    this.keyLight.position.set(4.5, 6.0, 7.0);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight(0xcbe2ff, 1.3);
    this.fillLight.position.set(-5.5, 1.5, 5.0);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.DirectionalLight(0xffe6cc, 2.6);
    this.rimLight.position.set(1.0, -4.5, -5.5);
    this.scene.add(this.rimLight);

    this.nightLight = new THREE.PointLight(0x00f3c8, 0, 9);
    this.nightLight.position.set(0, 0, 3.2);
    this.scene.add(this.nightLight);
  }

  _initMaterials() {
    const THREE = this.THREE;

    this.metalThemes = {
      roseGold:        { color: 0xdca077, metalness: 0.96, roughness: 0.22, trans: false },
      yellowGold:      { color: 0xe8c252, metalness: 0.97, roughness: 0.18, trans: false },
      titanium:        { color: 0x9aa4b2, metalness: 0.90, roughness: 0.30, trans: false },
      forgedCarbon:    { color: 0x26292f, metalness: 0.25, roughness: 0.58, trans: false },
      blackDLC:        { color: 0x181a20, metalness: 0.72, roughness: 0.34, trans: false },
      platinum:        { color: 0xeaf1f8, metalness: 0.98, roughness: 0.14, trans: false },
      sapphireClear:   { color: 0xbde4ff, metalness: 0.05, roughness: 0.04, trans: true },
      emeraldSapphire: { color: 0x1ca66b, metalness: 0.05, roughness: 0.06, trans: true }
    };

    this.strapThemes = {
      leather:  { color: 0x4f2311, roughness: 0.65, metalness: 0.05, isRubber: false },
      black:    { color: 0x181a20, roughness: 0.68, metalness: 0.05, isRubber: false },
      blue:     { color: 0x13274a, roughness: 0.65, metalness: 0.05, isRubber: false },
      green:    { color: 0x0d3b25, roughness: 0.65, metalness: 0.05, isRubber: false },
      red:      { color: 0x630b1a, roughness: 0.65, metalness: 0.05, isRubber: false },
      bracelet: { color: 0xdca077, roughness: 0.26, metalness: 0.92, isRubber: false },
      rubber:   { color: 0x181a1e, roughness: 0.85, metalness: 0.02, isRubber: true },
      orange:   { color: 0xd95114, roughness: 0.80, metalness: 0.04, isRubber: true }
    };

    this.brushBumpTex = this._makeBrushedTexture();
    this.carbonMapTex = this._makeCarbonTexture();
    this.leatherTex = this._makeLeatherTexture();

    this.materials = {
      caseBrushed: new THREE.MeshPhysicalMaterial({
        color: 0xdca077, metalness: 0.96, roughness: 0.24,
        bumpMap: this.brushBumpTex, bumpScale: 0.008,
        clearcoat: 0.45, clearcoatRoughness: 0.16, envMapIntensity: 1.65
      }),
      casePolished: new THREE.MeshPhysicalMaterial({
        color: 0xdca077, metalness: 0.99, roughness: 0.06,
        clearcoat: 1.0, clearcoatRoughness: 0.04, envMapIntensity: 2.2
      }),
      screwMetal: new THREE.MeshStandardMaterial({ color: 0xe8eef5, metalness: 0.96, roughness: 0.14 }),
      ceramicBezel: new THREE.MeshPhysicalMaterial({ color: 0x12141a, metalness: 0.1, roughness: 0.12, clearcoat: 1.0 }),
      sapphire: new THREE.MeshPhysicalMaterial({
        color: 0xdbf0ff, metalness: 0.0, roughness: 0.02,
        transmission: 0.92, transparent: true, opacity: 0.32,
        ior: 1.77, reflectivity: 0.92, clearcoat: 1.0, depthWrite: false
      }),
      dialPlate: new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.35, roughness: 0.42 }),
      casebackPlate: new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.72, roughness: 0.28 }),
      movementPlate: new THREE.MeshStandardMaterial({ color: 0x1a1d24, metalness: 0.85, roughness: 0.35 }),
      brassGear: new THREE.MeshStandardMaterial({ color: 0xd9b343, metalness: 0.92, roughness: 0.22 }),
      rotorGold: new THREE.MeshPhysicalMaterial({ color: 0xdcb448, metalness: 0.96, roughness: 0.18, clearcoat: 0.75 }),
      ruby: new THREE.MeshPhysicalMaterial({ color: 0xd10d44, transmission: 0.65, transparent: true, opacity: 0.92, roughness: 0.08, ior: 1.76 }),
      secondRed: new THREE.MeshStandardMaterial({ color: 0xe02430, metalness: 0.5, roughness: 0.32 }),
      accentMetal: new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.85, roughness: 0.22 }),
      lume: new THREE.MeshStandardMaterial({ color: 0xe6f5ec, emissive: 0x00f3c8, emissiveIntensity: 0.05, roughness: 0.4 }),
      strap: new THREE.MeshStandardMaterial({ color: 0x4f2311, roughness: 0.65, metalness: 0.05, map: this.leatherTex, bumpMap: this.leatherTex, bumpScale: 0.015 })
    };
  }

  _makeBrushedTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const v = 110 + Math.floor(Math.random() * 40);
      ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(0, y, 256, 1);
    }
    const tex = new this.THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = this.THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  _makeCarbonTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#181a1f'; ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 320; i++) {
      ctx.save(); ctx.translate(Math.random() * 256, Math.random() * 256); ctx.rotate(Math.random() * Math.PI);
      const v = 24 + Math.floor(Math.random() * 48);
      ctx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.7)`;
      ctx.fillRect(-10, -4, 14 + Math.random() * 14, 4 + Math.random() * 5);
      ctx.restore();
    }
    const tex = new this.THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = this.THREE.RepeatWrapping;
    return tex;
  }

  _makeLeatherTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#d4d4d4'; ctx.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 6; row++) {
      const y = row * (256 / 6);
      ctx.fillStyle = '#606060'; ctx.fillRect(0, y, 256, 4);
      for (let col = 0; col < 3; col++) {
        ctx.fillRect(col * (256 / 3) + (row % 2 ? 12 : 0), y, 3, 256 / 6);
      }
    }
    const tex = new this.THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = this.THREE.RepeatWrapping;
    tex.repeat.set(1, 2);
    return tex;
  }

  _buildWatch() {
    const THREE = this.THREE;
    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.layers = {
      crystal:  new THREE.Group(),
      bezel:    new THREE.Group(),
      rehaut:   new THREE.Group(),
      hands:    new THREE.Group(),
      dial:     new THREE.Group(),
      movement: new THREE.Group(),
      caseBody: new THREE.Group(),
      rotor:    new THREE.Group(),
      caseback: new THREE.Group(),
      strap:    new THREE.Group()
    };

    this.explodedOffsets = {
      crystal: 2.2, bezel: 1.6, rehaut: 1.15, hands: 0.78, dial: 0.42,
      movement: 0.12, caseBody: 0.0, rotor: -0.85, caseback: -1.45, strap: -0.08
    };

    Object.values(this.layers).forEach((g) => this.root.add(g));

    this._buildCaseAndLugs();
    this._buildBezelVariants();
    this._buildCrystal();
    this._buildRehautAndMarkers();
    this._buildDialAndComplications();
    this._buildHandsVariants();
    this._buildRotor();
    this._buildCaseback();
    this._buildStraps();
  }

  _buildCaseAndLugs() {
    const THREE = this.THREE;
    const g = this.layers.caseBody;

    const profile = [
      new THREE.Vector2(1.55, -0.34), new THREE.Vector2(1.94, -0.32), new THREE.Vector2(2.08, -0.22),
      new THREE.Vector2(2.12, 0.00), new THREE.Vector2(2.08, 0.22), new THREE.Vector2(1.98, 0.30),
      new THREE.Vector2(1.70, 0.30), new THREE.Vector2(1.68, -0.30), new THREE.Vector2(1.55, -0.34)
    ];
    const caseGeo = new THREE.LatheGeometry(profile, 72);
    caseGeo.rotateX(Math.PI / 2);
    const caseMesh = new THREE.Mesh(caseGeo, this.materials.caseBrushed);
    caseMesh.castShadow = true;
    g.add(caseMesh);

    [-0.22, 0.22].forEach((zOff) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.08, 0.032, 12, 72), this.materials.casePolished);
      ring.position.z = zOff;
      g.add(ring);
    });

    [-1, 1].forEach((dirY) => {
      const lugShape = new THREE.Shape();
      lugShape.moveTo(-1.38, dirY * 1.48);
      lugShape.lineTo(-1.04, dirY * 2.48);
      lugShape.lineTo(1.04, dirY * 2.48);
      lugShape.lineTo(1.38, dirY * 1.48);
      lugShape.closePath();

      const hole = new THREE.Path();
      hole.moveTo(-0.88, dirY * 1.85);
      hole.lineTo(-0.88, dirY * 2.52);
      hole.lineTo(0.88, dirY * 2.52);
      hole.lineTo(0.88, dirY * 1.85);
      hole.closePath();
      lugShape.holes.push(hole);

      const lugGeo = new THREE.ExtrudeGeometry(lugShape, { depth: 0.44, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.035, bevelSegments: 2 });
      lugGeo.translate(0, 0, -0.22);
      const lugMesh = new THREE.Mesh(lugGeo, this.materials.caseBrushed);
      lugMesh.rotation.x = dirY * 0.07;
      lugMesh.position.z = -0.04;
      g.add(lugMesh);

      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.82, 16), this.materials.screwMetal);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, dirY * 2.26, -0.08);
      g.add(bar);
    });

    const crownGroup = new THREE.Group();
    crownGroup.position.set(2.12, 0, 0);
    crownGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.78, 0.34), this.materials.caseBrushed));

    const crownBody = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.24, 24), this.materials.caseBrushed);
    crownBody.rotation.z = -Math.PI / 2;
    crownBody.position.x = 0.16;
    crownGroup.add(crownBody);

    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const flute = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.028, 0.028), this.materials.casePolished);
      flute.position.set(0.16, Math.cos(a) * 0.25, Math.sin(a) * 0.25);
      flute.rotation.x = a;
      crownGroup.add(flute);
    }

    const crownCap = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.24, 0.04, 24), this.materials.casePolished);
    crownCap.rotation.z = -Math.PI / 2;
    crownCap.position.x = 0.28;
    crownGroup.add(crownCap);
    g.add(crownGroup);

    [-0.45, 0.45].forEach((ang) => {
      const pGrp = new THREE.Group();
      pGrp.position.set(Math.cos(ang) * 2.12, Math.sin(ang) * 2.12, 0);
      pGrp.rotation.z = ang;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.16, 16), this.materials.casePolished);
      cap.rotation.z = -Math.PI / 2;
      cap.position.x = 0.09;
      pGrp.add(cap);
      g.add(pGrp);
    });
  }

  _buildBezelVariants() {
    const THREE = this.THREE;
    const g = this.layers.bezel;
    this.bezelGroups = {};

    // 1. Octagonal Royal Bezel
    const octGrp = new THREE.Group();
    const octShape = new THREE.Shape();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const x = Math.cos(a) * 2.06, y = Math.sin(a) * 2.06;
      if (i === 0) octShape.moveTo(x, y); else octShape.lineTo(x, y);
    }
    octShape.closePath();
    const octHole = new THREE.Path();
    octHole.absarc(0, 0, 1.66, 0, Math.PI * 2, true);
    octShape.holes.push(octHole);

    const octMesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(octShape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 2 }),
      this.materials.caseBrushed
    );
    octMesh.position.z = 0.25;
    octGrp.add(octMesh);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 6), this.materials.screwMetal);
      hex.rotation.x = Math.PI / 2;
      hex.position.set(Math.cos(a) * 1.85, Math.sin(a) * 1.85, 0.415);
      octGrp.add(hex);
    }
    this.bezelGroups.octagonal = octGrp;
    g.add(octGrp);

    // 2. Fluted Dress Bezel
    const flutedGrp = new THREE.Group();
    const ringBase = new THREE.Mesh(new THREE.TorusGeometry(1.83, 0.16, 16, 64), this.materials.casePolished);
    ringBase.scale.z = 0.55;
    ringBase.position.z = 0.32;
    flutedGrp.add(ringBase);
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.06), this.materials.casePolished);
      ridge.position.set(Math.cos(a) * 1.83, Math.sin(a) * 1.83, 0.39);
      ridge.rotation.z = a;
      flutedGrp.add(ridge);
    }
    this.bezelGroups.fluted = flutedGrp;
    g.add(flutedGrp);

    // 3. Tachymeter Ceramic Bezel
    const tachyGrp = new THREE.Group();
    const tachyRing = new THREE.Mesh(
      new THREE.RingGeometry(1.66, 2.02, 64),
      new THREE.MeshPhysicalMaterial({ map: this._makeTachymeterTexture(), roughness: 0.14, clearcoat: 1.0 })
    );
    tachyRing.position.z = 0.405;
    tachyGrp.add(tachyRing);
    const tachySide = new THREE.Mesh(new THREE.CylinderGeometry(2.02, 2.02, 0.14, 64, 1, true), this.materials.ceramicBezel);
    tachySide.rotation.x = Math.PI / 2;
    tachySide.position.z = 0.33;
    tachyGrp.add(tachySide);
    this.bezelGroups.tachymeter = tachyGrp;
    g.add(tachyGrp);

    // 4. Smooth Polished Bezel
    const smoothGrp = new THREE.Group();
    const smoothMesh = new THREE.Mesh(new THREE.TorusGeometry(1.83, 0.17, 24, 72), this.materials.casePolished);
    smoothMesh.scale.z = 0.6;
    smoothMesh.position.z = 0.32;
    smoothGrp.add(smoothMesh);
    this.bezelGroups.smooth = smoothGrp;
    g.add(smoothGrp);

    // 5-8. Jacob & Co. Baguette Gem Bezels (Diamond, Rainbow, Ruby, Emerald)
    const buildBaguetteBezel = (kind) => {
      const grp = new THREE.Group();
      const base = new THREE.Mesh(new THREE.TorusGeometry(1.83, 0.16, 16, 64), this.materials.casePolished);
      base.scale.z = 0.52;
      base.position.z = 0.31;
      grp.add(base);

      const count = 32;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        let colorHex = 0xf4f9ff;
        if (kind === 'rainbow') colorHex = new THREE.Color().setHSL(i / count, 0.92, 0.55).getHex();
        else if (kind === 'ruby') colorHex = 0xd90b38;
        else if (kind === 'emerald') colorHex = 0x0aa65b;

        const gemMat = new THREE.MeshPhysicalMaterial({
          color: colorHex, metalness: 0.15, roughness: 0.04,
          clearcoat: 1.0, reflectivity: 1.0, ior: 2.35, envMapIntensity: 2.8
        });
        const gem = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.09), gemMat);
        gem.position.set(Math.cos(a) * 1.84, Math.sin(a) * 1.84, 0.39);
        gem.rotation.z = a;
        grp.add(gem);
      }
      return grp;
    };

    ['baguetteDiamond', 'baguetteRainbow', 'baguetteRuby', 'baguetteEmerald'].forEach((k) => {
      const kind = k.replace('baguette', '').toLowerCase();
      this.bezelGroups[k] = buildBaguetteBezel(kind);
      g.add(this.bezelGroups[k]);
    });
  }

  _makeTachymeterTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 1024;
    const ctx = c.getContext('2d');
    const cx = 512, cy = 512;
    ctx.fillStyle = '#12141a'; ctx.fillRect(0, 0, 1024, 1024);
    const marks = [[60, 0], [70, 305], [80, 267], [90, 237], [100, 213], [120, 178], [150, 142], [200, 107], [300, 71], [400, 53]];
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold 26px Montserrat, sans-serif'; ctx.fillStyle = '#ead8b1';
    marks.forEach(([num, deg]) => {
      const rad = ((deg - 90) * Math.PI) / 180;
      ctx.save(); ctx.translate(cx + Math.cos(rad) * 462, cy + Math.sin(rad) * 462); ctx.rotate(rad + Math.PI / 2);
      ctx.fillText(String(num), 0, 0); ctx.restore();
    });
    return new this.THREE.CanvasTexture(c);
  }

  _buildCrystal() {
    const THREE = this.THREE;
    const g = this.layers.crystal;
    const domeGeo = new THREE.SphereGeometry(1.66, 64, 24, 0, Math.PI * 2, 0, Math.PI * 0.25);
    domeGeo.rotateX(Math.PI / 2);
    domeGeo.scale(1, 1, 0.22);
    const dome = new THREE.Mesh(domeGeo, this.materials.sapphire);
    dome.position.z = 0.28;
    g.add(dome);
  }

  _buildRehautAndMarkers() {
    const THREE = this.THREE;
    const g = this.layers.rehaut;
    const rehaut = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.56, 0.16, 64, 1, true), this.materials.caseBrushed);
    rehaut.rotation.x = Math.PI / 2;
    rehaut.position.z = 0.22;
    g.add(rehaut);

    for (let h = 0; h < 12; h++) {
      if (h === 6) continue;
      const angle = (h / 12) * Math.PI * 2;
      const mGrp = new THREE.Group();
      mGrp.position.set(Math.sin(angle) * 1.24, Math.cos(angle) * 1.24, 0.16);
      mGrp.rotation.z = -angle;
      const w = h === 0 ? 0.08 : 0.055;
      const len = h === 0 ? 0.22 : 0.18;
      const base = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.045), this.materials.casePolished);
      const lume = new THREE.Mesh(new THREE.BoxGeometry(w * 0.56, len * 0.78, 0.015), this.materials.lume);
      lume.position.z = 0.025;
      mGrp.add(base, lume);
      g.add(mGrp);
    }
  }

  _buildDialAndComplications() {
    const THREE = this.THREE;
    const dg = this.layers.dial;
    const mg = this.layers.movement;

    this.dialCanvas = document.createElement('canvas');
    this.dialCanvas.width = this.dialCanvas.height = 1024;
    this.dialTexture = new THREE.CanvasTexture(this.dialCanvas);
    if ('colorSpace' in this.dialTexture) this.dialTexture.colorSpace = THREE.SRGBColorSpace;
    this.materials.dialPlate.map = this.dialTexture;

    const dialMesh = new THREE.Mesh(new THREE.CircleGeometry(1.62, 72), this.materials.dialPlate);
    dialMesh.position.z = 0.13;
    dialMesh.receiveShadow = true;
    dg.add(dialMesh);

    const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.58, 0.12, 48), this.materials.movementPlate);
    basePlate.rotation.x = Math.PI / 2;
    mg.add(basePlate);

    this.gears3D = [];
    [{ x: -0.45, y: 0.45, r: 0.36, s: 0.45 }, { x: 0.45, y: 0.42, r: 0.30, s: -0.55 }].forEach((d) => {
      const gGrp = new THREE.Group();
      gGrp.position.set(d.x, d.y, 0.09);
      gGrp.add(new THREE.Mesh(new THREE.TorusGeometry(d.r, 0.035, 8, 28), this.materials.brassGear));
      gGrp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 16), this.materials.ruby).rotateX(Math.PI / 2));
      mg.add(gGrp);
      this.gears3D.push({ group: gGrp, speed: d.s });
    });

    // Standard 6 o'clock Flying Tourbillon
    this.tourbillonCage3D = new THREE.Group();
    this.tourbillonCage3D.position.set(0, -0.78, 0.138);
    this.tourbillonCage3D.add(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.032, 16, 48), this.materials.casePolished));
    this.tourbillonCage3D.add(new THREE.Mesh(new THREE.CircleGeometry(0.40, 48), this.materials.movementPlate));

    this.balanceWheel3D = new THREE.Group();
    this.balanceWheel3D.add(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.024, 12, 36), this.materials.brassGear));
    for (let arm = 0; arm < 3; arm++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.026, 0.022), this.materials.screwMetal);
      const a = (arm / 3) * Math.PI * 2;
      bar.position.set(Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.02);
      bar.rotation.z = a;
      this.tourbillonCage3D.add(bar);
    }
    this.tourbillonCage3D.add(this.balanceWheel3D);
    mg.add(this.tourbillonCage3D);

    // ── Jacob & Co. 3D Complication Groups ────────────────────────
    this.compGroups = {};

    // 1. Astronomia 4-Arm 3D Carousel
    const astroGrp = new THREE.Group();
    astroGrp.position.z = 0.18;
    for (let i = 0; i < 4; i++) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.85, 0.04), this.materials.casePolished);
      const a = (i * Math.PI) / 2;
      arm.position.set(Math.sin(a) * 0.42, Math.cos(a) * 0.42, 0);
      arm.rotation.z = -a;
      astroGrp.add(arm);
    }
    this.astroGlobe3D = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 24, 24),
      new THREE.MeshPhysicalMaterial({ color: 0x1e75d6, metalness: 0.25, roughness: 0.18, clearcoat: 1.0 })
    );
    this.astroGlobe3D.position.set(0, 0.84, 0.06);
    astroGrp.add(this.astroGlobe3D);

    this.astroGem3D = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.24, 1),
      new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, metalness: 0.1, roughness: 0.04, clearcoat: 1.0, flatShading: true })
    );
    this.astroGem3D.position.set(0.84, 0, 0.06);
    astroGrp.add(this.astroGem3D);
    this.compGroups.astronomia = astroGrp;
    mg.add(astroGrp);

    // 2. Bugatti W16 Animated 3D Engine Block + Pistons
    const bugattiGrp = new THREE.Group();
    bugattiGrp.position.z = 0.16;
    const engFrame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.72, 0.05), this.materials.movementPlate);
    engFrame.position.set(0, 0.56, -0.02);
    bugattiGrp.add(engFrame);
    this.pistons3D = [];
    for (let i = 0; i < 8; i++) {
      const px = -0.56 + (i * 1.12) / 7;
      const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.14, 12), this.materials.screwMetal);
      piston.position.set(px, 0.58, 0.03);
      bugattiGrp.add(piston);
      this.pistons3D.push({ mesh: piston, phase: i * 0.85 });
    }
    this.compGroups.bugatti = bugattiGrp;
    mg.add(bugattiGrp);

    // 3. Epic X 3D Sculpted X-Bridges
    const epicGrp = new THREE.Group();
    epicGrp.position.z = 0.16;
    [Math.PI / 4, -Math.PI / 4].forEach((ang) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.75, 0.05), this.materials.casePolished);
      bar.rotation.z = ang;
      epicGrp.add(bar);
    });
    const neoralithe = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.055, 12, 64), this.materials.accentMetal);
    neoralithe.position.z = 0.01;
    epicGrp.add(neoralithe);
    this.compGroups.epicx = epicGrp;
    mg.add(epicGrp);

    // 4. Casino 3D Rotating Roulette Wheel + Orbiting Ball
    const casinoGrp = new THREE.Group();
    casinoGrp.position.z = 0.15;
    this.rouletteTurret3D = new THREE.Group();
    for (let s = 0; s < 4; s++) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.65, 0.05), this.materials.brassGear);
      sp.rotation.z = (s * Math.PI) / 2;
      this.rouletteTurret3D.add(sp);
    }
    casinoGrp.add(this.rouletteTurret3D);
    this.rouletteBall3D = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), this.materials.screwMetal);
    this.rouletteBall3D.position.set(1.22, 0, 0.03);
    casinoGrp.add(this.rouletteBall3D);
    this.compGroups.casino = casinoGrp;
    mg.add(casinoGrp);
  }

  _buildHandsVariants() {
    const THREE = this.THREE;
    const g = this.layers.hands;
    const makeHandMesh = (length, baseW, style) => {
      const shape = new THREE.Shape();
      const tail = -length * 0.18;
      shape.moveTo(0, tail);
      if (style === 'feuille') {
        shape.quadraticCurveTo(baseW * 1.1, length * 0.35, 0, length);
        shape.quadraticCurveTo(-baseW * 1.1, length * 0.35, 0, tail);
      } else if (style === 'sword') {
        shape.lineTo(baseW * 0.65, 0);
        shape.lineTo(baseW * 0.72, length * 0.72);
        shape.lineTo(0, length);
        shape.lineTo(-baseW * 0.72, length * 0.72);
        shape.lineTo(-baseW * 0.65, 0);
      } else {
        shape.lineTo(baseW, 0);
        shape.lineTo(baseW * 0.25, length * 0.92);
        shape.lineTo(0, length);
        shape.lineTo(-baseW * 0.25, length * 0.92);
        shape.lineTo(-baseW, 0);
      }
      shape.closePath();
      const mesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(shape, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 }),
        this.materials.casePolished
      );
      const grp = new THREE.Group();
      grp.add(mesh);
      const lume = new THREE.Mesh(new THREE.BoxGeometry(baseW * 0.46, length * 0.56, 0.012), this.materials.lume);
      lume.position.set(0, length * 0.45, 0.025);
      grp.add(lume);
      return grp;
    };

    this.hourHandGroups = {};
    this.minuteHandGroups = {};
    ['dauphine', 'sword', 'feuille'].forEach((style) => {
      const hg = makeHandMesh(0.86, 0.068, style);
      hg.position.z = 0.215;
      this.hourHandGroups[style] = hg;
      g.add(hg);

      const mg = makeHandMesh(1.26, 0.056, style);
      mg.position.z = 0.245;
      this.minuteHandGroups[style] = mg;
      g.add(mg);
    });

    this.secondHand3D = new THREE.Group();
    this.secondHand3D.position.z = 0.275;
    const secStick = new THREE.Mesh(new THREE.BoxGeometry(0.018, 1.62, 0.014), this.materials.secondRed);
    secStick.position.y = 0.52;
    this.secondHand3D.add(secStick);
    const secTip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.14, 0.018), this.materials.lume);
    secTip.position.y = 1.24;
    this.secondHand3D.add(secTip);
    g.add(this.secondHand3D);

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.13, 24), this.materials.casePolished);
    cap.rotation.x = Math.PI / 2;
    cap.position.z = 0.25;
    g.add(cap);
  }

  _buildRotor() {
    const THREE = this.THREE;
    const g = this.layers.rotor;
    this.rotorGroup3D = new THREE.Group();
    this.rotorGroup3D.position.z = -0.15;

    const rotorShape = new THREE.Shape();
    rotorShape.absarc(0, 0, 1.38, -0.08, Math.PI + 0.08, false);
    rotorShape.absarc(0, 0, 1.02, Math.PI + 0.08, -0.08, true);
    rotorShape.closePath();

    const rGeo = new THREE.ExtrudeGeometry(rotorShape, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 });
    rGeo.translate(0, 0, -0.03);
    this.rotorGroup3D.add(new THREE.Mesh(rGeo, this.materials.rotorGold));
    [0.35, Math.PI / 2, Math.PI - 0.35].forEach((a) => {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.075, 0.04), this.materials.rotorGold);
      spoke.position.set(Math.cos(a) * 0.56, Math.sin(a) * 0.56, 0);
      spoke.rotation.z = a;
      this.rotorGroup3D.add(spoke);
    });
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 24), this.materials.screwMetal);
    hub.rotation.x = Math.PI / 2;
    this.rotorGroup3D.add(hub);
    g.add(this.rotorGroup3D);
  }

  _buildCaseback() {
    const THREE = this.THREE;
    const g = this.layers.caseback;
    this.casebackCanvas = document.createElement('canvas');
    this.casebackCanvas.width = this.casebackCanvas.height = 1024;
    this.casebackTexture = new THREE.CanvasTexture(this.casebackCanvas);
    if ('colorSpace' in this.casebackTexture) this.casebackTexture.colorSpace = THREE.SRGBColorSpace;
    this.materials.casebackPlate.map = this.casebackTexture;

    const ring = new THREE.Mesh(new THREE.RingGeometry(1.42, 1.94, 64), this.materials.casebackPlate);
    ring.rotation.y = Math.PI;
    ring.position.z = -0.345;
    g.add(ring);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 6), this.materials.screwMetal);
      screw.rotation.x = Math.PI / 2;
      screw.position.set(Math.cos(a) * 1.78, Math.sin(a) * 1.78, -0.35);
      g.add(screw);
    }

    const win = new THREE.Mesh(new THREE.CircleGeometry(1.42, 64), this.materials.sapphire);
    win.rotation.y = Math.PI;
    win.position.z = -0.335;
    g.add(win);

    const bridgePlate = new THREE.Mesh(new THREE.CircleGeometry(1.45, 48), this.materials.movementPlate);
    bridgePlate.rotation.y = Math.PI;
    bridgePlate.position.z = -0.065;
    g.add(bridgePlate);
  }

  _buildStraps() {
    const THREE = this.THREE;
    const g = this.layers.strap;
    this.strapLeatherGroup = new THREE.Group();
    this.strapBraceletGroup = new THREE.Group();
    const curveRadius = 4.2;

    [-1, 1].forEach((dirY) => {
      for (let i = 0; i < 7; i++) {
        const t = i / 7;
        const arc = dirY * (0.58 + i * 0.13);
        const seg = new THREE.Mesh(new THREE.BoxGeometry(1.72 - t * 0.34, 0.56, 0.16), this.materials.strap);
        seg.position.set(0, Math.sin(arc) * curveRadius, (Math.cos(arc) * curveRadius) - curveRadius * 0.85);
        seg.rotation.x = -arc + dirY * (Math.PI / 2);
        this.strapLeatherGroup.add(seg);
      }

      for (let i = 0; i < 6; i++) {
        const t = i / 6;
        const arc = dirY * (0.58 + i * 0.14);
        const w = 1.76 - t * 0.32;
        const linkGrp = new THREE.Group();
        linkGrp.position.set(0, Math.sin(arc) * curveRadius, (Math.cos(arc) * curveRadius) - curveRadius * 0.85);
        linkGrp.rotation.x = -arc + dirY * (Math.PI / 2);
        linkGrp.add(new THREE.Mesh(new THREE.BoxGeometry(w, 0.52, 0.15), this.materials.caseBrushed));
        [-0.24, 0.24].forEach((px) => {
          const plot = new THREE.Mesh(new THREE.BoxGeometry(w * 0.14, 0.54, 0.165), this.materials.casePolished);
          plot.position.x = w * px;
          linkGrp.add(plot);
        });
        this.strapBraceletGroup.add(linkGrp);
      }
    });

    g.add(this.strapLeatherGroup, this.strapBraceletGroup);
  }

  _redrawDialTexture() {
    const ctx = this.dialCanvas.getContext('2d');
    const size = 1024;
    const cx = 512, cy = 512, dr = 505;
    const themes = {
      black:      { c: '#1e2128', e: '#07080a', acc: this.config.accentColor || '#d4af37', ink: '#f2ead8', light: false },
      navy:       { c: '#15325b', e: '#050c1a', acc: this.config.accentColor || '#d4af37', ink: '#e8f0fc', light: false },
      aventurine: { c: '#0a1633', e: '#02050d', acc: this.config.accentColor || '#f0cf65', ink: '#f0f4ff', light: false },
      emerald:    { c: '#0f422b', e: '#04140c', acc: this.config.accentColor || '#e3c06c', ink: '#e8f7ee', light: false },
      crimson:    { c: '#4a0b16', e: '#140205', acc: this.config.accentColor || '#f2d085', ink: '#fce8ec', light: false },
      silver:     { c: '#f2f4f7', e: '#b4bec9', acc: '#1d2430', ink: '#171b22', light: true },
      champagne:  { c: '#403116', e: '#140e04', acc: '#f3d478', ink: '#faecd0', light: false },
      skeleton:   { c: '#14161c', e: '#07080a', acc: this.config.accentColor || '#d4af37', ink: '#f2ead8', light: false }
    };
    const dc = themes[this.config.dial] || themes.black;

    ctx.clearRect(0, 0, size, size);
    const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, dr);
    bg.addColorStop(0, dc.c);
    bg.addColorStop(0.8, dc.e);
    bg.addColorStop(1, '#020204');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    if (this.config.complication === 'casino') {
      // Draw 37-pocket roulette wheel on 3D dial disc
      for (let i = 0; i < 37; i++) {
        const a0 = (i / 37) * Math.PI * 2;
        const a1 = ((i + 1) / 37) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, 385, a0, a1);
        ctx.closePath();
        ctx.fillStyle = i === 0 ? '#0c7c3e' : i % 2 === 1 ? '#b80c24' : '#121418';
        ctx.fill();
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 220, 0, Math.PI * 2);
      ctx.fillStyle = '#361307';
      ctx.fill();
    } else if (this.config.complication === 'astronomia' || this.config.dial === 'aventurine') {
      for (let i = 0; i < 120; i++) {
        ctx.beginPath();
        ctx.arc(cx + Math.sin(i * 19.3) * 460, cy + Math.cos(i * 31.7) * 460, i % 4 === 0 ? 3 : 1.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fill();
      }
    } else if (this.config.complication === 'fivetime') {
      const zs = [
        { lbl: 'NYC', x: cx + 210, y: cy - 160, c: '#c8102e' },
        { lbl: 'TYO', x: cx + 210, y: cy + 160, c: '#1b4ea8' },
        { lbl: 'PAR', x: cx - 200, y: cy + 170, c: '#0f6b43' },
        { lbl: 'LAX', x: cx + 20,  y: cy + 250, c: '#d4af37' }
      ];
      zs.forEach((z) => {
        ctx.beginPath(); ctx.arc(z.x, z.y, 110, 0, Math.PI * 2);
        ctx.fillStyle = z.c; ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 34px Montserrat, sans-serif';
        ctx.textAlign = 'center'; ctx.fillText(z.lbl, z.x, z.y + 40);
      });
    } else {
      for (let i = 0; i < 180; i++) {
        const a = (i / 180) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * dr, cy + Math.sin(a) * dr);
        ctx.strokeStyle = dc.light ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.035)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = dc.ink;
    ctx.font = 'bold 52px Cinzel, serif';
    ctx.fillText('KRONOS', cx, cy - 220);
    ctx.fillStyle = dc.acc;
    ctx.font = '600 24px Montserrat, sans-serif';
    ctx.fillText('G E N È V E', cx, cy - 165);
    ctx.fillStyle = dc.light ? 'rgba(20,24,30,0.65)' : 'rgba(242,234,216,0.55)';
    ctx.font = '500 18px Montserrat, sans-serif';
    ctx.fillText('SWISS MADE', cx, cy + 435);

    this.dialTexture.needsUpdate = true;
  }

  _redrawCasebackTexture() {
    const ctx = this.casebackCanvas.getContext('2d');
    const mt = this.metalThemes[this.config.metal] || this.metalThemes.roseGold;
    const cx = 512, cy = 512;
    ctx.fillStyle = `#${mt.color.toString(16).padStart(6, '0')}`;
    ctx.fillRect(0, 0, 1024, 1024);

    const drawRingText = (txt, r, startA, endA, bottom) => {
      ctx.save();
      ctx.font = 'bold 26px Montserrat, sans-serif';
      ctx.fillStyle = this.config.metal === 'forgedCarbon' || this.config.metal === 'blackDLC' ? '#d4af37' : '#18181b';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const chars = txt.split('');
      const step = (endA - startA) / Math.max(1, chars.length - 1);
      chars.forEach((ch, idx) => {
        const a = bottom ? endA - idx * step : startA + idx * step;
        ctx.save(); ctx.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.rotate(a + (bottom ? -Math.PI / 2 : Math.PI / 2)); ctx.fillText(ch, 0, 0); ctx.restore();
      });
      ctx.restore();
    };
    drawRingText('KRONOS GENÈVE • CALIBRE K-01 • 300M', 425, -Math.PI * 0.85, -Math.PI * 0.15, false);
    drawRingText((this.config.engraving || 'KRONOS • NO. 089').toUpperCase(), 425, Math.PI * 0.18, Math.PI * 0.82, true);
    this.casebackTexture.needsUpdate = true;
  }

  _applyAllConfig() {
    this.setComplication(this.config.complication);
    this.setMetal(this.config.metal);
    this.setBezel(this.config.bezel);
    this.setDial(this.config.dial);
    this.setHandStyle(this.config.handStyle);
    this.setStrap(this.config.strap);
    this.setAccentColor(this.config.accentColor);
    this.setLume(this.config.lume);
    this.setLumeMode(this.config.lumeOn);
    this.setEngraving(this.config.engraving);
  }

  setComplication(key) {
    this.config.complication = key;
    Object.entries(this.compGroups).forEach(([k, grp]) => { grp.visible = k === key; });
    if (this.tourbillonCage3D) {
      this.tourbillonCage3D.visible = key !== 'astronomia' && key !== 'casino';
    }
    this._redrawDialTexture();
  }

  setMetal(key) {
    this.config.metal = key;
    const m = this.metalThemes[key] || this.metalThemes.roseGold;
    this.materials.caseBrushed.color.setHex(m.color);
    this.materials.caseBrushed.metalness = m.metalness;
    this.materials.caseBrushed.roughness = m.roughness;
    this.materials.caseBrushed.transparent = Boolean(m.trans);
    this.materials.caseBrushed.opacity = m.trans ? 0.45 : 1.0;
    this.materials.caseBrushed.transmission = m.trans ? 0.72 : 0.0;
    this.materials.caseBrushed.map = key === 'forgedCarbon' ? this.carbonMapTex : null;
    this.materials.caseBrushed.needsUpdate = true;

    this.materials.casePolished.color.setHex(m.color);
    this.materials.casePolished.metalness = Math.max(0.4, m.metalness);
    if (this.config.strap === 'bracelet') this.setStrap('bracelet');
    this._redrawCasebackTexture();
  }

  setBezel(key) {
    this.config.bezel = key;
    Object.entries(this.bezelGroups).forEach(([k, grp]) => { grp.visible = k === key; });
  }

  setDial(key) { this.config.dial = key; this._redrawDialTexture(); }

  setHandStyle(key) {
    this.config.handStyle = key;
    Object.entries(this.hourHandGroups).forEach(([k, grp]) => { grp.visible = k === key; });
    Object.entries(this.minuteHandGroups).forEach(([k, grp]) => { grp.visible = k === key; });
  }

  setStrap(key) {
    this.config.strap = key;
    const isBracelet = key === 'bracelet';
    this.strapLeatherGroup.visible = !isBracelet;
    this.strapBraceletGroup.visible = isBracelet;
    if (!isBracelet) {
      const st = this.strapThemes[key] || this.strapThemes.leather;
      this.materials.strap.color.setHex(st.color);
      this.materials.strap.roughness = st.roughness;
      this.materials.strap.metalness = st.metalness;
      this.materials.strap.map = st.isRubber ? null : this.leatherTex;
      this.materials.strap.bumpMap = st.isRubber ? null : this.leatherTex;
      this.materials.strap.needsUpdate = true;
    }
  }

  setAccentColor(hex) {
    this.config.accentColor = hex;
    this.materials.accentMetal.color.set(hex);
    this.materials.secondRed.color.set(hex);
    this._redrawDialTexture();
  }

  setLume(hex) {
    this.config.lume = hex;
    this.materials.lume.emissive.set(hex);
    this.nightLight.color.set(hex);
  }

  setLumeMode(active) {
    this.config.lumeOn = Boolean(active);
    if (this.config.lumeOn) {
      this.keyLight.intensity = 0.45; this.fillLight.intensity = 0.22;
      this.ambientLight.intensity = 0.12; this.nightLight.intensity = 2.0;
    } else {
      this.keyLight.intensity = 2.4; this.fillLight.intensity = 1.3;
      this.ambientLight.intensity = 0.35; this.nightLight.intensity = 0;
    }
  }

  setEngraving(txt) { this.config.engraving = txt || 'KRONOS • NO. 089'; this._redrawCasebackTexture(); }
  setView(view) { this.setCameraPreset(view === 'caseback' ? 'caseback' : 'front'); }

  setCameraPreset(preset) {
    this.autoIdle = preset === 'hero';
    this.explodedTarget = preset === 'exploded' ? 1 : 0;
    switch (preset) {
      case 'front':      this.rotTarget = { x: 0, y: 0 }; this.camLookTarget.set(0, 0, 0); this.camDistTarget = 8.0; break;
      case 'hero':       this.rotTarget = { x: -0.20, y: 0.34 }; this.camLookTarget.set(0, 0, 0); this.camDistTarget = 8.4; break;
      case 'profile':    this.rotTarget = { x: 0.04, y: Math.PI / 2.15 }; this.camLookTarget.set(0, 0, 0); this.camDistTarget = 7.8; break;
      case 'tourbillon': this.rotTarget = { x: -0.1, y: 0.08 }; this.camLookTarget.set(0, -0.78, 0); this.camDistTarget = 4.2; break;
      case 'caseback':   this.rotTarget = { x: 0.12, y: Math.PI }; this.camLookTarget.set(0, 0, 0); this.camDistTarget = 8.0; break;
      case 'exploded':   this.rotTarget = { x: -0.36, y: 0.72 }; this.camLookTarget.set(0, 0, 0); this.camDistTarget = 9.8; break;
    }
  }

  zoomBy(deltaDist) { this.camDistTarget = Math.max(3.6, Math.min(12.5, this.camDistTarget + deltaDist)); }
  startChronograph() { if (!this.chrono.running) { this.chrono.running = true; this.chrono.startTime = performance.now() - this.chrono.elapsed; } }
  stopChronograph()  { if (this.chrono.running) { this.chrono.running = false; this.chrono.elapsed = performance.now() - this.chrono.startTime; } }
  resetChronograph() { this.chrono.running = false; this.chrono.elapsed = 0; }

  _bindEvents() {
    const dom = this.renderer.domElement;
    this._onPointerDown = (x, y) => { this.isDragging = true; this.autoIdle = false; this.prevPointer = { x, y }; dom.style.cursor = 'grabbing'; };
    this._onPointerMove = (x, y) => {
      if (!this.isDragging) return;
      const dx = x - this.prevPointer.x, dy = y - this.prevPointer.y;
      this.rotVelocity.y = dx * 0.0085; this.rotVelocity.x = dy * 0.0085;
      this.rotTarget.y += this.rotVelocity.y;
      this.rotTarget.x = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, this.rotTarget.x + this.rotVelocity.x));
      this.rotorVel += dx * 0.012;
      this.prevPointer = { x, y };
    };
    this._onPointerUp = () => { this.isDragging = false; dom.style.cursor = 'grab'; };
    this._mouseDownHandler = (e) => this._onPointerDown(e.clientX, e.clientY);
    this._mouseMoveHandler = (e) => this._onPointerMove(e.clientX, e.clientY);
    this._touchStartHandler = (e) => { if (e.touches.length === 1) this._onPointerDown(e.touches[0].clientX, e.touches[0].clientY); };
    this._touchMoveHandler = (e) => { if (e.touches.length === 1) this._onPointerMove(e.touches[0].clientX, e.touches[0].clientY); };
    this._resizeHandler = () => this.resize();

    dom.addEventListener('mousedown', this._mouseDownHandler);
    window.addEventListener('mousemove', this._mouseMoveHandler);
    window.addEventListener('mouseup', this._onPointerUp);
    dom.addEventListener('touchstart', this._touchStartHandler, { passive: true });
    window.addEventListener('touchmove', this._touchMoveHandler, { passive: true });
    window.addEventListener('touchend', this._onPointerUp);
    window.addEventListener('resize', this._resizeHandler);
  }

  resize() {
    if (this._disposed || !this.container) return;
    const w = this.container.clientWidth || 500;
    const h = this.container.clientHeight || 500;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  _animate() {
    if (this._disposed) return;
    this._animFrame = requestAnimationFrame(() => this._animate());

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const TAU = Math.PI * 2;
    const now = new Date();
    const ms = now.getMilliseconds();
    const perfSec = performance.now() / 1000;

    const beatSubSec = Math.floor((now.getSeconds() * 1000 + ms) / 125) * 0.125;
    const smoothMin = now.getMinutes() + beatSubSec / 60;
    const smoothHr = (now.getHours() % 12) + smoothMin / 60;

    Object.values(this.hourHandGroups).forEach((g) => { g.rotation.z = -(smoothHr / 12) * TAU; });
    Object.values(this.minuteHandGroups).forEach((g) => { g.rotation.z = -(smoothMin / 60) * TAU; });
    if (this.secondHand3D) this.secondHand3D.rotation.z = -(beatSubSec / 60) * TAU;

    const totalSec = now.getSeconds() + ms / 1000;
    if (this.tourbillonCage3D) this.tourbillonCage3D.rotation.z = -(totalSec / 60) * TAU;
    if (this.balanceWheel3D) this.balanceWheel3D.rotation.z = Math.sin(perfSec * 4 * TAU) * 2.1;
    this.gears3D.forEach((g) => { g.group.rotation.z += delta * g.speed; });

    // Animate Jacob & Co. 3D Complications
    if (this.compGroups.astronomia?.visible) {
      this.compGroups.astronomia.rotation.z = -perfSec * 0.14;
      this.astroGlobe3D.rotation.y = perfSec * 0.5;
      this.astroGem3D.rotation.y = perfSec * 1.1;
      this.astroGem3D.rotation.x = perfSec * 0.4;
    }
    if (this.compGroups.bugatti?.visible) {
      this.pistons3D.forEach((p) => { p.mesh.position.y = 0.58 + Math.sin(perfSec * 9.0 + p.phase) * 0.08; });
    }
    if (this.compGroups.casino?.visible) {
      this.rouletteTurret3D.rotation.z = -perfSec * 0.55;
      const ba = perfSec * 1.65;
      this.rouletteBall3D.position.set(Math.cos(ba) * 1.24, Math.sin(ba) * 1.24, 0.03);
    }

    const gravity = -Math.sin(this.rotorAngle - 0.8) * 0.01;
    this.rotorVel = (this.rotorVel + gravity) * 0.94;
    this.rotorAngle += this.rotorVel;
    if (this.rotorGroup3D) this.rotorGroup3D.rotation.z = this.rotorAngle;

    this.explodedCurrent += (this.explodedTarget - this.explodedCurrent) * Math.min(delta * 6, 1);
    for (const [k, grp] of Object.entries(this.layers)) {
      grp.position.z = (this.explodedOffsets[k] || 0) * this.explodedCurrent;
    }

    const targetLume = this.config.lumeOn ? 2.4 : 0.05;
    this.lumeIntensity += (targetLume - this.lumeIntensity) * Math.min(delta * 5, 1);
    this.materials.lume.emissiveIntensity = this.lumeIntensity;

    if (!this.isDragging) {
      if (this.autoIdle) {
        const t = performance.now() * 0.00055;
        this.rotTarget.y = 0.34 + Math.sin(t) * 0.24;
        this.rotTarget.x = -0.20 + Math.cos(t * 0.8) * 0.08;
      } else {
        this.rotTarget.y += this.rotVelocity.y;
        this.rotTarget.x = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, this.rotTarget.x + this.rotVelocity.x));
        this.rotVelocity.x *= 0.92;
        this.rotVelocity.y *= 0.92;
      }
    }

    this.rotCurrent.x += (this.rotTarget.x - this.rotCurrent.x) * 0.12;
    this.rotCurrent.y += (this.rotTarget.y - this.rotCurrent.y) * 0.12;
    this.root.rotation.set(this.rotCurrent.x, this.rotCurrent.y, 0);

    this.camDistCurrent += (this.camDistTarget - this.camDistCurrent) * 0.1;
    this.camLookCurrent.lerp(this.camLookTarget, 0.1);
    this.camera.position.set(this.camLookCurrent.x, this.camLookCurrent.y, this.camDistCurrent);
    this.camera.lookAt(this.camLookCurrent);

    this.renderer.render(this.scene, this.camera);
  }

  stop() {
    if (this._animFrame) { cancelAnimationFrame(this._animFrame); this._animFrame = null; }
  }

  dispose() {
    this._disposed = true;
    this.stop();
    const dom = this.renderer.domElement;
    dom.removeEventListener('mousedown', this._mouseDownHandler);
    window.removeEventListener('mousemove', this._mouseMoveHandler);
    window.removeEventListener('mouseup', this._onPointerUp);
    dom.removeEventListener('touchstart', this._touchStartHandler);
    window.removeEventListener('touchmove', this._touchMoveHandler);
    window.removeEventListener('touchend', this._onPointerUp);
    window.removeEventListener('resize', this._resizeHandler);

    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => { if (m.map) m.map.dispose(); if (m.bumpMap) m.bumpMap.dispose(); m.dispose(); });
      }
    });
    if (this.envRenderTarget) this.envRenderTarget.dispose();
    this.renderer.dispose();
    this.container.innerHTML = '';
  }
}

export default Watch3DViewer;
