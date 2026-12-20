import * as THREE from "three";
import { books, categories } from "./books.js";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x17110c);
scene.fog = new THREE.FogExp2(0x17110c, 0.027);

const camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 1.65, 7);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.body.appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight(0xffdca8, 0x21150d, 1.45);
scene.add(hemi);

const warm = new THREE.PointLight(0xffc77c, 70, 35, 2);
warm.position.set(0, 5.7, 0);
warm.castShadow = true;
scene.add(warm);

const fill = new THREE.PointLight(0x8aa6a0, 14, 22, 2);
fill.position.set(0, 3, -9);
scene.add(fill);

const materials = {
  wood: new THREE.MeshStandardMaterial({ color: 0x49301d, roughness: 0.78 }),
  darkWood: new THREE.MeshStandardMaterial({ color: 0x2c1b11, roughness: 0.8 }),
  floor: new THREE.MeshStandardMaterial({ color: 0x39291c, roughness: 0.88 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xb38a4c, metalness: 0.45, roughness: 0.4 })
};

const bookMats = [
  0x6b2925, 0x294a42, 0x343d67, 0x8b6634,
  0x563c5d, 0x8a4b2f, 0x344c5b, 0x6a5832
].map(color => new THREE.MeshStandardMaterial({ color, roughness: 0.72 }));

function box(w, h, d, mat, x, y, z, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

// LIBRARY ROOM
box(24, 0.35, 28, materials.floor, 0, -0.2, -5, false);
box(24, 8, 0.4, materials.darkWood, 0, 3.8, -19, false);
box(0.4, 8, 28, materials.darkWood, -12, 3.8, -5, false);
box(0.4, 8, 28, materials.darkWood, 12, 3.8, -5, false);
box(24, 0.4, 28, materials.darkWood, 0, 7.8, -5, false);

// Floor details
for (let z = -18; z <= 8; z += 1.8) {
  box(23.7, 0.025, 0.035, materials.gold, 0, 0, z, false);
}

// Back wall columns
for (let x = -10; x <= 10; x += 5) {
  box(0.28, 7.2, 0.55, materials.gold, x, 3.7, -18.65);
  box(4.9, 0.25, 0.55, materials.gold, x + 2.5, 7, -18.65);
}

// Central carpet
const rug = new THREE.Mesh(
  new THREE.BoxGeometry(8, 0.06, 13),
  new THREE.MeshStandardMaterial({ color: 0x542b27, roughness: 1 })
);
rug.position.set(0, 0.02, -4);
rug.receiveShadow = true;
scene.add(rug);

for (const x of [-3.75, 3.75]) {
  box(0.06, 0.02, 12.7, materials.gold, x, 0.06, -4, false);
}
for (const z of [-10.3, 2.3]) {
  box(7.6, 0.02, 0.06, materials.gold, 0, 0.06, z, false);
}

// BOOKSHELVES
const interactiveBooks = [];

const shelfGroups = [
  { x: -9.8, z: -15, label: "Love Stories" },
  { x: -9.8, z: -8, label: "Nature" },
  { x: -9.8, z: -1, label: "Computer Science" },
  { x: 9.8, z: -15, label: "Literature" },
  { x: 9.8, z: -8, label: "Love Stories" },
  { x: 9.8, z: -1, label: "Nature" }
];

function makeShelf(x, z, category, index) {
  const width = 4.1;
  const height = 5.9;
  const depth = 1.05;

  box(width, 0.22, depth, materials.wood, x, 0.35, z);
  box(width, 0.22, depth, materials.wood, x, 6.05, z);
  box(0.22, height, depth, materials.wood, x - width / 2, 3.15, z);
  box(0.22, height, depth, materials.wood, x + width / 2, 3.15, z);

  for (const y of [1.65, 3.05, 4.45]) {
    box(width, 0.18, depth, materials.wood, x, y, z);
  }

  box(
    width - 0.2, 5.45, 0.12, materials.darkWood,
    x, 3.15, z - (x < 0 ? -0.42 : 0.42), false
  );

  const shelfLevels = [0.95, 2.35, 3.75, 5.15];

  for (let row = 0; row < shelfLevels.length; row++) {
    for (let i = 0; i < 13; i++) {
      const bw = 0.19 + (i % 3) * 0.035;
      const bh = 0.72 + ((i * 7 + row * 3 + index) % 5) * 0.105;
      const bx = x - 1.82 + i * 0.295;
      const by = shelfLevels[row] + bh / 2;
      const bz = z + (x < 0 ? 0.42 : -0.42);

      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(bw, bh, 0.34),
        bookMats[(i + row + index) % bookMats.length]
      );

      mesh.position.set(bx, by, bz);
      mesh.rotation.z = ((i % 4) - 1.5) * 0.025;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData = { isBook: true, category, shelfIndex: index };

      scene.add(mesh);
      interactiveBooks.push(mesh);

      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(bw * 0.72, 0.025, 0.012),
        materials.gold
      );
      stripe.position.set(bx, by - bh * 0.18, bz + 0.176);
      scene.add(stripe);
    }
  }

  // Shelf name plaque
  box(
    2.3, 0.34, 0.08, materials.darkWood,
    x, 6.42, z + (x < 0 ? 0.57 : -0.57)
  );

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 96;

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#2b1b11";
  ctx.fillRect(0, 0, 512, 96);
  ctx.fillStyle = "#d2b477";
  ctx.font = "bold 34px Georgia";
  ctx.textAlign = "center";
  ctx.fillText(category.toUpperCase(), 256, 61);

  const texture = new THREE.CanvasTexture(canvas);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 0.31),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true })
  );

  sign.position.set(x, 6.42, z + (x < 0 ? 0.62 : -0.62));
  if (x > 0) sign.rotation.y = Math.PI;
  scene.add(sign);
}

shelfGroups.forEach((s, i) => makeShelf(s.x, s.z, s.label, i));

// READING TABLES
for (const z of [-11, 3]) {
  box(3.4, 0.22, 1.7, materials.wood, 0, 1.35, z);

  for (const x of [-1.45, 1.45]) {
    for (const zz of [z - 0.65, z + 0.65]) {
      box(0.16, 1.3, 0.16, materials.darkWood, x, 0.68, zz);
    }
  }

  box(
    0.85, 0.06, 0.65,
    new THREE.MeshStandardMaterial({ color: 0xe4d6b9 }),
    0, 1.51, z
  );
  box(0.035, 0.065, 0.65, materials.gold, 0, 1.55, z);
}

// HANGING LIGHTS
for (const x of [-7, 0, 7]) {
  const chain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 1.5),
    materials.gold
  );
  chain.position.set(x, 6.9, -5);
  scene.add(chain);

  const lantern = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.45, 0),
    new THREE.MeshStandardMaterial({
      color: 0xd7a75d,
      emissive: 0x8e4d16,
      emissiveIntensity: 0.8,
      roughness: 0.3
    })
  );
  lantern.position.set(x, 5.95, -5);
  scene.add(lantern);

  const light = new THREE.PointLight(0xffc36b, 24, 10, 2);
  light.position.set(x, 5.8, -5);
  scene.add(light);
}

// ENTRANCE ARCH
box(5.8, 0.25, 0.45, materials.gold, 0, 5.3, 7.2);
box(0.25, 5.3, 0.45, materials.gold, -2.8, 2.65, 7.2);
box(0.25, 5.3, 0.45, materials.gold, 2.8, 2.65, 7.2);

const signCanvas = document.createElement("canvas");
signCanvas.width = 1024;
signCanvas.height = 256;

const sctx = signCanvas.getContext("2d");
sctx.fillStyle = "#21170f";
sctx.fillRect(0, 0, 1024, 256);
sctx.strokeStyle = "#c7a66a";
sctx.lineWidth = 5;
sctx.strokeRect(12, 12, 1000, 232);
sctx.fillStyle = "#e6d1a8";
sctx.textAlign = "center";
sctx.font = "bold 66px Georgia";
sctx.fillText("ANANNA'S LIBRARY", 512, 112);
sctx.font = "italic 34px Georgia";
sctx.fillStyle = "#c7a66a";
sctx.fillText("A library dedicated to you", 512, 174);

const signTexture = new THREE.CanvasTexture(signCanvas);
const signMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(5.4, 1.35),
  new THREE.MeshBasicMaterial({ map: signTexture })
);
signMesh.position.set(0, 4.45, 6.94);
scene.add(signMesh);

// DECORATIVE PLANTS
function plant(x, z) {
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.22, 0.45, 12),
    new THREE.MeshStandardMaterial({ color: 0x70412d })
  );
  pot.position.set(x, 0.22, z);
  scene.add(pot);

  for (let i = 0; i < 5; i++) {
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 10, 8),
      new THREE.MeshStandardMaterial({
        color: i % 2 ? 0x456044 : 0x58704a,
        roughness: 0.9
      })
    );
    leaf.scale.set(0.55, 1.5, 0.45);
    leaf.position.set(
      x + Math.cos(i * 1.25) * 0.22,
      0.75 + (i % 2) * 0.12,
      z + Math.sin(i * 1.25) * 0.22
    );
    leaf.rotation.z = (i - 2) * 0.3;
    scene.add(leaf);
  }
}

plant(-5.2, 5);
plant(5.2, 5);
plant(-5.2, -17);
plant(5.2, -17);

// PLAYER CONTROLS
const keys = {};
let yaw = 0;
let pitch = 0;
let pointerLocked = false;
let started = false;

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

let activeCategory = "All";
let currentBook = null;
let currentPage = 0;

const isTouch = matchMedia("(pointer: coarse)").matches;

document.addEventListener("keydown", e => {
  keys[e.code] = true;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
    e.preventDefault();
  }
});

document.addEventListener("keyup", e => {
  keys[e.code] = false;
});

renderer.domElement.addEventListener("click", e => {
  if (!started) return;

  if (!isTouch && !pointerLocked) {
    renderer.domElement.requestPointerLock?.();
    return;
  }

  pickBook(e);
});

document.addEventListener("pointerlockchange", () => {
  pointerLocked = document.pointerLockElement === renderer.domElement;
});

document.addEventListener("mousemove", e => {
  if (!pointerLocked || !started) return;

  yaw -= e.movementX * 0.0022;
  pitch -= e.movementY * 0.0018;
  pitch = Math.max(-0.65, Math.min(0.65, pitch));
});

// MOBILE LOOK CONTROLS
let touchLook = null;

renderer.domElement.addEventListener("touchstart", e => {
  if (!started || e.touches.length !== 1) return;
  touchLook = {
    x: e.touches[0].clientX,
    y: e.touches[0].clientY
  };
}, { passive: true });

renderer.domElement.addEventListener("touchmove", e => {
  if (!touchLook || !started || e.touches.length !== 1) return;

  const t = e.touches[0];
  const dx = t.clientX - touchLook.x;
  const dy = t.clientY - touchLook.y;

  yaw -= dx * 0.006;
  pitch = Math.max(-0.65, Math.min(0.65, pitch - dy * 0.004));

  touchLook = { x: t.clientX, y: t.clientY };
}, { passive: true });

renderer.domElement.addEventListener("touchend", () => {
  touchLook = null;
});

// CLICK BOOK TO OPEN
function pickBook(event) {
  const rect = renderer.domElement.getBoundingClientRect();

  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);

  const hits = raycaster.intersectObjects(interactiveBooks, false);

  if (hits.length) {
    const selectedBook = hits[0].object;
    const candidates = books.filter(
      b => b.category === selectedBook.userData.category
    );

    if (!candidates.length) return;

    const bookIndex = Math.abs(Math.floor(
      (
        selectedBook.position.x * 13 +
        selectedBook.position.y * 7 +
        selectedBook.position.z * 3
      ) * 10
    )) % candidates.length;

    openBook(candidates[bookIndex]);
  }
}

// BOOK READER
function openBook(book) {
  currentBook = book;
  currentPage = 0;
  renderReader();

  document.getElementById("reader").classList.remove("hidden");
  document.exitPointerLock?.();
}

function renderReader() {
  if (!currentBook) return;

  const page = currentBook.pages[currentPage];

  document.getElementById("readerCategory").textContent =
    currentBook.category.toUpperCase();

  document.getElementById("readerTitle").textContent =
    currentBook.title;

  document.getElementById("readerSubtitle").textContent =
    currentBook.subtitle;

  document.getElementById("readerText").textContent = page[0];
  document.getElementById("rightText").textContent = page[1];
  document.getElementById("readerExtra").textContent = currentBook.author;
  document.getElementById("rightExtra").textContent = "✦";

  document.getElementById("pageNumber").textContent =
    `SPREAD ${currentPage + 1} / ${currentBook.pages.length}`;

  document.getElementById("leftPageNum").textContent =
    String(currentPage * 2 + 1).padStart(2, "0");

  document.getElementById("rightPageNum").textContent =
    String(currentPage * 2 + 2).padStart(2, "0");

  document.getElementById("chapterLabel").textContent =
    `Chapter ${currentPage + 1}`;

  document.getElementById("prevPage").disabled = currentPage === 0;
  document.getElementById("prevPage").style.opacity =
    currentPage === 0 ? ".4" : "1";

  document.getElementById("nextPage").textContent =
    currentPage === currentBook.pages.length - 1
      ? "Finish book"
      : "Next page →";
}

document.getElementById("nextPage").addEventListener("click", () => {
  if (!currentBook) return;

  if (currentPage < currentBook.pages.length - 1) {
    currentPage++;
    renderReader();
  } else {
    showToast("You've reached the end of this little book.");
  }
});

document.getElementById("prevPage").addEventListener("click", () => {
  if (currentPage > 0) {
    currentPage--;
    renderReader();
  }
});

// INTERFACE HELPERS
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");

  setTimeout(() => toast.classList.add("hidden"), 2300);
}

function closeOverlay(id) {
  document.getElementById(id).classList.add("hidden");
}

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => closeOverlay(button.dataset.close));
});

// CATALOGUE AND DEDICATION
document.getElementById("catalogueBtn").addEventListener("click", () => {
  buildCatalogue();
  document.getElementById("catalogue").classList.remove("hidden");
  document.exitPointerLock?.();
});

document.getElementById("dedicationBtn").addEventListener("click", () => {
  document.getElementById("dedication").classList.remove("hidden");
  document.exitPointerLock?.();
});

document.getElementById("enterBtn").addEventListener("click", () => {
  started = true;
  document.getElementById("welcome").classList.add("hidden");
  document.getElementById("hud").classList.remove("hidden");
  document.getElementById("hint").classList.remove("hidden");

  if (isTouch) {
    document.getElementById("mobileControls").classList.add("visible");
  } else {
    renderer.domElement.requestPointerLock?.();
  }
});

// CATEGORY FILTERS
function buildCatalogue() {
  const filters = document.getElementById("categoryFilters");
  filters.innerHTML = "";

  categories.forEach(category => {
    const button = document.createElement("button");
    button.className =
      "filter-btn" + (activeCategory === category ? " active" : "");
    button.textContent = category;

    button.addEventListener("click", () => {
      activeCategory = category;
      buildCatalogue();
    });

    filters.appendChild(button);
  });

  const list = document.getElementById("bookList");
  list.innerHTML = "";

  books
    .filter(book => activeCategory === "All" || book.category === activeCategory)
    .forEach(book => {
      const button = document.createElement("button");
      button.className = "book-item";

      const title = document.createElement("strong");
      title.textContent = book.title;

      const info = document.createElement("small");
      info.textContent = `${book.category} · ${book.author}`;

      button.appendChild(title);
      button.appendChild(info);

      button.addEventListener("click", () => {
        closeOverlay("catalogue");
        openBook(book);
      });

      list.appendChild(button);
    });
}

// MOBILE MOVEMENT BUTTONS
document.querySelectorAll("[data-move]").forEach(button => {
  const code = {
    forward: "KeyW",
    back: "KeyS",
    left: "KeyA",
    right: "KeyD"
  }[button.dataset.move];

  const down = e => {
    e.preventDefault();
    keys[code] = true;
  };

  const up = e => {
    e.preventDefault();
    keys[code] = false;
  };

  button.addEventListener("pointerdown", down);
  button.addEventListener("pointerup", up);
  button.addEventListener("pointerleave", up);
  button.addEventListener("pointercancel", up);
});

// GAME LOOP
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.04);

  const readerOpen = !document.getElementById("reader").classList.contains("hidden");
  const catalogueOpen = !document.getElementById("catalogue").classList.contains("hidden");
  const dedicationOpen = !document.getElementById("dedication").classList.contains("hidden");

  if (started && !readerOpen && !catalogueOpen && !dedicationOpen) {
    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const move = new THREE.Vector3();

    if (keys.KeyW || keys.ArrowUp) move.add(forward);
    if (keys.KeyS || keys.ArrowDown) move.sub(forward);
    if (keys.KeyD || keys.ArrowRight) move.add(right);
    if (keys.KeyA || keys.ArrowLeft) move.sub(right);

    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(dt * 4.2);
      camera.position.add(move);

      camera.position.x = THREE.MathUtils.clamp(camera.position.x, -10.7, 10.7);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, -17.2, 7.8);
    }

    camera.rotation.order = "YXZ";
    camera.rotation.y = yaw;
    camera.rotation.x = pitch;
  }

  renderer.render(scene, camera);
}

animate();

// RESIZE
window.addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// SHOW WELCOME SCREEN
document.getElementById("loading").classList.add("hidden");
document.getElementById("welcome").classList.remove("hidden");

// CLOSE PANELS WITH ESCAPE OR BACKDROP
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    ["reader", "catalogue", "dedication"].forEach(closeOverlay);
  }
});

["reader", "catalogue", "dedication"].forEach(id => {
  const overlay = document.getElementById(id);

  overlay.addEventListener("click", e => {
    if (e.target === overlay) closeOverlay(id);
  });
});

window.addEventListener("contextmenu", e => e.preventDefault());
