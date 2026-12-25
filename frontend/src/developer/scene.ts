// A processor, drawn once and then only when it moves, so it costs nothing while it stands still.
import gsap from 'gsap';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';

type Paint = (c: CanvasRenderingContext2D, width: number, height: number) => void;

/** A picture drawn in code, for print and engraving. */
function picture(width: number, height: number, paint: Paint, color = true): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d')!, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  if (color) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  return texture;
}

/** A flat sheet with round corners, for a label or a printed face. */
function sheet(width: number, height: number, radius: number, material: THREE.Material): THREE.Mesh {
  const [x, y, r] = [width / 2, height / 2, radius];
  const shape = new THREE.Shape();
  shape.moveTo(-x + r, -y);
  shape.lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  shape.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  const geometry = new THREE.ShapeGeometry(shape, 12);
  const at = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) / width + 0.5, at.getY(i) / height + 0.5);
  return new THREE.Mesh(geometry, material);
}

const REST = { x: -0.42, y: 0.42, z: 0.14 };
const LIGHT = { lamp: 0.7, room: 0.42 };
/** The part that has to fit in the picture. Without one, all of it. */
const SPAN: { x: number; y: number } | null = null;

/** A processor: green board, small parts around the edge, and a nickel lid with the name engraved. */
function build(): THREE.Group {
  const size = 3;
  const chip = new THREE.Group();
  const board = picture(1024, 1024, (c, w, h) => {
    c.fillStyle = '#0d3a31';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(120,190,165,0.22)';
    c.lineWidth = 3;
    c.beginPath();
    for (let i = 24; i < w; i += 20) {
      const reach = 40 + ((i * 37) % 70);
      c.moveTo(i, 14); c.lineTo(i, reach); c.moveTo(i, h - 14); c.lineTo(i, h - reach);
      c.moveTo(14, i); c.lineTo(reach, i); c.moveTo(w - 14, i); c.lineTo(w - reach, i);
    }
    c.stroke();
    c.fillStyle = '#d9ac55';
    c.beginPath();
    c.moveTo(18, h - 18); c.lineTo(78, h - 18); c.lineTo(18, h - 78);
    c.fill();
  });
  const base = new THREE.Mesh(new RoundedBoxGeometry(size, size, 0.1, 3, 0.02), new THREE.MeshStandardMaterial({ color: '#0d3a31', roughness: 0.5 }));
  base.position.z = -0.051;
  chip.add(base);
  chip.add(sheet(size - 0.03, size - 0.03, 0.03, new THREE.MeshPhysicalMaterial({ map: board, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3 })));

  const nickel = { metalness: 1, roughness: 0.36 };
  const outline = sheet(2.42, 2.42, 0.13, new THREE.MeshStandardMaterial());
  const shape = (outline.geometry as THREE.ShapeGeometry).parameters.shapes as THREE.Shape;
  outline.geometry.dispose();
  const foot = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 4, curveSegments: 16 }), new THREE.MeshStandardMaterial({ color: '#b9bcbf', ...nickel }));
  foot.position.z = 0.02;
  chip.add(foot);
  const lid = new THREE.Mesh(new RoundedBoxGeometry(2.12, 2.12, 0.16, 6, 0.045), new THREE.MeshStandardMaterial({ color: '#c6c9cc', ...nickel }));
  lid.position.z = 0.14;
  chip.add(lid);

  const engraving = (metal: string, ink: string): Paint => (c, w, h) => {
    c.fillStyle = metal;
    c.fillRect(0, 0, w, h);
    c.fillStyle = ink;
    c.font = '700 270px Inter, "Segoe UI", sans-serif';
    c.fillText('Veyra', 150, 420);
    c.font = '600 142px Inter, "Segoe UI", sans-serif';
    c.fillText('Pranay Kumar', 150, 760);
    c.fillText('Vonamala', 150, 930);
    c.font = '500 104px Inter, "Segoe UI", sans-serif';
    c.fillText('AI and security', 150, 1230);
    c.fillText('VIT Vellore, 2024 to 2028', 150, 1385);
    c.fillText('Hyderabad, India', 150, 1540);
    c.beginPath();
    c.arc(1600, 330, 34, 0, Math.PI * 2);
    c.fill();
  };
  const top = sheet(2.02, 2.02, 0.03, new THREE.MeshStandardMaterial({
    map: picture(1800, 1800, engraving('#cfd2d4', '#1d2226')),
    metalness: 1, metalnessMap: picture(1800, 1800, engraving('#ffffff', '#202020'), false),
    roughness: 0.4,
  }));
  top.position.z = 0.2215;
  chip.add(top);

  const parts: [THREE.MeshStandardMaterial, THREE.MeshStandardMaterial] = [
    new THREE.MeshStandardMaterial({ color: '#8a6a4b', roughness: 0.5 }),
    new THREE.MeshStandardMaterial({ color: '#c9ccce', metalness: 1, roughness: 0.3 }),
  ];
  for (let i = 0; i < 9; i++) {
    for (const side of [-1, 1]) {
      const part = new THREE.Group();
      part.add(new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.055, 0.05, 2, 0.008), parts[0]));
      for (const end of [-0.045, 0.045]) {
        const cap = new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.06, 0.054, 2, 0.008), parts[1]);
        cap.position.x = end;
        part.add(cap);
      }
      part.position.set(-0.8 + i * 0.2, side * 1.36, 0.027);
      chip.add(part);
    }
  }
  return chip;
}

/** Follows the scroll of the page and turns the object towards the pointer. Returns the way to stop. */
export function startScene(page: HTMLElement, canvas: HTMLCanvasElement, hdr: string): () => void {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stops: (() => void)[] = [];

  if (!still) {
    // The page scrolls in the window or in a pane around it, depending on the screen
    let pane = page.parentElement;
    while (pane && !(/auto|scroll/.test(getComputedStyle(pane).overflowY) && pane.scrollHeight > pane.clientHeight + 1)) pane = pane.parentElement;
    const lenis = new Lenis({ autoRaf: false, lerp: 0.11, ...(pane && pane !== document.body && pane !== document.documentElement ? { wrapper: pane, content: page } : {}) });
    const step = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.lagSmoothing(0);
    gsap.ticker.add(step);
    stops.push(() => { gsap.ticker.remove(step); lenis.destroy(); });
  }

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    return () => stops.forEach((stop) => stop()); // the page says everything in words too
  }
  renderer.setPixelRatio(2); // the lettering has to be sharp on every screen
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);
  const lamp = new THREE.DirectionalLight('#ffffff', LIGHT.lamp);
  lamp.position.set(-3, 5, 6);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  lamp.shadow.radius = 4;
  lamp.shadow.bias = -0.0005;
  scene.add(lamp);

  let gone = false;
  let shown = true;
  let changed = false;
  const change = () => { changed = true; };
  const draw = () => {
    if (!changed || !shown || !scene.environment) return;
    changed = false;
    renderer.render(scene, camera);
  };
  gsap.ticker.add(draw);

  const turn = new THREE.Group();
  const lean = new THREE.Group();
  turn.add(lean);
  scene.add(turn);
  const size = { width: 1, height: 1 };

  const fit = () => {
    const { clientWidth: w, clientHeight: h } = canvas.parentElement!;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const half = Math.tan((camera.fov * Math.PI) / 360);
    camera.position.z = Math.max(size.height / half, size.width / half / camera.aspect) * 0.58 + 0.6;
    camera.updateProjectionMatrix();
    change();
  };
  const resize = new ResizeObserver(fit);
  resize.observe(canvas.parentElement!);
  const watch = new IntersectionObserver(([entry]) => { shown = entry.isIntersecting; });
  watch.observe(canvas);

  const motion = gsap.context(() => {});
  const environment = new RGBELoader().loadAsync(hdr);
  Promise.all([environment, document.fonts.ready]).then(([light]) => {
    if (gone) { light.dispose(); return; }
    light.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = light;
    scene.environmentIntensity = LIGHT.room;
    const object = build();
    object.traverse((part) => { if (part instanceof THREE.Mesh) { part.castShadow = true; part.receiveShadow = true; } });
    lean.add(object);
    const box = SPAN ?? new THREE.Box3().setFromObject(object).getSize(new THREE.Vector3());
    size.width = box.x;
    size.height = box.y;
    turn.rotation.set(REST.x, REST.y, REST.z);
    fit();
    canvas.classList.add('is-ready');
    if (still) return;
    motion.add(() => {
      gsap.from(turn.rotation, { y: REST.y - 1.5, x: REST.x + 0.25, duration: 1.8, ease: 'power3.out', onUpdate: change });
    });
  }).catch((error) => console.warn('The 3D view is not available', error));

  const toX = gsap.quickTo(lean.rotation, 'x', { duration: 0.7, ease: 'power3.out', onUpdate: change });
  const toY = gsap.quickTo(lean.rotation, 'y', { duration: 0.7, ease: 'power3.out', onUpdate: change });
  const point = (event: PointerEvent) => {
    if (still || event.pointerType !== 'mouse') return;
    toY((event.clientX / window.innerWidth - 0.5) * 0.5);
    toX((event.clientY / window.innerHeight - 0.5) * 0.3);
  };
  window.addEventListener('pointermove', point, { passive: true });

  stops.push(() => {
    gone = true;
    window.removeEventListener('pointermove', point);
    gsap.ticker.remove(draw);
    gsap.killTweensOf(lean.rotation);
    motion.revert();
    resize.disconnect();
    watch.disconnect();
    scene.environment?.dispose();
    scene.traverse((part) => {
      if (!(part instanceof THREE.Mesh)) return;
      part.geometry.dispose();
      for (const material of [part.material].flat() as THREE.MeshStandardMaterial[]) {
        for (const map of [material.map, material.roughnessMap, material.metalnessMap, material.bumpMap]) map?.dispose();
        material.dispose();
      }
    });
    renderer.dispose();
  });
  return () => stops.forEach((stop) => stop());
}
