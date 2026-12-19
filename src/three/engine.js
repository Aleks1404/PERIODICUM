import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
export { THREE };

export function webglAvailable() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
export function profile() {
  return { high: { dpr: 2, seg: 32, aa: true, tex: 192 }, medium: { dpr: 1.5, seg: 20, aa: true, tex: 128 }, low: { dpr: 1, seg: 12, aa: false, tex: 64 } }[document.documentElement.dataset.quality] || { dpr: 1.5, seg: 20, aa: true, tex: 128 };
}
/** Gemeinsamer Viewer: rendert nur bei Bedarf/Sichtbarkeit, räumt vollständig auf. */
export function createViewer(container, { fov = 45, onTick, active } = {}) {
  const p = profile();
  const renderer = new THREE.WebGLRenderer({ antialias: p.aa, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, p.dpr));
  renderer.domElement.className = 'gl-canvas';
  container.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 500);
  camera.position.set(0, 0, 10);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(5, 8, 9); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.8); rim.position.set(-6, -3, -5); scene.add(rim);

  const v = { THREE, renderer, scene, camera, controls, playing: true, speed: 1, p };
  let raf = 0, visible = true, last = performance.now(), dead = false;
  const kick = () => { if (!raf && !dead && visible && !document.hidden) raf = requestAnimationFrame(frame); };
  function frame(t) {
    raf = 0; const dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (v.playing || active?.()) onTick?.(dt * (v.playing ? v.speed : 1), t);
    const moved = controls.update();
    renderer.render(scene, camera);
    if (v.playing || moved || active?.()) kick();
  }
  const resize = () => {
    const w = container.clientWidth || 1, h = container.clientHeight || 1;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); kick();
  };
  const ro = new ResizeObserver(resize); ro.observe(container);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = performance.now(); kick(); }); io.observe(container);
  const vis = () => { last = performance.now(); kick(); }; document.addEventListener('visibilitychange', vis);
  controls.addEventListener('change', kick);
  Object.assign(v, {
    kick,
    setPlaying(b) { v.playing = b; kick(); },
    dispose() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', vis); controls.dispose();
      scene.traverse((o) => { o.geometry?.dispose?.(); [].concat(o.material || []).forEach((m) => { Object.values(m).forEach((x) => x?.isTexture && x.dispose()); m.dispose(); }); });
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    },
  });
  resize();
  return v;
}
export function clearGroup(g) {
  [...g.children].forEach((c) => { g.remove(c); c.traverse((o) => { o.geometry?.dispose?.(); [].concat(o.material || []).forEach((m) => m.dispose()); }); });
}
