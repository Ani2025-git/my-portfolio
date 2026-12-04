/* ==========================================================================
   PREMIUM 3D KINETIC TYPOGRAPHY ENTRY ANIMATION (THREE.JS + GSAP)
   5-Phase Sequence (~6.7s):
   1. Black screen + central white circle
   2. Abstract 3D exclamation sculpture formation
   3. Metallic chrome 3D letters assembling into Mr. Ani
   4. 3D transformation into PORTFOLIO
   5. FULL STACK DEVELOPER + glowing star particles -> Hero reveal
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

function createStarTexture(THREE) {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.28, "rgba(255, 255, 255, 0.85)");
  grad.addColorStop(0.65, "rgba(215, 225, 255, 0.2)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createChromeMaterial(THREE, baseProps = {}) {
  return new THREE.MeshStandardMaterial({
    color: 0xe7ebf2,
    metalness: 0.94,
    roughness: 0.16,
    envMapIntensity: 1.4,
    transparent: true,
    opacity: 1,
    ...baseProps
  });
}

function build3DTextRow(THREE, TextGeometry, font, text, size, depth, gapRatio = 0.14) {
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
      curveSegments: 6,
      bevelEnabled: true,
      bevelThickness: depth * 0.12,
      bevelSize: size * 0.025,
      bevelOffset: 0,
      bevelSegments: 3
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
    const mat = createChromeMaterial(THREE, { opacity: 0 });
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
        duration: 0.72,
        ease: "power2.inOut",
        onComplete: completeDomTransition
      });
    } else if (typeof introEl.animate === "function") {
      const anim = introEl.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 700,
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
    const requiredZ = (maxSceneSpan / 2) / (hFovTan * 0.8);
    camera.userData.baseZ = Math.max(8.5, Math.min(26, requiredZ));
    if (!masterTl || masterTl.time() < 1.8) {
      camera.position.z = camera.userData.baseZ + 1.1;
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
    renderer.toneMappingExposure = 1.28;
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

    camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 11);

    // Cinematic Studio Lighting & Soft Shadows
    const keySpot = new THREE.SpotLight(0xffffff, 68, 45, Math.PI / 4.5, 0.7, 1.3);
    keySpot.position.set(2.5, 6.8, 7.5);
    keySpot.castShadow = true;
    keySpot.shadow.mapSize.set(1024, 1024);
    keySpot.shadow.bias = -0.0005;
    scene.add(keySpot);

    const rimLeft = new THREE.DirectionalLight(0xdbeafe, 2.4);
    rimLeft.position.set(-7, 3.2, -4.5);
    scene.add(rimLeft);

    const fillRight = new THREE.PointLight(0xf8fafc, 22, 30, 1.4);
    fillRight.position.set(5.5, -2.2, 5.5);
    scene.add(fillRight);

    const floorGeom = new THREE.PlaneGeometry(50, 50);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.42 });
    const shadowFloor = new THREE.Mesh(floorGeom, floorMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -2.25;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);
    disposableGeometries.push(floorGeom);
    disposableMaterials.push(floorMat);

    // Phase 2: Abstract 3D Exclamation-Mark-Like Chrome Sculpture
    const exclamationGroup = new THREE.Group();
    exclamationGroup.scale.set(0.01, 0.01, 0.01);
    exclamationGroup.position.set(0, 0.1, -4.2);

    const sculptMat = createChromeMaterial(THREE, { opacity: 0 });
    const stemGeom = new THREE.CylinderGeometry(0.18, 0.075, 1.42, 28);
    const topCapGeom = new THREE.SphereGeometry(0.18, 24, 24);
    const bottomCapGeom = new THREE.SphereGeometry(0.075, 18, 18);
    const dotGeom = new THREE.SphereGeometry(0.175, 28, 28);
    const ringGeom = new THREE.TorusGeometry(0.95, 0.014, 12, 64);

    const stemMesh = new THREE.Mesh(stemGeom, sculptMat);
    stemMesh.position.y = 0.35;
    stemMesh.castShadow = true;

    const topCapMesh = new THREE.Mesh(topCapGeom, sculptMat);
    topCapMesh.position.y = 1.06;
    topCapMesh.castShadow = true;

    const bottomCapMesh = new THREE.Mesh(bottomCapGeom, sculptMat);
    bottomCapMesh.position.y = -0.36;

    const dotMesh = new THREE.Mesh(dotGeom, sculptMat);
    dotMesh.position.y = -0.95;
    dotMesh.castShadow = true;

    const ringMesh = new THREE.Mesh(ringGeom, sculptMat);
    ringMesh.rotation.set(Math.PI * 0.35, Math.PI * 0.18, 0);

    exclamationGroup.add(stemMesh, topCapMesh, bottomCapMesh, dotMesh, ringMesh);
    scene.add(exclamationGroup);
    disposableGeometries.push(stemGeom, topCapGeom, bottomCapGeom, dotGeom, ringGeom);
    disposableMaterials.push(sculptMat);

    // Phase 3: "Mr. Ani" Metallic 3D Letters (Baseline-aligned single row on desktop & mobile)
    const nameGroup = new THREE.Group();
    const nameRow = build3DTextRow(
      THREE,
      TextGeometry,
      font,
      "Mr. Ani",
      isPortraitMobile ? 0.78 : 0.92,
      isPortraitMobile ? 0.24 : 0.28,
      0.13
    );
    const nameLetters = nameRow.letters;
    const nameSpan = nameRow.totalWidth;

    nameLetters.forEach((mesh, idx) => {
      const angle = (idx / Math.max(nameLetters.length, 1)) * Math.PI * 2;
      const radius = 3.8 + (idx % 3) * 1.4;
      mesh.position.set(
        mesh.userData.targetX + Math.cos(angle) * radius,
        mesh.userData.targetY + Math.sin(angle) * (radius * 0.65),
        idx % 2 === 0 ? 4.2 : -6.8
      );
      mesh.rotation.set(
        ((idx % 2 === 0 ? 1 : -1) * Math.PI) * (0.8 + (idx % 3) * 0.35),
        ((idx % 3 === 0 ? -1 : 1) * Math.PI) * (0.9 + (idx % 2) * 0.4),
        ((idx % 2 === 0 ? -1 : 1) * Math.PI) * 0.6
      );
      nameGroup.add(mesh);
      disposableGeometries.push(mesh.geometry);
      disposableMaterials.push(mesh.material);
    });
    scene.add(nameGroup);

    // Phase 4: PORTFOLIO Metallic 3D Letters
    const titleGroup = new THREE.Group();
    const titleRow = build3DTextRow(THREE, TextGeometry, font, "PORTFOLIO", isPortraitMobile ? 0.72 : 1.02, 0.3, 0.16);
    const titleLetters = titleRow.letters;
    titleLetters.forEach((mesh, idx) => {
      mesh.position.set(
        mesh.userData.targetX * 1.15,
        mesh.userData.targetY - 0.35,
        -4.6 - (idx % 3) * 0.7
      );
      mesh.rotation.set(
        -Math.PI * 0.55,
        (idx - titleLetters.length / 2) * 0.16,
        (idx % 2 === 0 ? 0.22 : -0.22)
      );
      titleGroup.add(mesh);
      disposableGeometries.push(mesh.geometry);
      disposableMaterials.push(mesh.material);
    });
    scene.add(titleGroup);

    maxSceneSpan = Math.max(nameSpan, titleRow.totalWidth, 7.5);
    updateResponsiveCameraZ(THREE);
    window.addEventListener("resize", handleResize);

    // Phase 5: Distant Star Particles (Optimized Count)
    const starCount = isPortraitMobile ? 130 : 200;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 30;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 18;
      starPos[i * 3 + 2] = -16 + Math.random() * 18;
    }
    const starGeom = new THREE.BufferGeometry();
    starGeom.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starTexture = createStarTexture(THREE);
    const starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.18,
      map: starTexture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const starField = new THREE.Points(starGeom, starMat);
    scene.add(starField);
    disposableGeometries.push(starGeom);
    disposableMaterials.push(starMat);

    // Render Loop
    const clock = new THREE.Clock();
    function renderLoop() {
      if (isFinished || !renderer) return;
      const dt = clock.getDelta();
      starField.rotation.y += dt * 0.025;
      starField.rotation.x += dt * 0.008;
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderLoop);
    }
    rafId = requestAnimationFrame(renderLoop);

    // Synchronized 5-Phase GSAP Master Timeline (~6.6 seconds)
    const baseZ = camera.userData.baseZ || 11;
    masterTl = gsap.timeline({
      onComplete: () => finishIntro(false)
    });

    // Phase 1 (0.00s - 0.85s): Central white circle appears
    masterTl.to(centerCircle, {
      scale: 1,
      opacity: 1,
      duration: 0.55,
      ease: "power3.out"
    });
    masterTl.to(centerCircle, {
      scale: 0,
      opacity: 0,
      duration: 0.28,
      ease: "power2.in"
    }, 0.72);

    // Phase 2 (0.76s - 1.85s): 3D Exclamation sculpture emerges & rotates
    masterTl.to(sculptMat, {
      opacity: 1,
      duration: 0.35,
      ease: "power2.out"
    }, 0.78);
    masterTl.to(exclamationGroup.scale, {
      x: 1,
      y: 1,
      z: 1,
      duration: 0.85,
      ease: "power3.out"
    }, 0.78);
    masterTl.to(exclamationGroup.position, {
      z: 0.4,
      duration: 0.9,
      ease: "power3.out"
    }, 0.78);
    masterTl.to(exclamationGroup.rotation, {
      y: Math.PI * 1.45,
      x: -0.1,
      duration: 1.05,
      ease: "power2.inOut"
    }, 0.78);
    masterTl.to(exclamationGroup.scale, {
      x: 0.02,
      y: 0.02,
      z: 0.02,
      duration: 0.36,
      ease: "power2.in"
    }, 1.56);
    masterTl.to(sculptMat, {
      opacity: 0,
      duration: 0.3,
      ease: "power2.in"
    }, 1.6);

    // Phase 3 (1.72s - 3.75s): Metallic 3D letters rotate & assemble into Mr. Ani
    masterTl.to(camera.position, {
      z: baseZ,
      duration: 1.8,
      ease: "power2.out"
    }, 1.72);

    nameLetters.forEach((mesh, idx) => {
      const startAt = 1.75 + idx * 0.09;
      masterTl.to(mesh.material, {
        opacity: 1,
        duration: 0.45,
        ease: "power2.out"
      }, startAt);
      masterTl.to(mesh.position, {
        x: mesh.userData.targetX,
        y: mesh.userData.targetY,
        z: mesh.userData.targetZ,
        duration: 1.12,
        ease: "power3.out"
      }, startAt);
      masterTl.to(mesh.rotation, {
        x: 0,
        y: 0,
        z: 0,
        duration: 1.15,
        ease: "power3.out"
      }, startAt);
    });

    masterTl.to(fillRight.position, {
      x: -5.5,
      duration: 1.4,
      ease: "sine.inOut"
    }, 2.4);

    // Phase 4 (3.90s - 5.25s): 3D transformation Mr. Ani -> PORTFOLIO
    nameLetters.forEach((mesh, idx) => {
      const outAt = 3.9 + idx * 0.028;
      masterTl.to(mesh.rotation, {
        x: Math.PI * 0.58,
        y: (idx % 2 === 0 ? 0.65 : -0.65),
        duration: 0.68,
        ease: "power2.in"
      }, outAt);
      masterTl.to(mesh.position, {
        y: mesh.userData.targetY + 0.5,
        z: -3.4,
        duration: 0.68,
        ease: "power2.in"
      }, outAt);
      masterTl.to(mesh.material, {
        opacity: 0,
        duration: 0.52,
        ease: "power2.in"
      }, outAt + 0.14);
    });

    titleLetters.forEach((mesh, idx) => {
      const inAt = 4.18 + idx * 0.05;
      masterTl.to(mesh.material, {
        opacity: 1,
        duration: 0.45,
        ease: "power2.out"
      }, inAt);
      masterTl.to(mesh.position, {
        x: mesh.userData.targetX,
        y: mesh.userData.targetY,
        z: mesh.userData.targetZ,
        duration: 0.95,
        ease: "power3.out"
      }, inAt);
      masterTl.to(mesh.rotation, {
        x: 0,
        y: 0,
        z: 0,
        duration: 0.98,
        ease: "power3.out"
      }, inAt);
    });

    // Phase 5 (5.05s - 6.65s): Star particles, Subtitle & Smooth Hero Reveal
    masterTl.to(starMat, {
      opacity: 0.88,
      duration: 0.9,
      ease: "power2.out"
    }, 5.02);

    if (roleSubtitle) {
      masterTl.to(roleSubtitle, {
        opacity: 1,
        y: 0,
        duration: 0.68,
        ease: "power3.out"
      }, 5.15);
    }

    masterTl.to(camera.position, {
      z: baseZ - 0.95,
      duration: 0.95,
      ease: "power2.inOut"
    }, 5.75);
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
