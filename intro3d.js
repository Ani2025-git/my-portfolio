/* ==========================================================================
   REFINED 3D KINETIC TYPOGRAPHY ENTRY ANIMATION (THREE.JS + GSAP)
   Studio-Grade 5-Phase Choreography (~6.7s):
   1. Pitch black + central luminous white circle
   2. Seamless morph into sculptural brushed-chrome 3D exclamation totem
   3. Precision brushed-chrome 3D letters assembling into Mr. Ani
   4. Connected center-outward 3D transformation into PORTFOLIO
   5. FULL STACK DEVELOPER + multi-depth star particles -> Hero reveal
   ========================================================================== */

const FONT_URL = "https://cdn.jsdelivr.net/npm/three@0.164.1/examples/fonts/helvetiker_bold.typeface.json";

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch (e) {
    return false;
  }
}

function withTimeout(promise, ms, label) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error(`${label} timed out`));
      }
    }, ms);
    promise.then(
      (val) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(val);
        }
      },
      (err) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          reject(err);
        }
      }
    );
  });
}

function loadFontWithTimeout(FontLoader, url, timeoutMs = 3200) {
  return new Promise((resolve, reject) => {
    const loader = new FontLoader();
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error("3D font load timed out"));
      }
    }, timeoutMs);

    loader.load(
      url,
      (font) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(font);
      },
      undefined,
      (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(err || new Error("Failed to load 3D font"));
      }
    );
  });
}

// Procedural brushed-silver hairline roughness/bump map for realistic metallic highlights
function createBrushedMetalTexture(THREE) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#8c8c8c";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < canvas.height; y++) {
    const v = 118 + Math.floor(Math.random() * 54);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, canvas.width, 1);

    if (Math.random() > 0.6) {
      const glint = 185 + Math.floor(Math.random() * 45);
      const startX = Math.random() * 260;
      const len = 90 + Math.random() * 220;
      ctx.fillStyle = `rgba(${glint},${glint},${glint},0.45)`;
      ctx.fillRect(startX, y, len, 1);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}

function createStarTexture(THREE) {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.22, "rgba(255, 255, 255, 0.9)");
  grad.addColorStop(0.55, "rgba(220, 228, 248, 0.22)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createChromeMaterial(THREE, brushedTex, baseProps = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: 0xe6eaf0,
    metalness: 0.96,
    roughness: 0.19,
    roughnessMap: brushedTex,
    bumpMap: brushedTex,
    bumpScale: 0.005,
    clearcoat: 0.32,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.55,
    transparent: true,
    opacity: 1,
    ...baseProps
  });
}

function build3DTextRow(THREE, TextGeometry, font, brushedTex, text, size, depth, gapRatio = 0.14) {
  const letters = [];
  const rawChars = text.split("");
  const glyphs = [];
  let totalWidth = 0;
  let globalMinY = Infinity;
  let globalMaxY = -Infinity;
  const spaceAdvance = size * 0.42;
  const letterGap = size * gapRatio;

  rawChars.forEach((ch) => {
    if (ch === " ") {
      glyphs.push({ ch, geom: null, width: spaceAdvance });
      totalWidth += spaceAdvance;
      return;
    }

    const geom = new TextGeometry(ch, {
      font,
      size,
      depth,
      curveSegments: 8,
      bevelEnabled: true,
      bevelThickness: depth * 0.13,
      bevelSize: size * 0.026,
      bevelOffset: 0,
      bevelSegments: 4
    });
    geom.computeBoundingBox();
    const box = geom.boundingBox;
    const width = box.max.x - box.min.x;
    const centerX = (box.min.x + box.max.x) / 2;
    const centerZ = (box.min.z + box.max.z) / 2;

    if (box.min.y < globalMinY) globalMinY = box.min.y;
    if (box.max.y > globalMaxY) globalMaxY = box.max.y;

    glyphs.push({ ch, geom, width, centerX, centerZ });
    totalWidth += width + letterGap;
  });

  if (glyphs.length > 0 && glyphs[glyphs.length - 1].geom) {
    totalWidth -= letterGap;
  }

  const rowMidY = Number.isFinite(globalMinY) ? (globalMinY + globalMaxY) / 2 : 0;

  let cursorX = -totalWidth / 2;
  glyphs.forEach((g) => {
    if (!g.geom) {
      cursorX += g.width;
      return;
    }

    // Preserve shared typographic baseline while centering X and Z for crisp 3D rotation
    g.geom.translate(-g.centerX, -rowMidY, -g.centerZ);

    const posX = cursorX + g.width / 2;
    const mat = createChromeMaterial(THREE, brushedTex, { opacity: 0 });
    const mesh = new THREE.Mesh(g.geom, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData = { targetX: posX, targetY: 0, targetZ: 0 };

    letters.push(mesh);
    cursorX += g.width + letterGap;
  });

  return { letters, totalWidth };
}

// Dependency-free fallback sequence (uses Web Animations API if WebGL or CDN fails)
function runFallbackIntro(elements, finishCallback) {
  const { fallbackStage, fallbackName, fallbackTitle, fallbackSub, centerCircle } = elements;
  if (!fallbackStage || typeof fallbackStage.animate !== "function") {
    finishCallback(true);
    return [];
  }

  fallbackStage.classList.add("is-active");
  const timers = [];

  if (centerCircle) {
    centerCircle.animate(
      [
        { transform: "scale(0)", opacity: 0 },
        { transform: "scale(1)", opacity: 1, offset: 0.45 },
        { transform: "scale(1)", opacity: 1, offset: 0.72 },
        { transform: "scale(0)", opacity: 0 }
      ],
      { duration: 900, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
    );
  }

  timers.push(setTimeout(() => {
    fallbackName.animate(
      [
        { opacity: 0, transform: "translateY(24px) scale(0.92)" },
        { opacity: 1, transform: "translateY(0) scale(1)", offset: 0.38 },
        { opacity: 1, transform: "translateY(0) scale(1)", offset: 0.75 },
        { opacity: 0, transform: "translateY(-20px) scale(1.04)" }
      ],
      { duration: 2200, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
    );
  }, 800));

  timers.push(setTimeout(() => {
    fallbackTitle.animate(
      [
        { opacity: 0, transform: "translateY(24px) scale(0.92)" },
        { opacity: 1, transform: "translateY(0) scale(1)" }
      ],
      { duration: 850, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
    );
  }, 2750));

  timers.push(setTimeout(() => {
    fallbackSub.animate(
      [
        { opacity: 0, transform: "translateY(14px)" },
        { opacity: 1, transform: "translateY(0)" }
      ],
      { duration: 600, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
    );
  }, 3350));

  timers.push(setTimeout(() => {
    finishCallback(false);
  }, 4500));

  return timers;
}

export async function initThreeCinematicIntro() {
  if (window.__INTRO_3D_INITIALIZED__) return;
  window.__INTRO_3D_INITIALIZED__ = true;

  const root = document.documentElement;
  const introEl = document.getElementById("cinematicIntro");
  if (!introEl) {
    root.classList.remove("intro-pending");
    root.classList.add("intro-done");
    return;
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || root.classList.contains("intro-skipped")) {
    introEl.classList.add("is-done");
    introEl.setAttribute("aria-hidden", "true");
    root.classList.remove("intro-pending");
    root.classList.add("intro-done");
    window.dispatchEvent(new CustomEvent("intro3d:complete"));
    return;
  }

  const webglMount = document.getElementById("introWebglMount");
  const centerCircle = document.getElementById("introCenterCircle");
  const roleSubtitle = document.getElementById("introRoleSubtitle");
  const skipBtn = document.getElementById("introSkipBtn");
  const fallbackStage = document.getElementById("introFallbackStage");
  const fallbackName = document.getElementById("introFallbackName");
  const fallbackTitle = document.getElementById("introFallbackTitle");
  const fallbackSub = document.getElementById("introFallbackSub");

  let isFinished = false;
  let masterTl = null;
  let fallbackTimers = [];
  let rafId = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let pmremGenerator = null;
  let envRT = null;
  let brushedTexture = null;
  let starTexture = null;
  let maxSceneSpan = 10;
  let gsapRef = null;
  const disposableGeometries = [];
  const disposableMaterials = [];

  function cleanup() {
    fallbackTimers.forEach((t) => clearTimeout(t));
    fallbackTimers = [];
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (masterTl) {
      masterTl.kill();
      masterTl = null;
    }
    window.removeEventListener("resize", handleResize);
    window.removeEventListener("keydown", handleEscape);

    disposableGeometries.forEach((g) => {
      try { g.dispose(); } catch (e) {}
    });
    disposableMaterials.forEach((m) => {
      try { m.dispose(); } catch (e) {}
    });
    if (brushedTexture) {
      try { brushedTexture.dispose(); } catch (e) {}
    }
    if (starTexture) {
      try { starTexture.dispose(); } catch (e) {}
    }
    if (envRT) {
      try { envRT.dispose(); } catch (e) {}
    }
    if (pmremGenerator) {
      try { pmremGenerator.dispose(); } catch (e) {}
    }
    if (renderer) {
      try {
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      } catch (e) {}
      renderer = null;
    }
  }

  function completeDomTransition() {
    root.classList.add("intro-done");
    root.classList.remove("intro-pending");
    introEl.classList.add("is-done");
    introEl.setAttribute("aria-hidden", "true");
    cleanup();
    window.dispatchEvent(new CustomEvent("intro3d:complete"));
  }

  function finishIntro(immediate = false) {
    if (isFinished) return;
    isFinished = true;

    root.classList.add("intro-revealing");
    introEl.classList.add("is-exiting");

    if (immediate) {
      introEl.style.opacity = "0";
      completeDomTransition();
      return;
    }

    if (gsapRef) {
      gsapRef.to(introEl, {
        opacity: 0,
        duration: 0.78,
        ease: "power2.inOut",
        onComplete: completeDomTransition
      });
    } else if (typeof introEl.animate === "function") {
      const anim = introEl.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 750,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards"
      });
      anim.onfinish = completeDomTransition;
    } else {
      completeDomTransition();
    }
  }

  function handleEscape(e) {
    if (e.key === "Escape" && !isFinished) {
      finishIntro(true);
    }
  }
  window.addEventListener("keydown", handleEscape);

  if (skipBtn) {
    skipBtn.addEventListener("click", () => finishIntro(true));
  }

  window.addEventListener("pageshow", (e) => {
    if (e.persisted && !isFinished) {
      finishIntro(true);
    }
  });

  function updateResponsiveCameraZ(THREE) {
    if (!camera || !THREE) return;
    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    const vFovRad = THREE.MathUtils.degToRad(camera.fov);
    const hFovTan = Math.tan(vFovRad / 2) * aspect;
    const requiredZ = (maxSceneSpan / 2) / (hFovTan * 0.78);
    camera.userData.baseZ = Math.max(8.8, Math.min(26, requiredZ));
    if (!masterTl || masterTl.time() < 1.75) {
      camera.position.z = camera.userData.baseZ + 1.8;
    }
  }

  let threeModuleRef = null;
  function handleResize() {
    if (!renderer || !camera || !threeModuleRef) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    updateResponsiveCameraZ(threeModuleRef);
  }

  if (!supportsWebGL() || !webglMount) {
    fallbackTimers = runFallbackIntro(
      { fallbackStage, fallbackName, fallbackTitle, fallbackSub, centerCircle },
      finishIntro
    );
    return;
  }

  let THREE, FontLoader, TextGeometry, RoomEnvironment, gsap, font;
  try {
    const [threeMod, fontMod, textMod, envMod, gsapMod] = await withTimeout(
      Promise.all([
        import("three"),
        import("three/addons/loaders/FontLoader.js"),
        import("three/addons/geometries/TextGeometry.js"),
        import("three/addons/environments/RoomEnvironment.js"),
        import("gsap")
      ]),
      3500,
      "3D engine import"
    );

    THREE = threeMod;
    threeModuleRef = THREE;
    FontLoader = fontMod.FontLoader;
    TextGeometry = textMod.TextGeometry;
    RoomEnvironment = envMod.RoomEnvironment;
    gsap = gsapMod.gsap || gsapMod.default;
    gsapRef = gsap;

    font = await loadFontWithTimeout(FontLoader, FONT_URL, 3200);
  } catch (err) {
    if (!isFinished) {
      fallbackTimers = runFallbackIntro(
        { fallbackStage, fallbackName, fallbackTitle, fallbackSub, centerCircle },
        finishIntro
      );
    }
    return;
  }

  if (isFinished) return;

  try {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const isPortraitMobile = width / Math.max(height, 1) < 0.88;

    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.32;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    webglMount.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment(renderer);
    envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.55, 12);

    // Multi-Light Cinematic Studio Rig
    const keySpot = new THREE.SpotLight(0xffffff, 78, 42, Math.PI / 4.8, 0.72, 1.25);
    keySpot.position.set(2.2, 6.4, 7.2);
    keySpot.castShadow = true;
    keySpot.shadow.mapSize.set(1024, 1024);
    keySpot.shadow.radius = 4;
    keySpot.shadow.bias = -0.0004;
    scene.add(keySpot);

    const rimTopLeft = new THREE.DirectionalLight(0xe2e8f0, 3.0);
    rimTopLeft.position.set(-7.5, 4.0, -4.5);
    scene.add(rimTopLeft);

    const rimBottomRight = new THREE.DirectionalLight(0x94a3b8, 1.65);
    rimBottomRight.position.set(6.5, -3.5, -3.0);
    scene.add(rimBottomRight);

    const sweepLight = new THREE.PointLight(0xffffff, 28, 28, 1.35);
    sweepLight.position.set(-6.5, 1.2, 5.2);
    scene.add(sweepLight);

    // Soft Shadow-Receiving Studio Stage Floor closer beneath floating typography
    const floorGeom = new THREE.PlaneGeometry(50, 50);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.48 });
    const shadowFloor = new THREE.Mesh(floorGeom, floorMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -1.55;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);
    disposableGeometries.push(floorGeom);
    disposableMaterials.push(floorMat);

    // Procedural Brushed Chrome Micro-Grain Texture
    brushedTexture = createBrushedMetalTexture(THREE);

    // Phase 2: Seamless LatheGeometry 3D Exclamation Totem + Polished Orb + Halo Ring
    const exclamationGroup = new THREE.Group();
    exclamationGroup.scale.set(0.08, 0.08, 0.08);
    exclamationGroup.position.set(0, 0.08, -3.2);
    exclamationGroup.rotation.set(0.32, -Math.PI * 0.85, 0.14);

    const sculptMat = createChromeMaterial(THREE, brushedTexture, { opacity: 0 });
    const lathePoints = [
      new THREE.Vector2(0.001, -0.44),
      new THREE.Vector2(0.055, -0.41),
      new THREE.Vector2(0.085, -0.22),
      new THREE.Vector2(0.14, 0.28),
      new THREE.Vector2(0.195, 0.78),
      new THREE.Vector2(0.198, 0.94),
      new THREE.Vector2(0.148, 1.04),
      new THREE.Vector2(0.075, 1.09),
      new THREE.Vector2(0.001, 1.1)
    ];
    const stemGeom = new THREE.LatheGeometry(lathePoints, 36);
    const dotGeom = new THREE.SphereGeometry(0.175, 32, 32);
    const ringGeom = new THREE.TorusGeometry(1.04, 0.013, 16, 84);

    const stemMesh = new THREE.Mesh(stemGeom, sculptMat);
    stemMesh.position.y = 0.24;
    stemMesh.castShadow = true;

    const dotMesh = new THREE.Mesh(dotGeom, sculptMat);
    dotMesh.position.y = -0.72;
    dotMesh.castShadow = true;

    const ringMesh = new THREE.Mesh(ringGeom, sculptMat);
    ringMesh.rotation.set(Math.PI * 0.36, Math.PI * 0.16, 0);

    exclamationGroup.add(stemMesh, dotMesh, ringMesh);
    scene.add(exclamationGroup);
    disposableGeometries.push(stemGeom, dotGeom, ringGeom);
    disposableMaterials.push(sculptMat);

    // Phase 3: "Mr. Ani" Metallic 3D Letters (Baseline-aligned, radial entry trajectories)
    const nameGroup = new THREE.Group();
    const nameRow = build3DTextRow(
      THREE,
      TextGeometry,
      font,
      brushedTexture,
      "Mr. Ani",
      isPortraitMobile ? 0.8 : 0.94,
      isPortraitMobile ? 0.24 : 0.3,
      0.13
    );
    const nameLetters = nameRow.letters;
    const nameSpan = nameRow.totalWidth;

    const entryTrajectories = [
      { dx: -4.2, dy: 2.1, dz: 3.4, rx: 1.6, ry: -2.1, rz: 0.9 },
      { dx: -2.2, dy: -2.6, dz: -5.5, rx: -1.9, ry: 1.8, rz: -1.1 },
      { dx: 0.2, dy: 2.9, dz: 4.1, rx: 2.2, ry: 1.4, rz: 0.7 },
      { dx: 2.6, dy: -2.1, dz: -5.8, rx: -1.4, ry: -2.2, rz: 1.2 },
      { dx: 4.1, dy: 2.4, dz: 3.8, rx: 1.8, ry: 2.0, rz: -0.8 },
      { dx: 4.8, dy: -1.7, dz: -4.8, rx: -2.1, ry: -1.5, rz: 1.0 }
    ];

    nameLetters.forEach((mesh, idx) => {
      const traj = entryTrajectories[idx % entryTrajectories.length];
      mesh.position.set(
        mesh.userData.targetX + traj.dx,
        mesh.userData.targetY + traj.dy,
        traj.dz
      );
      mesh.rotation.set(traj.rx, traj.ry, traj.rz);
      nameGroup.add(mesh);
      disposableGeometries.push(mesh.geometry);
      disposableMaterials.push(mesh.material);
    });
    scene.add(nameGroup);

    // Phase 4: PORTFOLIO Metallic 3D Letters (Center-outward unfold)
    const titleGroup = new THREE.Group();
    const titleRow = build3DTextRow(
      THREE,
      TextGeometry,
      font,
      brushedTexture,
      "PORTFOLIO",
      isPortraitMobile ? 0.74 : 1.04,
      0.32,
      0.16
    );
    const titleLetters = titleRow.letters;
    const midIdx = (titleLetters.length - 1) / 2;

    titleLetters.forEach((mesh, idx) => {
      const normDist = idx - midIdx;
      mesh.position.set(
        mesh.userData.targetX * 0.45,
        mesh.userData.targetY - 0.18,
        -2.8 - Math.abs(normDist) * 0.45
      );
      mesh.scale.set(0.68, 0.68, 0.68);
      mesh.rotation.set(
        Math.PI * 0.58,
        normDist * 0.22,
        normDist * -0.06
      );
      titleGroup.add(mesh);
      disposableGeometries.push(mesh.geometry);
      disposableMaterials.push(mesh.material);
    });
    scene.add(titleGroup);

    maxSceneSpan = Math.max(nameSpan, titleRow.totalWidth, 7.6);
    updateResponsiveCameraZ(THREE);
    window.addEventListener("resize", handleResize);

    // Phase 5: Two-Layer Star Particle Field (Distant Pinpoints + Closer Soft Bokeh Glints)
    starTexture = createStarTexture(THREE);

    const farCount = isPortraitMobile ? 105 : 165;
    const farPos = new Float32Array(farCount * 3);
    for (let i = 0; i < farCount; i++) {
      farPos[i * 3] = (Math.random() - 0.5) * 32;
      farPos[i * 3 + 1] = (Math.random() - 0.5) * 18;
      farPos[i * 3 + 2] = -18 + Math.random() * 14;
    }
    const farGeom = new THREE.BufferGeometry();
    farGeom.setAttribute("position", new THREE.BufferAttribute(farPos, 3));
    const farMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.13,
      map: starTexture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const farStars = new THREE.Points(farGeom, farMat);
    scene.add(farStars);

    const nearCount = isPortraitMobile ? 28 : 48;
    const nearPos = new Float32Array(nearCount * 3);
    for (let i = 0; i < nearCount; i++) {
      nearPos[i * 3] = (Math.random() - 0.5) * 20;
      nearPos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      nearPos[i * 3 + 2] = -6 + Math.random() * 8;
    }
    const nearGeom = new THREE.BufferGeometry();
    nearGeom.setAttribute("position", new THREE.BufferAttribute(nearPos, 3));
    const nearMat = new THREE.PointsMaterial({
      color: 0xe6ecff,
      size: 0.24,
      map: starTexture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const nearStars = new THREE.Points(nearGeom, nearMat);
    scene.add(nearStars);

    disposableGeometries.push(farGeom, nearGeom);
    disposableMaterials.push(farMat, nearMat);

    // Smooth Render Loop with subtle star parallax
    const clock = new THREE.Clock();
    function renderLoop() {
      if (isFinished || !renderer) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      farStars.rotation.y += dt * 0.016;
      nearStars.rotation.y += dt * 0.028;
      nearStars.rotation.x += dt * 0.008;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderLoop);
    }
    rafId = requestAnimationFrame(renderLoop);

    // Master Synchronized 5-Phase GSAP Timeline (~6.75s)
    const baseZ = camera.userData.baseZ || 11;
    masterTl = gsap.timeline({
      onComplete: () => finishIntro(false)
    });

    // Phase 1 (0.00s - 0.80s): White circular element scales in & stretches into 3D formation
    masterTl.to(centerCircle, {
      scale: 1,
      opacity: 1,
      duration: 0.52,
      ease: "expo.out"
    }, 0.05);
    masterTl.to(centerCircle, {
      scaleX: 0.35,
      scaleY: 2.1,
      opacity: 0,
      duration: 0.26,
      ease: "power2.in"
    }, 0.62);

    // Phase 2 (0.66s - 1.80s): Sculptural 3D Exclamation Totem rises & pivots cleanly
    masterTl.to(sculptMat, {
      opacity: 1,
      duration: 0.34,
      ease: "power2.out"
    }, 0.68);
    masterTl.to(exclamationGroup.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: 0.86,
      ease: "expo.out"
    }, 0.68);
    masterTl.to(exclamationGroup.position, {
      z: 0.55,
      duration: 0.92,
      ease: "expo.out"
    }, 0.68);
    masterTl.to(exclamationGroup.rotation, {
      y: Math.PI * 1.15,
      x: -0.06,
      z: 0,
      duration: 1.08,
      ease: "power2.inOut"
    }, 0.68);
    masterTl.to(exclamationGroup.scale, {
      x: 0.04,
      y: 0.04,
      z: 0.04,
      duration: 0.32,
      ease: "power3.in"
    }, 1.54);
    masterTl.to(sculptMat, {
      opacity: 0,
      duration: 0.26,
      ease: "power2.in"
    }, 1.56);

    // Phase 3 (1.68s - 3.75s): Brushed Chrome Letters Assemble into "Mr. Ani" + Camera Dolly
    masterTl.to(camera.position, {
      z: baseZ,
      y: 0.14,
      duration: 2.1,
      ease: "power3.out"
    }, 1.65);

    nameLetters.forEach((mesh, idx) => {
      const startAt = 1.7 + idx * 0.09;
      masterTl.to(mesh.material, {
        opacity: 1,
        duration: 0.42,
        ease: "power2.out"
      }, startAt);
      masterTl.to(mesh.position, {
        x: mesh.userData.targetX,
        y: mesh.userData.targetY,
        z: mesh.userData.targetZ,
        duration: 1.18,
        ease: "expo.out"
      }, startAt);
      masterTl.to(mesh.rotation, {
        x: 0,
        y: 0,
        z: 0,
        duration: 1.24,
        ease: "expo.out"
      }, startAt);
    });

    // Studio Light Sweep across assembled "Mr. Ani" chrome bevels
    masterTl.to(sweepLight.position, {
      x: 6.5,
      duration: 1.45,
      ease: "power1.inOut"
    }, 2.35);

    // Phase 4 (3.86s - 5.25s): Connected Center-Outward 3D Transformation "Mr. Ani" -> "PORTFOLIO"
    const nameMid = (nameLetters.length - 1) / 2;
    nameLetters.forEach((mesh, idx) => {
      const dist = Math.abs(idx - nameMid);
      const outAt = 3.86 + dist * 0.045;
      masterTl.to(mesh.rotation, {
        x: -Math.PI * 0.62,
        y: (idx - nameMid) * 0.28,
        duration: 0.62,
        ease: "power3.in"
      }, outAt);
      masterTl.to(mesh.position, {
        x: mesh.userData.targetX * 0.55,
        z: -2.9,
        duration: 0.62,
        ease: "power3.in"
      }, outAt);
      masterTl.to(mesh.scale, {
        x: 0.72,
        y: 0.72,
        z: 0.72,
        duration: 0.62,
        ease: "power3.in"
      }, outAt);
      masterTl.to(mesh.material, {
        opacity: 0,
        duration: 0.44,
        ease: "power2.in"
      }, outAt + 0.16);
    });

    // Brief studio rim flare on 3D transformation crest
    masterTl.to(keySpot, {
      intensity: 105,
      duration: 0.35,
      ease: "power2.out"
    }, 4.05);
    masterTl.to(keySpot, {
      intensity: 78,
      duration: 0.6,
      ease: "power2.out"
    }, 4.4);

    // "PORTFOLIO" unfolds cleanly from the focal center outward
    titleLetters.forEach((mesh, idx) => {
      const dist = Math.abs(idx - midIdx);
      const inAt = 4.14 + dist * 0.055;
      masterTl.to(mesh.material, {
        opacity: 1,
        duration: 0.44,
        ease: "power2.out"
      }, inAt);
      masterTl.to(mesh.position, {
        x: mesh.userData.targetX,
        y: mesh.userData.targetY,
        z: mesh.userData.targetZ,
        duration: 1.02,
        ease: "expo.out"
      }, inAt);
      masterTl.to(mesh.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 1.02,
        ease: "expo.out"
      }, inAt);
      masterTl.to(mesh.rotation, {
        x: 0,
        y: 0,
        z: 0,
        duration: 1.05,
        ease: "expo.out"
      }, inAt);
    });

    // Reverse studio light sweep across "PORTFOLIO"
    masterTl.to(sweepLight.position, {
      x: -6.0,
      duration: 1.25,
      ease: "power1.inOut"
    }, 4.65);

    // Phase 5 (5.00s - 6.75s): Starfield + Subtitle + Continuous Camera Push into Hero
    masterTl.to(farMat, {
      opacity: 0.85,
      duration: 0.95,
      ease: "power2.out"
    }, 5.0);
    masterTl.to(nearMat, {
      opacity: 0.55,
      duration: 1.05,
      ease: "power2.out"
    }, 5.05);

    if (roleSubtitle) {
      masterTl.fromTo(
        roleSubtitle,
        { opacity: 0, y: 18, letterSpacing: "0.44em" },
        {
          opacity: 1,
          y: 0,
          letterSpacing: isPortraitMobile ? "0.2em" : "0.34em",
          duration: 0.75,
          ease: "expo.out"
        },
        5.16
      );
    }

    masterTl.to(camera.position, {
      z: baseZ - 1.35,
      y: 0.04,
      duration: 1.05,
      ease: "power2.inOut"
    }, 5.72);
  } catch (err) {
    cleanup();
    if (!isFinished) {
      fallbackTimers = runFallbackIntro(
        { fallbackStage, fallbackName, fallbackTitle, fallbackSub, centerCircle },
        finishIntro
      );
    }
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initThreeCinematicIntro, { once: true });
} else {
  initThreeCinematicIntro();
}
