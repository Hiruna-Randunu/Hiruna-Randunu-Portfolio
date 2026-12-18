import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { MTLLoader } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/MTLLoader.js";
import { OBJLoader } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/OBJLoader.js";

// EMERGENCY SUBMISSION VERSION:
// Render the supplied textured OBJ as a solid model.
// Particle effects are intentionally disabled so the portrait remains visible.

const container = document.querySelector("#head-3d");
if (!container) {
  console.error('3D model container #head-3d was not found.');
} else {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 100);
  camera.position.set(0, 0, 3.8);

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  container.replaceChildren(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 1.8));

  const key = new THREE.DirectionalLight(0xffffff, 2.0);
  key.position.set(2, 3, 4);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x9b83ff, 1.1);
  rim.position.set(-3, 1, -2);
  scene.add(rim);

  const group = new THREE.Group();
  scene.add(group);

  function resize() {
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w < 700 ? 4.35 : 3.8;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);

  const modelPath = "./assets/model/";

  async function loadModel() {
    const mtlLoader = new MTLLoader();
    mtlLoader.setPath(modelPath);
    const materials = await mtlLoader.loadAsync("3DModel.mtl");
    materials.preload();

    const objLoader = new OBJLoader();
    objLoader.setMaterials(materials);
    objLoader.setPath(modelPath);
    const object = await objLoader.loadAsync("3DModel.obj");

    object.traverse((child) => {
      if (!child.isMesh) return;
      child.frustumCulled = false;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((mat) => {
        if (!mat) return;
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
        if ("roughness" in mat) mat.roughness = 0.88;
        if ("metalness" in mat) mat.metalness = 0;
        mat.needsUpdate = true;
      });
    });

    // Rotate the model to reveal its frontal direction
    object.rotation.y = -Math.PI / 2;
    const bounds = new THREE.Box3().setFromObject(object);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    bounds.getSize(size);
    bounds.getCenter(center);
    const largest = Math.max(size.x, size.y, size.z) || 1;
    object.position.set(-center.x, -center.y, -center.z);
    object.scale.setScalar(2.35 / largest);

    // Keep the scan's original orientation for this reliable deadline version.
    // A simple rotation cannot turn a side scan into a real frontal face.
    group.add(object);

    container.classList.add("model-loaded");
    resize();
    console.info("Obsidian 3D model loaded successfully.");
  }

  loadModel().catch((err) => {
    console.error("Could not load Obsidian 3D model:", err);
    container.innerHTML =
      '<p style="color:#eee;font:13px monospace;padding:12px">3D model failed to load. Check F12 → Console and confirm assets/model/3DModel.obj and .mtl exist.</p>';
  });

  function render() {
    requestAnimationFrame(render);
    renderer.render(scene, camera);
  }
  resize();
  render();
}
