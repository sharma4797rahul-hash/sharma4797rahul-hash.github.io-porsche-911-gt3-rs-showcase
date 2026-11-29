import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const container = document.getElementById("three-car-container");
const fallbackImg = document.getElementById("fallback-car-img");

const scene = new THREE.Scene();

const width = container.clientWidth || 220;
const height = container.clientHeight || 130;

const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
camera.position.set(0, 1.4, 4.4);
camera.lookAt(0, 0.35, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(width, height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
container.appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
keyLight.position.set(4, 6, 5);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0xff2a44, 1.1);
rimLight.position.set(-4, 3, -4);
scene.add(rimLight);

function buildPorscheGT3RSModel() {
  const car = new THREE.Group();

  const silverPaint = new THREE.MeshStandardMaterial({
    color: 0xe6e8ec,
    metalness: 0.82,
    roughness: 0.2
  });
  const carbonTrim = new THREE.MeshStandardMaterial({
    color: 0x16171a,
    metalness: 0.35,
    roughness: 0.55
  });
  const guardsRed = new THREE.MeshStandardMaterial({
    color: 0xd5001c,
    metalness: 0.45,
    roughness: 0.28
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x1e242b,
    metalness: 0.9,
    roughness: 0.12
  });

  // Sculpted lower body + sloping front nose
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.36, 1.32), silverPaint);
  chassis.position.set(0, 0.34, 0);
  car.add(chassis);

  const frontNose = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 1.22), silverPaint);
  frontNose.position.set(1.42, 0.26, 0);
  frontNose.rotation.z = -0.14;
  car.add(frontNose);

  // Front splitter & rear diffuser
  const splitter = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 1.36), carbonTrim);
  splitter.position.set(1.78, 0.14, 0);
  car.add(splitter);

  // Fastback roofline & cockpit glass
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.34, 1.08), glassMat);
  roof.position.set(-0.2, 0.65, 0);
  roof.rotation.z = 0.04;
  car.add(roof);

  // Side GT3 RS accent stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.05, 1.35), guardsRed);
  stripe.position.set(0.05, 0.38, 0);
  car.add(stripe);

  // Swan-neck GT3 RS rear wing
  const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.36, 0.05), guardsRed);
  strutL.position.set(-1.32, 0.64, 0.42);
  const strutR = strutL.clone();
  strutR.position.z = -0.42;

  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 1.48), guardsRed);
  wing.position.set(-1.38, 0.84, 0);
  wing.rotation.z = 0.16;

  const endplateL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.04), carbonTrim);
  endplateL.position.set(-1.38, 0.82, 0.75);
  const endplateR = endplateL.clone();
  endplateR.position.z = -0.75;

  car.add(strutL, strutR, wing, endplateL, endplateR);

  // 4 wheels + red brake calipers
  const tireGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.26, 28);
  tireGeo.rotateX(Math.PI / 2);

  const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.27, 16);
  rimGeo.rotateX(Math.PI / 2);

  const wheelCoords = [
    [-0.98, 0.34, 0.66],
    [1.02, 0.34, 0.66],
    [-0.98, 0.34, -0.66],
    [1.02, 0.34, -0.66]
  ];

  wheelCoords.forEach(([x, y, z]) => {
    const tire = new THREE.Mesh(tireGeo, carbonTrim);
    tire.position.set(x, y, z);
    const rim = new THREE.Mesh(rimGeo, silverPaint);
    rim.position.set(x, y, z);
    car.add(tire, rim);
  });

  // Orient nose along +X by default
  return car;
}

let activeCar = buildPorscheGT3RSModel();
scene.add(activeCar);

// Automatically load ./assets/porsche.glb if placed in assets/
const gltfLoader = new GLTFLoader();
gltfLoader.load(
  "./assets/porsche.glb",
  (gltf) => {
    scene.remove(activeCar);
    activeCar = gltf.scene;
    activeCar.scale.set(1.15, 1.15, 1.15);
    activeCar.position.set(0, 0, 0);
    scene.add(activeCar);
    if (fallbackImg) fallbackImg.style.display = "none";
  },
  undefined,
  () => {
    // Fallback 3D GT3 RS model stays active if porsche.glb is not present
  }
);

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();

// Scroll-linked P-path motion + PORSCHE brand reveal
const timeline = gsap.timeline({
  scrollTrigger: {
    trigger: "#stage",
    start: "top top",
    end: "bottom bottom",
    scrub: 1
  }
});

timeline
  .to("#car-mover", {
    duration: 3,
    ease: "none",
    motionPath: {
      path: "#p-motion-path",
      align: "#p-motion-path",
      alignOrigin: [0.5, 0.5],
      autoRotate: true
    }
  })
  .to(
    "#porsche-reveal",
    {
      opacity: 1,
      scale: 1,
      duration: 1,
      ease: "power3.out"
    },
    "-=0.35"
  );
