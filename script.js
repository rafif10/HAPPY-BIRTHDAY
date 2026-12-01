import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.z = 14;

const renderer = new THREE.WebGLRenderer({
  alpha: true,
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.getElementById("scene").appendChild(renderer.domElement);

// مجموعة القلب
const heartGroup = new THREE.Group();
heartGroup.position.y = 0.8;
scene.add(heartGroup);

const COUNT = 6500;
const positions = new Float32Array(COUNT * 3);
const startPositions = new Float32Array(COUNT * 3);
const targetPositions = new Float32Array(COUNT * 3);

const random = (min, max) => Math.random() * (max - min) + min;

// معادلة محيط القلب
function heartPoint(t) {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y =
    13 * Math.cos(t) -
    5 * Math.cos(2 * t) -
    2 * Math.cos(3 * t) -
    Math.cos(4 * t);

  return {
    x: x * 0.19,
    y: y * 0.19
  };
}

// توزيع النقاط بين المطر ومحيط القلب
for (let i = 0; i < COUNT; i++) {
  const index = i * 3;

  // نقطة البداية: مطر من أعلى الشاشة
  startPositions[index] = random(-8, 8);
  startPositions[index + 1] = random(5, 16);
  startPositions[index + 2] = random(-2, 2);

  // نقطة النهاية: محيط القلب
  const point = heartPoint(Math.random() * Math.PI * 2);

  const spread = random(-0.12, 0.12);

  targetPositions[index] = point.x + random(-0.05, 0.05);
  targetPositions[index + 1] = point.y + random(-0.05, 0.05);
  targetPositions[index + 2] = random(-0.15, 0.15);

  positions[index] = startPositions[index];
  positions[index + 1] = startPositions[index + 1];
  positions[index + 2] = startPositions[index + 2];
}

const geometry = new THREE.BufferGeometry();
geometry.setAttribute(
  "position",
  new THREE.BufferAttribute(positions, 3)
);

const material = new THREE.PointsMaterial({
  color: 0xff4f9a,
  size: 0.045,
  transparent: true,
  opacity: 0.95,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});

const particles = new THREE.Points(geometry, material);
heartGroup.add(particles);

// حركة الأنيميشن
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const time = clock.getElapsedTime();

  // المرحلة الأولى: نزول المطر
  const rainDuration = 3;
  const gatherDuration = 2;

  // المرحلة الثانية: تجمع النقاط لتكوين القلب
  const progress = THREE.MathUtils.clamp(
    (time - rainDuration) / gatherDuration,
    0,
    1
  );

  const smoothProgress =
    progress * progress * (3 - 2 * progress);

  for (let i = 0; i < COUNT; i++) {
    const index = i * 3;

    const rainY =
      startPositions[index + 1] -
      (time * 3 + i * 0.07);

    const wrappedY = ((rainY + 5) % 16 + 16) % 16 - 5;

    const rainX =
      startPositions[index] +
      Math.sin(time * 1.5 + i) * 0.08;

    positions[index] = THREE.MathUtils.lerp(
      rainX,
      targetPositions[index],
      smoothProgress
    );

    positions[index + 1] = THREE.MathUtils.lerp(
      wrappedY,
      targetPositions[index + 1],
      smoothProgress
    );

    positions[index + 2] = THREE.MathUtils.lerp(
      startPositions[index + 2],
      targetPositions[index + 2],
      smoothProgress
    );
  }

  geometry.attributes.position.needsUpdate = true;

  // إظهار القلب بعد اكتمال التجمع
  const pulse = 1 + Math.sin(time * 2.5) * 0.025;
 const size = 1.5;
heartGroup.scale.setScalar(
  progress >= 1 ? size * pulse : size
);

  material.opacity = 0.95;

  renderer.render(scene, camera);
}

animate();

// تعديل الشاشة عند تغيير الحجم
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
const openButton = document.querySelector("#heart-container");

openButton.addEventListener("click", () => {

  // إخفاء القلب والمطر
  heartGroup.visible = false;

  // إخفاء الكلام والواجهة
  const intro = document.querySelector("#intro");

  if (intro) {
    intro.style.transition = "opacity 1s ease";
    intro.style.opacity = "0";
    intro.style.pointerEvents = "none";
  }

  // تشغيل مشهد الزهرة
  window.dispatchEvent(new Event("open-flower"));
document.body.classList.add("flower-mode");

});// استقبال إشارة تشغيل الزهرة
window.addEventListener("open-flower", () => {
  const flower = document.createElement("img");

 flower.src = "flower.gif";

  Object.assign(flower.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    objectFit: "contain",
    background: "transparent",
    opacity: "0",
    transition: "opacity 1s ease",
    zIndex: "9999",
    pointerEvents: "none"
  });

  document.body.appendChild(flower);

  requestAnimationFrame(() => {
    flower.style.opacity = "1";
  });
  // إظهار الظرف بعد ظهور الزهرة
setTimeout(() => {
    const letterScene = document.getElementById("letter-scene");

    document.body.classList.add("letter-visible");

    if (letterScene) {
        letterScene.classList.add("show");
    }
}, 20000);

// فتح الظرف عند الضغط عليه
const envelope = document.getElementById("envelope");

if (envelope) {
    const paper = envelope.querySelector(".letter-paper");

    envelope.addEventListener("click", (event) => {
        if (event.target.closest(".page-arrow")) return;

        if (!envelope.classList.contains("open")) {
            envelope.classList.add("open");
            return;
        }

        if (event.target.closest(".letter-paper")) {
            paper.classList.add("expanded");
        }
    });
}
});

// ===== Memory Album Navigation =====

const pages = document.querySelectorAll(".album-page");
const nextButton = document.getElementById("page-next");
const prevButton = document.getElementById("page-prev");
const pageCount = document.getElementById("page-count");

let currentPage = 0;
let isTurning = false;

function updatePages() {
    pageCount.textContent = `${currentPage + 1} / ${pages.length}`;
    prevButton.disabled = currentPage === 0;
    nextButton.disabled = currentPage === pages.length - 1;
}

function turnPage(direction) {
    if (isTurning) return;

    const nextIndex = currentPage + direction;

    if (nextIndex < 0 || nextIndex >= pages.length) return;

    isTurning = true;

    const oldPage = pages[currentPage];
    const newPage = pages[nextIndex];

    oldPage.classList.add("turn-out");

    setTimeout(() => {
        oldPage.classList.remove("active", "turn-out");
        newPage.classList.add("active");

        currentPage = nextIndex;
        updatePages();

        isTurning = false;
    }, 350);
}

nextButton.addEventListener("click", (event) => {
    event.stopPropagation();
    turnPage(1);
});

prevButton.addEventListener("click", (event) => {
    event.stopPropagation();
    turnPage(-1);
});


updatePages();

/* تكبير وتصغير صور الذكريات */

document.querySelectorAll(".album-page img").forEach((img) => {
    img.addEventListener("click", (event) => {
        event.stopPropagation();

        img.classList.toggle("zoomed");
    });
});

/* إغلاق الألبوم وإخفاء وإرجاع الظرف */

let letterFinished = false;
let letterHidden = false;

document.addEventListener("click", (event) => {
    const envelope = document.getElementById("envelope");
    const paper = envelope?.querySelector(".letter-paper");
    const letterScene = document.getElementById("letter-scene");

    if (!envelope || !paper || !letterScene) return;

    // إذا كان الظرف مختفيًا: أرجعيه مقفلًا
    if (letterHidden) {
        letterHidden = false;
        letterFinished = false;

        envelope.classList.remove("open");
        paper.classList.remove("expanded");

        document.querySelectorAll(".album-page").forEach((page, index) => {
            page.classList.toggle("active", index === 0);
            page.classList.remove("turn-out");
        });

        document.querySelectorAll(".album-page img.zoomed")
            .forEach(img => img.classList.remove("zoomed"));

        currentPage = 0;
        updatePages();

        document.body.classList.add("letter-visible");
        letterScene.classList.add("show");
        return;
    }

    // إغلاق الورقة والظرف
    if (
        paper.classList.contains("expanded") &&
        !event.target.closest("#envelope")
    ) {
        paper.classList.remove("expanded");
        envelope.classList.remove("open");

        document.querySelectorAll(".album-page img.zoomed")
            .forEach(img => img.classList.remove("zoomed"));

        letterFinished = true;
        return;
    }

    // إخفاء الظرف والتغبيش
    if (
        letterFinished &&
        !paper.classList.contains("expanded") &&
        !envelope.classList.contains("open") &&
        !event.target.closest("#envelope")
    ) {
        letterHidden = true;
        letterScene.classList.remove("show");
        document.body.classList.remove("letter-visible");
    }
});

const music = document.getElementById("background-music");

document.addEventListener("click", function () {
    music.play().catch(console.error);
}, { once: true });