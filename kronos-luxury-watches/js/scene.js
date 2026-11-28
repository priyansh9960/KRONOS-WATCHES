/**
 * KRONOS ATELIER — Studio Lighting & Scene Manager
 * Complete rebuild with photorealistic studio lighting rig.
 *
 * Lighting setup matches a professional product photography studio:
 *  - Main key light (warm, slight left overhead)
 *  - Fill light (cool, opposite side, softer)
 *  - Rim/edge light (behind for metallic glint)
 *  - Ground bounce (subtle warm from below)
 *  - SpotLight for dramatic specular highlights on the dial
 *  - PMREMGenerator cube environment map (procedural grey-gradient)
 *
 * Camera: subtle cinematic idle float + drag-to-rotate + smooth preset transitions
 */

class WatchSceneManager {
  constructor(canvasContainerId) {
    this.container = document.getElementById(canvasContainerId);
    if (!this.container) throw new Error(`No element #${canvasContainerId}`);

    this.THREE = window.THREE;
    const THREE = this.THREE;

    this.width  = this.container.clientWidth  || window.innerWidth;
    this.height = this.container.clientHeight || window.innerHeight;

    this.mouse   = { x: 0, y: 0, tx: 0, ty: 0 };
    this.isDragging = false;
    this.prevMouse  = { x: 0, y: 0 };
    this.clock      = new THREE.Clock();

    // Camera target state
    this.camPos       = new THREE.Vector3(0, 0, 8.5);
    this.camLookAt    = new THREE.Vector3(0, 0, 0);
    this.watchTargetRot = { x: -0.12, y: 0.28 };
    this.cameraMode   = 'hero';

    this._initRenderer();
    this._initScene();
    this._initEnvironment();
    this._initLights();
    this._initWatch();
    this._initEvents();
    this.animate();
  }

  /* =====================================================================
     RENDERER
     ===================================================================== */
  _initRenderer() {
    const THREE = this.THREE;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.5));

    // Filmic tone mapping for realistic look
    this.renderer.toneMapping         = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure  = 1.20;
    // Handle both old (.outputEncoding) and new (.outputColorSpace) Three.js API
    if ('outputColorSpace' in this.renderer) {
      this.renderer.outputColorSpace = THREE.SRGBColorSpace || 'srgb';
    } else {
      this.renderer.outputEncoding = THREE.sRGBEncoding || 3001;
    }
    this.renderer.shadowMap.enabled  = true;
    this.renderer.shadowMap.type     = THREE.PCFSoftShadowMap;
    // useLegacyLights removed in r155+; guard it
    if ('useLegacyLights' in this.renderer) {
      this.renderer.useLegacyLights = false;
    }

    this.container.appendChild(this.renderer.domElement);
  }

  /* =====================================================================
     SCENE & CAMERA
     ===================================================================== */
  _initScene() {
    const THREE = this.THREE;

    this.scene = new THREE.Scene();
    // Luxe dark studio background gradient
    this.scene.background = new THREE.Color(0x0b0c0f);
    this.scene.fog = new THREE.FogExp2(0x0b0c0f, 0.038);

    this.camera = new THREE.PerspectiveCamera(36, this.width / this.height, 0.05, 200);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLookAt);

    // Subtle contact shadow plane
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 30),
      new THREE.ShadowMaterial({ opacity: 0.55 })
    );
    shadowPlane.position.z = -3.5;
    shadowPlane.receiveShadow = true;
    this.scene.add(shadowPlane);
  }

  /* =====================================================================
     PROCEDURAL STUDIO ENVIRONMENT MAP
     Creates a grey-gradient cube that acts as a neutral reflective env.
     ===================================================================== */
  _initEnvironment() {
    const THREE = this.THREE;

    // Build a CubeRenderTarget from a procedural scene
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    pmremGenerator.compileEquirectangularShader();

    // Create a gradient sphere as environment
    const envScene = new THREE.Scene();

    // Top dome (cool highlights — simulates softbox ceiling)
    const topGeo = new THREE.SphereGeometry(50, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const topMat = new THREE.MeshBasicMaterial({
      color: 0x2a3040,
      side: THREE.BackSide
    });
    envScene.add(new THREE.Mesh(topGeo, topMat));

    // Bottom hemisphere (warm bounce floor)
    const botGeo = new THREE.SphereGeometry(50, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    const botMat = new THREE.MeshBasicMaterial({
      color: 0x1a1510,
      side: THREE.BackSide
    });
    envScene.add(new THREE.Mesh(botGeo, botMat));

    // Key light strip (bright stripe simulating a strip-box)
    const stripGeo = new THREE.PlaneGeometry(8, 2);
    const stripMat = new THREE.MeshBasicMaterial({
      color: 0xfff8ef,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75
    });
    const strip = new THREE.Mesh(stripGeo, stripMat);
    strip.position.set(3, 2.5, -6);
    strip.rotation.y = -0.6;
    envScene.add(strip);

    // Right-side fill strip
    const strip2 = new THREE.Mesh(
      new THREE.PlaneGeometry(5, 1.5),
      new THREE.MeshBasicMaterial({ color: 0xd0e4ff, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
    );
    strip2.position.set(-4, 1.5, -4);
    strip2.rotation.y = 0.7;
    envScene.add(strip2);

    // Generate env map
    const envRT = pmremGenerator.fromScene(envScene, 0.0);
    this.scene.environment = envRT.texture;

    pmremGenerator.dispose();
  }

  /* =====================================================================
     LIGHTS — professional studio rig (5 lights)
     ===================================================================== */
  _initLights() {
    const THREE = this.THREE;

    // 1. Ambient — very subtle, keeps shadows from going completely black
    const ambient = new THREE.AmbientLight(0xffffff, 0.18);
    this.scene.add(ambient);

    // 2. Key Light — warm overhead left, main illuminator
    this.keyLight = new THREE.DirectionalLight(0xfff5e0, 3.8);
    this.keyLight.position.set(4.5, 5.0, 7.0);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.bias   = -0.0005;
    this.keyLight.shadow.camera.near = 0.5;
    this.keyLight.shadow.camera.far  = 50;
    this.keyLight.shadow.camera.left = this.keyLight.shadow.camera.bottom = -6;
    this.keyLight.shadow.camera.right = this.keyLight.shadow.camera.top   =  6;
    this.scene.add(this.keyLight);

    // 3. Fill Light — cool right-side, softer
    this.fillLight = new THREE.DirectionalLight(0xd0e8ff, 1.6);
    this.fillLight.position.set(-5.0, 1.5, 5.0);
    this.scene.add(this.fillLight);

    // 4. Rim/Back Light — creates the metallic glint on edges (classic product photo)
    this.rimLight = new THREE.DirectionalLight(0xffeedd, 4.5);
    this.rimLight.position.set(0, -4.5, -5.0);
    this.scene.add(this.rimLight);

    // 5. Top accent (pure white strip-box simulation)
    this.topAccent = new THREE.DirectionalLight(0xffffff, 1.8);
    this.topAccent.position.set(0, 8, 2);
    this.scene.add(this.topAccent);

    // 6. SpotLight aimed at dial — dramatic specular pool on the watch face
    this.dialSpot = new THREE.SpotLight(0xfff8f0, 6.0, 20, Math.PI / 10, 0.3, 1.5);
    this.dialSpot.position.set(0.5, 2.0, 7.5);
    this.dialSpot.target.position.set(0, 0, 0);
    this.scene.add(this.dialSpot);
    this.scene.add(this.dialSpot.target);

    // 7. Night UV lume light (off by default)
    this.nightLight = new THREE.PointLight(0x00ffcc, 0, 8, 1.5);
    this.nightLight.position.set(0, 0, 3);
    this.scene.add(this.nightLight);
  }

  /* =====================================================================
     WATCH
     ===================================================================== */
  _initWatch() {
    this.watch      = new LuxuryWatchModel(this.THREE);
    this.watchGroup = this.watch.root;
    this.watchGroup.rotation.set(this.watchTargetRot.x, this.watchTargetRot.y, 0);
    this.watchGroup.traverse(obj => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    this.scene.add(this.watchGroup);
  }

  /* =====================================================================
     EVENTS
     ===================================================================== */
  _initEvents() {
    window.addEventListener('resize', () => this._onResize());

    window.addEventListener('mousemove', e => {
      this.mouse.tx = (e.clientX / window.innerWidth)  * 2 - 1;
      this.mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
      if (this.isDragging) {
        const dx = e.clientX - this.prevMouse.x;
        const dy = e.clientY - this.prevMouse.y;
        this.watchGroup.rotation.y += dx * 0.007;
        this.watchGroup.rotation.x += dy * 0.007;
        this.watchGroup.rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.watchGroup.rotation.x));
        this.prevMouse = { x: e.clientX, y: e.clientY };
      }
    });

    this.container.addEventListener('mousedown', e => {
      this.isDragging = true;
      this.prevMouse  = { x: e.clientX, y: e.clientY };
    });
    window.addEventListener('mouseup', () => { this.isDragging = false; });

    // Touch
    this.container.addEventListener('touchstart', e => {
      if (e.touches.length === 1) {
        this.isDragging = true;
        this.prevMouse  = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    }, { passive: true });
    window.addEventListener('touchmove', e => {
      if (!this.isDragging || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - this.prevMouse.x;
      const dy = e.touches[0].clientY - this.prevMouse.y;
      this.watchGroup.rotation.y += dx * 0.008;
      this.watchGroup.rotation.x += dy * 0.008;
      this.prevMouse = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: true });
    window.addEventListener('touchend', () => { this.isDragging = false; });
  }

  _onResize() {
    this.width  = this.container.clientWidth  || window.innerWidth;
    this.height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height);
  }

  /* =====================================================================
     CAMERA PRESETS
     ===================================================================== */
  setCameraPreset(mode) {
    this.cameraMode = mode;
    switch (mode) {
      case 'hero':
        this.camPos.set(0, 0, 8.5);
        this.camLookAt.set(0, 0, 0);
        this.watchTargetRot = { x: -0.12, y: 0.28 };
        this.watch.setExplodedProgress(0);
        break;

      case 'exploded':
        this.camPos.set(1.0, 0.5, 9.0);
        this.camLookAt.set(0, 0, 0);
        this.watchTargetRot = { x: -0.30, y: 0.65 };
        this.watch.setExplodedProgress(1.0);
        break;

      case 'movement':
        this.camPos.set(0.1, -0.9, 4.2);
        this.camLookAt.set(0, -0.85, 0);
        this.watchTargetRot = { x: 0.04, y: 0.08 };
        this.watch.setExplodedProgress(0.12);
        break;

      case 'profile':
        this.camPos.set(0, 0, 8.0);
        this.camLookAt.set(0, 0, 0);
        this.watchTargetRot = { x: 0, y: Math.PI / 2.1 };
        this.watch.setExplodedProgress(0);
        break;

      case 'caseback':
        this.camPos.set(0, 0, 8.2);
        this.camLookAt.set(0, 0, 0);
        this.watchTargetRot = { x: 0.08, y: Math.PI };
        this.watch.setExplodedProgress(0);
        break;

      case 'studio':
        this.camPos.set(0, 0, 8.0);
        this.camLookAt.set(0, 0, 0);
        this.watchTargetRot = { x: -0.10, y: 0.18 };
        this.watch.setExplodedProgress(0);
        break;
    }
  }

  setNightMode(active) {
    this.watch.setLumeMode(active);
    if (active) {
      this.keyLight.intensity   = 0.35;
      this.fillLight.intensity  = 0.18;
      this.topAccent.intensity  = 0.12;
      this.rimLight.intensity   = 0.60;
      this.dialSpot.intensity   = 0.5;
      this.nightLight.intensity = 3.5;
      this.scene.background     = new this.THREE.Color(0x040508);
    } else {
      this.keyLight.intensity   = 3.8;
      this.fillLight.intensity  = 1.6;
      this.topAccent.intensity  = 1.8;
      this.rimLight.intensity   = 4.5;
      this.dialSpot.intensity   = 6.0;
      this.nightLight.intensity = 0;
      this.scene.background     = new this.THREE.Color(0x0b0c0f);
    }
  }

  /* =====================================================================
     ANIMATE
     ===================================================================== */
  animate() {
    requestAnimationFrame(() => this.animate());
    const delta = Math.min(this.clock.getDelta(), 0.05);

    // Smooth mouse lerp
    this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.055;
    this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.055;

    // Smooth camera position lerp
    this.camera.position.lerp(this.camPos, 0.065);
    this.camera.lookAt(this.camLookAt);

    // Idle rotation & float when not dragging
    if (!this.isDragging) {
      if (this.cameraMode === 'hero' || this.cameraMode === 'studio') {
        const t = performance.now() * 0.00065;
        // Gentle breathing float
        this.watchGroup.position.y = Math.sin(t * 1.1) * 0.12;
        // Subtle parallax with mouse
        const targetRx = this.watchTargetRot.x + Math.cos(t * 0.9) * 0.055 - this.mouse.y * 0.14;
        const targetRy = this.watchTargetRot.y + Math.sin(t) * 0.12         + this.mouse.x * 0.18;
        this.watchGroup.rotation.x += (targetRx - this.watchGroup.rotation.x) * 0.045;
        this.watchGroup.rotation.y += (targetRy - this.watchGroup.rotation.y) * 0.045;
      } else {
        // Snap to target rotation for other presets
        this.watchGroup.rotation.x += (this.watchTargetRot.x - this.watchGroup.rotation.x) * 0.07;
        this.watchGroup.rotation.y += (this.watchTargetRot.y - this.watchGroup.rotation.y) * 0.07;
        this.watchGroup.position.y *= 0.95;
      }
    }

    // Dial spotlight subtle drift to simulate light movement
    const lt = performance.now() * 0.0005;
    this.dialSpot.position.set(
      0.5 + Math.sin(lt) * 0.4,
      2.0 + Math.cos(lt * 0.7) * 0.3,
      7.5
    );

    this.watch.update(delta, this.mouse.x, this.mouse.y);
    this.renderer.render(this.scene, this.camera);
  }
}

window.WatchSceneManager = WatchSceneManager;
