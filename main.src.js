// Ensure GSAP and ScrollTrigger are loaded
gsap.registerPlugin(ScrollTrigger);

/* =========================================================================
   1. GLOBAL SYSTEM SETUP
   ========================================================================= */
const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
window.addEventListener('mousemove', (e) => {
  mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
});

// Update scroll progress bar
window.addEventListener('scroll', () => {
  const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
  const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const scrolled = (winScroll / height) * 100;
  const progressBar = document.querySelector('.scroll-progress');
  if (progressBar) progressBar.style.width = scrolled + '%';
  
  // Header scrolled state
  const header = document.querySelector('header');
  if (header) {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
});

/* =========================================================================
   2. HERO 3D BLOB ENGINE (LOCAL CANVAS)
   ========================================================================= */
(function initHeroBlob() {
  const container = document.getElementById('hero-3d');
  if (!container || !window.THREE) return;

  const width = container.clientWidth || 240;
  const height = container.clientHeight || 170;

  const scene = new THREE.Scene();
  
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(0, 0, 5.5);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Geometry: detailed icosahedron
  const geometry = new THREE.IcosahedronGeometry(1.5, 6);
  const basePos = geometry.attributes.position.array.slice();

  // Premium Physical Material (Glassmorphism + Iridescence color)
  const material = new THREE.MeshPhysicalMaterial({
    color: 0xff5a3c,
    roughness: 0.1,
    metalness: 0.1,
    transmission: 0.9,
    thickness: 1.2,
    ior: 1.45,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    sheen: 1.0,
    sheenColor: 0x17c3b2
  });

  const blob = new THREE.Mesh(geometry, material);
  scene.add(blob);

  // Lights
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
  dirLight.position.set(5, 5, 5);
  scene.add(dirLight);

  const cyanLight = new THREE.PointLight(0x17c3b2, 1.8, 15);
  cyanLight.position.set(-4, -2, 3);
  scene.add(cyanLight);

  const coralLight = new THREE.PointLight(0xff5a3c, 1.2, 15);
  coralLight.position.set(2, -3, 2);
  scene.add(coralLight);

  scene.add(new THREE.AmbientLight(0xffffff, 0.4));

  // Blob Animation Loop
  const clock = new THREE.Clock();
  let hoverActive = false;

  container.addEventListener('mouseenter', () => { hoverActive = true; });
  container.addEventListener('mouseleave', () => { hoverActive = false; });

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Lerp mouse interaction
    mouse.x += (mouse.targetX - mouse.x) * 0.1;
    mouse.y += (mouse.targetY - mouse.y) * 0.1;

    // Morph vertices using mathematical noise functions
    const pos = geometry.attributes.position;
    const speed = hoverActive ? 2.5 : 1.2;
    const noiseScale = hoverActive ? 0.14 : 0.08;

    for (let i = 0; i < pos.count; i++) {
      const ix = i * 3;
      const x = basePos[ix];
      const y = basePos[ix + 1];
      const z = basePos[ix + 2];

      const len = Math.sqrt(x*x + y*y + z*z);
      const nx = x / len;
      const ny = y / len;
      const nz = z / len;

      const wave = Math.sin(nx * 3 + t * speed) +
                   Math.cos(ny * 4 + t * (speed * 0.8)) +
                   Math.sin(nz * 2 + t * (speed * 1.2));
      const scale = 1 + wave * noiseScale;

      pos.setXYZ(i, x * scale, y * scale, z * scale);
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();

    // Auto rotation & mouse tilt
    blob.rotation.y = t * 0.15 + mouse.x * 0.4;
    blob.rotation.x = Math.sin(t * 0.25) * 0.1 + mouse.y * 0.3;

    // React to hover scale
    const targetScale = hoverActive ? 1.15 : 1.0;
    blob.scale.x += (targetScale - blob.scale.x) * 0.1;
    blob.scale.y += (targetScale - blob.scale.y) * 0.1;
    blob.scale.z += (targetScale - blob.scale.z) * 0.1;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
})();

/* =========================================================================
   3. GLOBAL FIXED BACKGROUND CANVAS (DRIFTING COSMIC DUST)
   ========================================================================= */
(function initBackgroundStarfield() {
  const canvas = document.getElementById('webgl-canvas');
  if (!canvas || !window.THREE) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 10);

  const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Starfield
  const starCount = 350;
  const starGeo = new THREE.BufferGeometry();
  const starPositions = new Float32Array(starCount * 3);

  for (let i = 0; i < starCount * 3; i += 3) {
    starPositions[i] = (Math.random() - 0.5) * 35;
    starPositions[i + 1] = (Math.random() - 0.5) * 60;
    starPositions[i + 2] = (Math.random() - 0.5) * 15 - 5;
  }

  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));

  // Create clean circle texture
  const canvasTexture = document.createElement('canvas');
  canvasTexture.width = 16;
  canvasTexture.height = 16;
  const ctx = canvasTexture.getContext('2d');
  const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 16);
  const pTexture = new THREE.CanvasTexture(canvasTexture);

  const starMat = new THREE.PointsMaterial({
    size: 0.15,
    map: pTexture,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const starParticles = new THREE.Points(starGeo, starMat);
  scene.add(starParticles);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Mouse tilt parallax on background
    mouse.x += (mouse.targetX - mouse.x) * 0.05;
    mouse.y += (mouse.targetY - mouse.y) * 0.05;

    camera.position.x += (mouse.x * 0.8 - camera.position.x) * 0.05;
    camera.position.y += (-mouse.y * 0.5 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);

    starParticles.rotation.y = t * 0.005;
    starParticles.rotation.x = Math.sin(t * 0.004) * 0.02;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();

/* =========================================================================
   4. NAVBAR spinning 3D LOGO
   ========================================================================= */
(function initLogo3D() {
  const container = document.getElementById('logo-3d');
  if (!container || !window.THREE) return;

  const w = container.clientWidth, h = container.clientHeight;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
  camera.position.set(0, 0, 3.0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
  dirLight.position.set(1, 2, 1);
  scene.add(dirLight);

  // Octahedron crystal logo shape
  const geo = new THREE.OctahedronGeometry(0.85, 0);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xff5a3c,
    roughness: 0.1,
    metalness: 0.1,
    transmission: 0.9,
    thickness: 0.5,
    clearcoat: 1.0
  });
  const mesh = new THREE.Mesh(geo, mat);
  scene.add(mesh);

  let hovered = false;
  const logoLink = container.closest('.logo');
  if (logoLink) {
    logoLink.addEventListener('mouseenter', () => { hovered = true; });
    logoLink.addEventListener('mouseleave', () => { hovered = false; });
  }

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    const speed = hovered ? 3.5 : 0.8;
    mesh.rotation.y += speed * 0.025;
    mesh.rotation.x = Math.sin(t) * 0.2;

    const scale = hovered ? 1.15 : 1.0;
    mesh.scale.set(
      mesh.scale.x + (scale - mesh.scale.x) * 0.15,
      mesh.scale.y + (scale - mesh.scale.y) * 0.15,
      mesh.scale.z + (scale - mesh.scale.z) * 0.15
    );

    renderer.render(scene, camera);
  }
  animate();
})();

/* =========================================================================
   5. STATS CARDS 3D spinning SHAPES
   ========================================================================= */
(function initStats3D() {
  const geometries = [
    new THREE.TorusGeometry(0.48, 0.16, 8, 24),            // Torus
    new THREE.ConeGeometry(0.55, 0.95, 4),                 // Cone
    new THREE.OctahedronGeometry(0.6, 0),                  // Octahedron
    new THREE.IcosahedronGeometry(0.58, 1)                 // Sphere
  ];

  const colors = [0xff5a3c, 0x17c3b2, 0xa855f7, 0xff8c75];

  for (let i = 1; i <= 4; i++) {
    const container = document.getElementById(`stat-3d-${i}`);
    if (!container || !window.THREE) continue;

    const w = container.clientWidth, h = container.clientHeight;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.set(0, 0, 2.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.4));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(1, 2, 1);
    scene.add(dirLight);

    const mat = new THREE.MeshStandardMaterial({
      color: colors[i - 1],
      roughness: 0.2,
      metalness: 0.1,
      emissive: colors[i - 1],
      emissiveIntensity: 0.8
    });

    const mesh = new THREE.Mesh(geometries[i - 1], mat);
    scene.add(mesh);

    let hovered = false;
    const card = container.closest('.stat-card');
    if (card) {
      card.addEventListener('mouseenter', () => { hovered = true; });
      card.addEventListener('mouseleave', () => { hovered = false; });
    }

    function animate() {
      requestAnimationFrame(animate);

      const speed = hovered ? 4.0 : 1.0;
      mesh.rotation.y += speed * 0.015;
      mesh.rotation.x += speed * 0.01;

      mat.emissiveIntensity = hovered ? 2.0 : 0.8;

      const scale = hovered ? 1.22 : 1.0;
      mesh.scale.set(
        mesh.scale.x + (scale - mesh.scale.x) * 0.1,
        mesh.scale.y + (scale - mesh.scale.y) * 0.1,
        mesh.scale.z + (scale - mesh.scale.z) * 0.1
      );

      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
      const width = container.clientWidth, height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
  }
})();

/* =========================================================================
   6. INLINE SERVICES VIEWPORT ENGINES
   ========================================================================= */
// 6.1 Websites Card Canvas (Fitted to box bounds)
(function initServiceWeb() {
  const container = document.getElementById('service-3d-web');
  if (!container || !window.THREE) return;

  const w = container.clientWidth, h = container.clientHeight;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
  camera.position.set(0, 0, 4.0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(2, 4, 3);
  scene.add(dirLight);
  const cyanLight = new THREE.PointLight(0x17c3b2, 1.5, 10);
  cyanLight.position.set(-2, -1, 2);
  scene.add(cyanLight);

  // Scaled down Plane geometry to fit box nicely without clipping
  const geo = new THREE.PlaneGeometry(2.4, 2.4, 16, 16);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x17c3b2,
    wireframe: true,
    side: THREE.DoubleSide
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 3;
  scene.add(mesh);

  const clock = new THREE.Clock();
  let hovered = false;
  const card = container.closest('.service-card');
  if (card) {
    card.addEventListener('mouseenter', () => { hovered = true; });
    card.addEventListener('mouseleave', () => { hovered = false; });
  }

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    const speed = hovered ? 3.0 : 1.2;
    
    const targetScale = hovered ? 1.12 : 1.0;
    mesh.scale.set(
      mesh.scale.x + (targetScale - mesh.scale.x) * 0.1,
      mesh.scale.y + (targetScale - mesh.scale.y) * 0.1,
      mesh.scale.z + (targetScale - mesh.scale.z) * 0.1
    );

    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = Math.sin(x * 1.5 + t * speed) * Math.cos(y * 1.5 + t * (speed * 0.9)) * 0.18;
      pos.setZ(i, z);
    }
    pos.needsUpdate = true;
    mesh.rotation.z = t * 0.08;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    const width = container.clientWidth, height = container.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });
})();

// 6.2 Presentation PPT Card Canvas
(function initServicePPT() {
  const container = document.getElementById('service-3d-ppt');
  if (!container || !window.THREE) return;

  const w = container.clientWidth, h = container.clientHeight;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
  camera.position.set(0, 0, 4.5);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(2, 4, 3);
  scene.add(dirLight);

  const group = new THREE.Group();
  scene.add(group);

  const plateGeo = new THREE.BoxGeometry(1.3, 1.8, 0.05);
  const plateColors = [0xff5a3c, 0x17c3b2, 0xa855f7];
  const plates = [];

  for (let i = 0; i < 3; i++) {
    const plateMat = new THREE.MeshPhysicalMaterial({
      color: plateColors[i],
      roughness: 0.1,
      metalness: 0.1,
      transmission: 0.95,
      thickness: 0.3,
      clearcoat: 0.8
    });
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.position.set((i - 1) * 0.35, 0, -i * 0.25);
    plate.rotation.y = (i - 1) * 0.15;
    group.add(plate);
    plates.push(plate);
  }

  const clock = new THREE.Clock();
  let hovered = false;
  const card = container.closest('.service-card');
  if (card) {
    card.addEventListener('mouseenter', () => { hovered = true; });
    card.addEventListener('mouseleave', () => { hovered = false; });
  }

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    group.rotation.y = Math.sin(t * 0.4) * 0.2;
    group.rotation.x = Math.cos(t * 0.25) * 0.1;

    plates.forEach((p, idx) => {
      const targetY = hovered ? (idx - 1) * 0.28 + 0.12 : 0;
      const targetZ = hovered ? -idx * 0.45 : -idx * 0.25;
      const targetRotY = hovered ? (idx - 1) * 0.32 : (idx - 1) * 0.15;
      
      p.position.y += (targetY - p.position.y) * 0.1;
      p.position.z += (targetZ - p.position.z) * 0.1;
      p.rotation.y += (targetRotY - p.rotation.y) * 0.1;
    });

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    const width = container.clientWidth, height = container.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });
})();

// 6.3 Digital Projects Zip Card Canvas
(function initServiceZip() {
  const container = document.getElementById('service-3d-zip');
  if (!container || !window.THREE) return;

  const w = container.clientWidth, h = container.clientHeight;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
  camera.position.set(0, 0, 4);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(2, 4, 3);
  scene.add(dirLight);

  const group = new THREE.Group();
  scene.add(group);

  // Outer wireframe box
  const outerCubeGeo = new THREE.BoxGeometry(1.5, 1.5, 1.5);
  const edges = new THREE.EdgesGeometry(outerCubeGeo);
  const cubeLines = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xa855f7, linewidth: 2 }));
  group.add(cubeLines);

  // Inner solid core
  const innerCoreGeo = new THREE.IcosahedronGeometry(0.5, 3);
  const innerCoreMat = new THREE.MeshStandardMaterial({
    color: 0xff5a3c,
    emissive: 0xff5a3c,
    emissiveIntensity: 1.2,
    roughness: 0.2
  });
  const innerCore = new THREE.Mesh(innerCoreGeo, innerCoreMat);
  group.add(innerCore);

  const clock = new THREE.Clock();
  let hovered = false;
  const card = container.closest('.service-card');
  if (card) {
    card.addEventListener('mouseenter', () => { hovered = true; });
    card.addEventListener('mouseleave', () => { hovered = false; });
  }

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    
    const rotSpeed = hovered ? 1.2 : 0.4;
    group.rotation.x += rotSpeed * 0.02;
    group.rotation.y += rotSpeed * 0.015;

    const scaleVal = hovered ? 1.25 : 1.0;
    group.scale.x += (scaleVal - group.scale.x) * 0.1;
    group.scale.y += (scaleVal - group.scale.y) * 0.1;
    group.scale.z += (scaleVal - group.scale.z) * 0.1;

    const corePulse = 1.0 + Math.sin(t * (hovered ? 6.0 : 3.0)) * 0.08;
    innerCore.scale.set(corePulse, corePulse, corePulse);
    innerCore.material.emissiveIntensity = hovered ? 2.5 : 1.2;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    const width = container.clientWidth, height = container.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });
})();

// 6.4 Game Development Card Canvas
(function initServiceGame() {
  const container = document.getElementById('service-3d-game');
  if (!container || !window.THREE) return;

  const w = container.clientWidth, h = container.clientHeight;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
  camera.position.set(0, 0, 4);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(2, 4, 3);
  scene.add(dirLight);

  // Group to rotate gamepad
  const padGroup = new THREE.Group();
  scene.add(padGroup);

  // Gamepad Body Material (frosted ink look)
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x1c1408,
    roughness: 0.2,
    metalness: 0.1,
    transmission: 0.7,
    thickness: 0.5,
    clearcoat: 0.8
  });

  // Base Pad Shape
  const padBaseGeo = new THREE.BoxGeometry(1.4, 0.9, 0.3);
  const padBase = new THREE.Mesh(padBaseGeo, bodyMat);
  padGroup.add(padBase);

  // Left Grip Handle
  const leftGripGeo = new THREE.CylinderGeometry(0.2, 0.26, 0.8, 12);
  const leftGrip = new THREE.Mesh(leftGripGeo, bodyMat);
  leftGrip.position.set(-0.65, -0.3, 0);
  leftGrip.rotation.z = Math.PI / 8;
  padGroup.add(leftGrip);

  // Right Grip Handle
  const rightGrip = leftGrip.clone();
  rightGrip.position.set(0.65, -0.3, 0);
  rightGrip.rotation.z = -Math.PI / 8;
  padGroup.add(rightGrip);

  // D-pad (cross shape)
  const dpadMat = new THREE.MeshStandardMaterial({ color: 0xfdf1dd, roughness: 0.4 });
  const dpadV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.1), dpadMat);
  const dpadH = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.1), dpadMat);
  dpadV.position.set(-0.4, 0.12, 0.16);
  dpadH.position.set(-0.4, 0.12, 0.16);
  padGroup.add(dpadV);
  padGroup.add(dpadH);

  // Action Buttons (ABXY clusters)
  const btnMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.3 });
  const btnGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.06, 8);
  const bA = new THREE.Mesh(btnGeo, btnMat); bA.position.set(0.4, 0.0, 0.16); bA.rotation.x = Math.PI / 2;
  const bB = new THREE.Mesh(btnGeo, btnMat); bB.position.set(0.5, 0.1, 0.16); bB.rotation.x = Math.PI / 2;
  const bX = new THREE.Mesh(btnGeo, btnMat); bX.position.set(0.3, 0.1, 0.16); bX.rotation.x = Math.PI / 2;
  const bY = new THREE.Mesh(btnGeo, btnMat); bY.position.set(0.4, 0.2, 0.16); bY.rotation.x = Math.PI / 2;
  padGroup.add(bA, bB, bX, bY);

  // Joysticks
  const stickBaseMat = new THREE.MeshStandardMaterial({ color: 0x1c1408 });
  const stickGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.18, 8);
  
  const leftStickGroup = new THREE.Group();
  leftStickGroup.position.set(-0.25, -0.15, 0.15);
  const leftStickBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 8), stickBaseMat);
  leftStickBase.rotation.x = Math.PI / 2;
  const leftStick = new THREE.Mesh(stickGeo, stickBaseMat);
  leftStick.position.set(0, 0, 0.08); leftStick.rotation.x = Math.PI / 2;
  const leftStickCap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), new THREE.MeshStandardMaterial({ color: 0x17c3b2 }));
  leftStickCap.position.set(0, 0, 0.16);
  leftStickGroup.add(leftStickBase, leftStick, leftStickCap);
  padGroup.add(leftStickGroup);

  const rightStickGroup = new THREE.Group();
  rightStickGroup.position.set(0.25, -0.15, 0.15);
  const rightStickBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 8), stickBaseMat);
  rightStickBase.rotation.x = Math.PI / 2;
  const rightStick = new THREE.Mesh(stickGeo, stickBaseMat);
  rightStick.position.set(0, 0, 0.08); rightStick.rotation.x = Math.PI / 2;
  const rightStickCap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), new THREE.MeshStandardMaterial({ color: 0xff5a3c }));
  rightStickCap.position.set(0, 0, 0.16);
  rightStickGroup.add(rightStickBase, rightStick, rightStickCap);
  padGroup.add(rightStickGroup);

  const clock = new THREE.Clock();
  let hovered = false;
  const card = container.closest('.service-card');
  if (card) {
    card.addEventListener('mouseenter', () => { hovered = true; });
    card.addEventListener('mouseleave', () => { hovered = false; });
  }

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    const rotSpeed = hovered ? 1.5 : 0.4;
    padGroup.rotation.y += rotSpeed * 0.015;
    padGroup.rotation.x = Math.sin(t * 0.5) * 0.15;

    // Joystick wiggles on hover
    leftStickGroup.rotation.y = Math.sin(t * (hovered ? 6 : 2)) * 0.2;
    leftStickGroup.rotation.x = Math.cos(t * (hovered ? 6 : 2)) * 0.2;
    rightStickGroup.rotation.y = Math.cos(t * (hovered ? 6 : 2.5)) * 0.2;
    rightStickGroup.rotation.x = Math.sin(t * (hovered ? 6 : 2.5)) * 0.2;

    const scaleVal = hovered ? 1.25 : 1.0;
    padGroup.scale.set(
      padGroup.scale.x + (scaleVal - padGroup.scale.x) * 0.1,
      padGroup.scale.y + (scaleVal - padGroup.scale.y) * 0.1,
      padGroup.scale.z + (scaleVal - padGroup.scale.z) * 0.1
    );

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    const width = container.clientWidth, height = container.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });
})();

/* =========================================================================
   7. SERVICES HOVER GLOW INTERACTION (2x2 GRID ACCENTS)
   ========================================================================= */
(function initServicesHoverGlow() {
  const cards = document.querySelectorAll('.service-card');
  const glowBg = document.querySelector('.services-glow-bg');
  const colors = [
    'radial-gradient(circle, rgba(23, 195, 178, 0.18) 0%, transparent 70%)', // Web: Cyan
    'radial-gradient(circle, rgba(255, 90, 60, 0.18) 0%, transparent 70%)', // PPT: Coral
    'radial-gradient(circle, rgba(168, 85, 247, 0.18) 0%, transparent 70%)', // Zip: Purple
    'radial-gradient(circle, rgba(244, 63, 94, 0.18) 0%, transparent 70%)'   // Game: Pink
  ];

  cards.forEach((card, idx) => {
    card.addEventListener('mouseenter', () => {
      if (glowBg) {
        glowBg.style.background = colors[idx];
      }
    });
  });
})();

/* =========================================================================
   8. PROCESS SECTION FRONT-ALIGNED TIMELINE
   ========================================================================= */
(function initProcessTimeline() {
  const container = document.getElementById('process-timeline-3d');
  if (!container || !window.THREE) return;

  let w = container.clientWidth || window.innerWidth;
  let h = container.clientHeight || 60;
  const scene = new THREE.Scene();
  
  const camera = new THREE.PerspectiveCamera(30, w / h, 0.1, 100);
  camera.position.set(0, 0, 8);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(0, 5, 5);
  scene.add(dirLight);

  const timelineGroup = new THREE.Group();
  scene.add(timelineGroup);

  const nodeGeo = new THREE.IcosahedronGeometry(0.24, 3);
  const nodes = [];
  let pathMesh = null;

  // Mathematically calculated column positions to resolve initial page load navbar overlap
  function updateTimelineLayout() {
    w = container.clientWidth || window.innerWidth;
    h = container.clientHeight || 60;
    
    if (pathMesh) {
      timelineGroup.remove(pathMesh);
      pathMesh.geometry.dispose();
    }

    const points3D = [];
    const stepCount = 5;

    for (let idx = 0; idx < stepCount; idx++) {
      // Symmetrical division coordinates (resolves hidden element bounding box errors!)
      const pixelX = (idx + 0.5) * (w / stepCount);
      const pixelY = h / 2;

      const normX = (pixelX / w) * 2 - 1;
      const normY = -(pixelY / h) * 2 + 1;

      const vFOV = THREE.MathUtils.degToRad(camera.fov);
      const visibleHeight = 2 * Math.tan(vFOV / 2) * camera.position.z;
      const visibleWidth = visibleHeight * camera.aspect;

      const posX = normX * (visibleWidth / 2);
      const posY = normY * (visibleHeight / 2);

      const pos3D = new THREE.Vector3(posX, posY, 0);
      points3D.push(pos3D);

      let node = nodes[idx];
      if (!node) {
        const isCyan = idx >= 3;
        const nodeMat = new THREE.MeshPhysicalMaterial({
          color: isCyan ? 0x17c3b2 : 0xff5a3c,
          emissive: isCyan ? 0x17c3b2 : 0xff5a3c,
          emissiveIntensity: 0.8,
          roughness: 0.15,
          transmission: 0.8
        });
        node = new THREE.Mesh(nodeGeo, nodeMat);
        timelineGroup.add(node);
        nodes[idx] = node;
      }
      node.position.copy(pos3D);
    }

    if (points3D.length > 1) {
      const pathCurve = new THREE.CatmullRomCurve3(points3D);
      const pathGeo = new THREE.TubeGeometry(pathCurve, 64, 0.03, 8, false);
      const pathMat = new THREE.MeshStandardMaterial({
        color: 0xff5a3c,
        emissive: 0xff5a3c,
        emissiveIntensity: 0.3
      });
      pathMesh = new THREE.Mesh(pathGeo, pathMat);
      timelineGroup.add(pathMesh);
    }
  }

  updateTimelineLayout();

  // Robust resizing hooks
  window.addEventListener('resize', () => {
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 60;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    updateTimelineLayout();
  });

  // Call on full window load to guarantee proper reflow measurements
  window.addEventListener('load', updateTimelineLayout);

  // Setup ScrollTrigger for timeline self-drawing animations
  gsap.fromTo(timelineGroup.scale,
    { x: 0 },
    {
      x: 1,
      duration: 1.6,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".commits-container",
        start: "top 85%",
        once: true
      }
    }
  );

  nodes.forEach((node, idx) => {
    gsap.fromTo(node.scale,
      { x: 0, y: 0, z: 0 },
      {
        x: 1, y: 1, z: 1,
        delay: idx * 0.2,
        duration: 0.8,
        ease: "back.out(1.7)",
        scrollTrigger: {
          trigger: ".commits-container",
          start: "top 85%",
          once: true
        }
      }
    );
  });

  // Stagger node expansion on card hover
  const commits = document.querySelectorAll('.commit');
  commits.forEach((commit, idx) => {
    commit.addEventListener('mouseenter', () => {
      const node = nodes[idx];
      if (node) {
        gsap.to(node.scale, { x: 1.5, y: 1.5, z: 1.5, duration: 0.3 });
        node.material.emissiveIntensity = 2.2;
      }
    });
    commit.addEventListener('mouseleave', () => {
      const node = nodes[idx];
      if (node) {
        gsap.to(node.scale, { x: 1.0, y: 1.0, z: 1.0, duration: 0.3 });
        node.material.emissiveIntensity = 0.8;
      }
    });
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    nodes.forEach((node, idx) => {
      node.rotation.y = t * (0.3 + idx * 0.1);
      const pulse = 1.0 + Math.sin(t * 2.5 + idx) * 0.05;
      if (node.scale.x < 1.1) {
        node.scale.set(pulse, pulse, pulse);
      }
    });

    renderer.render(scene, camera);
  }
  animate();
})();

/* =========================================================================
   9. CONTACT PORTAL (INLINE PARTICLE VORTEX)
   ========================================================================= */
(function initContactPortal() {
  const container = document.getElementById('contact-3d-portal');
  if (!container || !window.THREE) return;

  const w = container.clientWidth, h = container.clientHeight;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
  camera.position.set(0, 0, 6);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(w, h);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const canvasTexture = document.createElement('canvas');
  canvasTexture.width = 16;
  canvasTexture.height = 16;
  const ctx = canvasTexture.getContext('2d');
  const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 16);
  const pTexture = new THREE.CanvasTexture(canvasTexture);

  const count = 1200;
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const data = [];

  for (let i = 0; i < count; i++) {
    const r = 0.4 + Math.random() * 2.8;
    const theta = Math.random() * Math.PI * 2;
    const yVal = (Math.random() - 0.5) * 0.3;

    const idx = i * 3;
    positions[idx] = Math.cos(theta) * r;
    positions[idx + 1] = yVal;
    positions[idx + 2] = Math.sin(theta) * r;

    data.push({
      radius: r,
      angle: theta,
      speed: (1.2 / r) * 0.015 + 0.004,
      y: yVal
    });
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.14,
    map: pTexture,
    color: 0xff5a3c,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const vortex = new THREE.Points(geo, mat);
  scene.add(vortex);

  const portalMouse = { x: 0, y: 0, targetX: 0, targetY: 0, active: false };
  
  container.addEventListener('mousemove', (e) => {
    const rect = container.getBoundingClientRect();
    portalMouse.targetX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    portalMouse.targetY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    portalMouse.active = true;
  });

  container.addEventListener('mouseleave', () => {
    portalMouse.active = false;
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    portalMouse.x += (portalMouse.targetX - portalMouse.x) * 0.1;
    portalMouse.y += (portalMouse.targetY - portalMouse.y) * 0.1;

    const target3D = new THREE.Vector3(portalMouse.x * 3.5, portalMouse.y * 2.0, 0);
    const posAttr = geo.attributes.position;

    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      const pData = data[i];

      pData.angle += pData.speed;

      let targetX = Math.cos(pData.angle) * pData.radius;
      let targetY = pData.y;
      let targetZ = Math.sin(pData.angle) * pData.radius;

      if (portalMouse.active) {
        const currentPos = new THREE.Vector3(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
        const dist = currentPos.distanceTo(target3D);

        if (dist < 2.5) {
          const pull = (2.5 - dist) * 0.08;
          targetX += (target3D.x - targetX) * pull;
          targetY += (target3D.y - targetY) * pull;
          targetZ += (target3D.z - targetZ) * pull;
          
          mat.color.setHex(0x17c3b2);
        } else {
          mat.color.setHex(0xff5a3c);
        }
      } else {
        mat.color.setHex(0xff5a3c);
      }

      posAttr.setXYZ(i, 
        posAttr.getX(i) + (targetX - posAttr.getX(i)) * 0.1,
        posAttr.getY(i) + (targetY - posAttr.getY(i)) * 0.1,
        posAttr.getZ(i) + (targetZ - posAttr.getZ(i)) * 0.1
      );
    }
    posAttr.needsUpdate = true;

    vortex.rotation.y = t * 0.05;
    vortex.rotation.x = Math.sin(t * 0.1) * 0.1;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    const width = container.clientWidth, height = container.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });
})();

/* =========================================================================
   10. SCROLL REVEAL ANIMATIONS (AOS TRANSITION TRIGGERS)
   ========================================================================= */
(function initScrollReveals() {
  document.querySelectorAll('[data-aos]').forEach(el => {
    const delay = el.getAttribute('data-aos-delay');
    if (delay) {
      el.style.transitionDelay = `${delay}ms`;
    }

    ScrollTrigger.create({
      trigger: el,
      start: "top 88%",
      onEnter: () => el.classList.add('aos-animate'),
      once: true
    });
  });
})();

/* =========================================================================
   11. INTERACTIVE TEXT SCRAMBLE / GLITCH SYSTEM
   ========================================================================= */
(function initTextScramble() {
  const scrambleElements = document.querySelectorAll('h1.hero-title .row, .section h2, .service-card h3, .commit h4, .logo span');
  
  scrambleElements.forEach(el => {
    const originalText = el.textContent;
    const chars = '!<>-_\\/[]{}—=+*^?#________';
    let frame = 0;
    let intervalId = null;

    el.addEventListener('mouseenter', () => {
      if (intervalId) clearInterval(intervalId);
      frame = 0;
      intervalId = setInterval(() => {
        let scrambled = '';
        let completeCount = 0;
        for (let i = 0; i < originalText.length; i++) {
          if (originalText[i] === ' ' || originalText[i] === '\n') {
            scrambled += originalText[i];
            completeCount++;
            continue;
          }
          if (i < frame) {
            scrambled += originalText[i];
            completeCount++;
          } else {
            scrambled += chars[Math.floor(Math.random() * chars.length)];
          }
        }
        el.textContent = scrambled;
        frame += 2;
        if (completeCount >= originalText.length) {
          clearInterval(intervalId);
          el.textContent = originalText;
        }
      }, 30);
    });

    el.addEventListener('mouseleave', () => {
      if (intervalId) clearInterval(intervalId);
      el.textContent = originalText;
    });
  });
})();

/* =========================================================================
   12. CONTACT FORM SUBMISSION HANDLING (WEB3FORMS)
   ========================================================================= */
(function handleForm() {
  const form = document.getElementById('requestForm');
  const statusEl = document.getElementById('formStatus');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const btn = form.querySelector('.submit-btn');
    const originalText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Sending request...';
    
    if (statusEl) {
      statusEl.textContent = '';
      statusEl.className = 'form-status';
    }

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        // ── Save to Backend API ──
        fetch('/api/submissions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).catch(err => console.log('Backend sync offline/fallback'));

        // ── Backup to localStorage ──
        const STORAGE_KEY = 'code_error_submissions';
        let submissions = [];
        try { submissions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch(e) {}
        submissions.push({
          name: payload.name || '',
          email: payload.email || '',
          phone: payload.phone || '',
          project_type: payload.project_type || '',
          budget: payload.budget || '',
          currency: payload.currency || 'INR',
          details: payload.details || '',
          timestamp: new Date().toLocaleString()
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));

        if (statusEl) {
          statusEl.textContent = "Thanks! We will get back to you within 24 hours.";
          statusEl.className = 'form-status ok';
        }
        form.reset();
      } else {
        if (statusEl) {
          statusEl.textContent = data.message || 'Something went wrong. Please try again.';
          statusEl.className = 'form-status err';
        }
      }
    })
    .catch(() => {
      if (statusEl) {
        statusEl.textContent = 'Network error. Please check your connection.';
        statusEl.className = 'form-status err';
      }
    })
    .finally(() => {
      btn.disabled = false;
      btn.textContent = originalText;
    });
  });
})();

/* =========================================================================
   13. CARD 3D PARALLAX TILT EFFECTS
   ========================================================================= */
(function initTiltEffects() {
  const cards = document.querySelectorAll('.service-card, .form-card, .why-card');
  cards.forEach(card => {
    card.style.transition = 'transform 0.15s ease-out';
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const xc = rect.width / 2;
      const yc = rect.height / 2;
      const tiltX = -(yc - y) / 16;
      const tiltY = (xc - x) / 16;
      card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-5px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform 0.5s ease';
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
    });
  });
})();
