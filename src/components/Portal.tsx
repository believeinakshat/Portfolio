import { useEffect, useRef } from 'react';
import {
  BufferAttribute, BufferGeometry, Camera, ClampToEdgeWrapping, Data3DTexture, LinearFilter, LinearMipmapLinearFilter, Matrix3, Mesh,
  PlaneGeometry, Points, RedFormat, RepeatWrapping, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget,
} from 'three';
import { finishFragment, gasFragment, holeFragment, particleFragment, particleVertex, screenVertex, shellFragment, shellVertex, starFragment } from './portalShaders';

const FOCAL = 2;
const DISK_EDGE = 9;
const SWAP_SECONDS = 1.5;
const DAWN_SECONDS = 0.45; // matches the text colour change in index.css

const smooth = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function pageColor() {
  const hex = getComputedStyle(document.documentElement).getPropertyValue('--page').trim().slice(1);
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
}

function noiseTexture() {
  const data = new Uint8Array(64 ** 3).map(() => Math.random() * 256);
  const texture = new Data3DTexture(data, 64, 64, 64);
  texture.format = RedFormat;
  texture.minFilter = texture.magFilter = LinearFilter;
  texture.wrapS = texture.wrapT = texture.wrapR = RepeatWrapping;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;
  return texture;
}

function particleField(count: number) {
  const place = new Float32Array(count * 3);
  const seed = new Float32Array(count * 4);
  for (let i = 0; i < count; i += 1) {
    place.set([(Math.random() - 0.5) * 3.4, (Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 3], i * 3);
    seed.set([0.7 + Math.random() ** 4 * 3.4, Math.random(), 0.3 + Math.random() * 1.1, Math.random() * 6.28], i * 4);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(place, 3));
  geometry.setAttribute('aSeed', new BufferAttribute(seed, 4));
  return geometry;
}

/** Evenly spaced points on a sphere of radius 1. */
function shellDots(count: number) {
  const place = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const ring = Math.sqrt(1 - y * y);
    place.set([ring * Math.cos(i * 2.39996), y, ring * Math.sin(i * 2.39996)], i * 3);
  }
  return new BufferGeometry().setAttribute('position', new BufferAttribute(place, 3));
}

interface Props {
  playing: boolean;
  /** Off for reduced motion and very short screens: the body is shown, without the journey. */
  travel: boolean;
  onFail: () => void;
}

/**
 * Draws the star or black hole behind its parent (the stage) and flies into it as the stage's own parent
 * scrolls past. Publishes the trip as `--trip` (0 to 1) on the stage, for the text to follow.
 */
export default function Portal({ playing, travel, onFail }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const control = useRef<((on: boolean) => void) | null>(null);
  const wantsPlay = useRef(playing);

  useEffect(() => {
    const surface = canvas.current;
    const stage = surface?.parentElement;
    const track = stage?.parentElement;
    const spot = stage?.querySelector<HTMLElement>('.portal-spot');
    if (!surface || !stage || !track || !spot) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas: surface, powerPreference: 'high-performance' });
    } catch {
      onFail();
      return;
    }
    renderer.autoClear = false;

    const phone = window.innerWidth < 860;
    const root = document.documentElement;
    const isDark = () => root.dataset.theme === 'dark';

    const noise = noiseTexture();
    const shared = {
      uNoise: { value: noise },
      uSize: { value: new Vector2(1, 1) }, uFull: { value: new Vector2(1, 1) }, uCenter: { value: new Vector2() },
      uCam: { value: new Vector3() }, uView: { value: new Matrix3() }, uFocal: { value: FOCAL },
      uTime: { value: 20 }, uDive: { value: 0 }, uPower: { value: 1 }, uWash: { value: 0 }, uNight: { value: isDark() ? 1 : 0 },
      uUnit: { value: 1 }, uBody: { value: 0 },
    };
    const target = new WebGLRenderTarget(1, 1, { minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false });
    const gasTarget = new WebGLRenderTarget(2048, 512, {
      wrapS: RepeatWrapping, wrapT: ClampToEdgeWrapping, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter,
      generateMipmaps: true, depthBuffer: false,
    });
    const screen = new PlaneGeometry(2, 2);
    const full = (fragmentShader: string, extra = {}) => new ShaderMaterial({
      vertexShader: screenVertex, fragmentShader, uniforms: { ...shared, ...extra }, depthTest: false, depthWrite: false,
    });
    const star = full(starFragment);
    const hole = full(holeFragment, { uGas: { value: gasTarget.texture } });
    const gas = full(gasFragment, { uSize: { value: new Vector2(2048, 512) } });
    const page = { value: new Vector3(...pageColor()) };
    const finish = full(finishFragment, { uImage: { value: target.texture }, uPage: page });
    const dust = new ShaderMaterial({
      vertexShader: particleVertex, fragmentShader: particleFragment, uniforms: shared,
      transparent: true, depthTest: false, depthWrite: false,
    });
    const shell = new ShaderMaterial({
      vertexShader: shellVertex, fragmentShader: shellFragment, uniforms: shared,
      transparent: true, depthTest: false, depthWrite: false,
    });
    const dots = shellDots(900);
    const field = particleField(phone ? 260 : 520);

    const sceneOf = (item: Mesh | Points) => {
      item.frustumCulled = false;
      const scene = new Scene();
      scene.add(item);
      return scene;
    };
    const scenes = {
      star: sceneOf(new Mesh(screen, star)), hole: sceneOf(new Mesh(screen, hole)),
      finish: sceneOf(new Mesh(screen, finish)), gas: sceneOf(new Mesh(screen, gas)), dust: sceneOf(new Points(field, dust)), shell: sceneOf(new Points(dots, shell)),
    };
    const camera = new Camera();

    const box = { width: 1, height: 1, x: 0, y: 0, spot: 1 };
    let quality = 1;
    let trip = 0;
    let swap = isDark() ? 1 : 0; // 0 star, 1 black hole
    let pointerX = 0;
    let pointerY = 0;
    let lookX = 0;
    let lookY = 0;
    let frame = 0;
    let last = 0;
    let running = false;
    let ready = false;
    let visible = true;
    let gone = false;
    let preparing: Promise<unknown> = Promise.resolve();
    let slowTime = 0;
    let slowFrames = 0;

    const tripGoal = () => {
      const length = track.offsetHeight - stage.offsetHeight;
      return travel && length > 0 ? Math.min(1, Math.max(0, -track.getBoundingClientRect().top / length)) : 0;
    };

    const resize = () => {
      // Layout offsets ignore the intro's own movement, so this is safe in the middle of a trip.
      const side = spot.offsetParent as HTMLElement;
      const left = side.offsetLeft + spot.offsetLeft + spot.offsetWidth / 2;
      const top = side.offsetTop + spot.offsetTop + spot.offsetHeight / 2;
      box.width = stage.clientWidth;
      box.height = stage.clientHeight;
      box.x = (left * 2 - box.width) / box.height;
      box.y = 1 - (top * 2) / box.height;
      box.spot = Math.min(spot.offsetWidth, spot.offsetHeight * 1.25) / box.height;
      const ratio = Math.min(window.devicePixelRatio, phone ? 2 : 1.75);
      renderer.setPixelRatio(ratio);
      renderer.setSize(box.width, box.height, false);
      renderer.getDrawingBufferSize(shared.uFull.value);
      const traced = quality * Math.min(ratio, phone ? 1.6 : 1.25);
      shared.uSize.value.set(Math.round(box.width * traced), Math.round(box.height * traced));
      target.setSize(shared.uSize.value.x, shared.uSize.value.y);
    };

    const right = new Vector3();
    const up = new Vector3();
    const forward = new Vector3();
    const aim = (distance: number, turn: number, lift: number, roll: number) => {
      const cam = shared.uCam.value.set(Math.sin(turn) * Math.cos(lift), Math.sin(lift), Math.cos(turn) * Math.cos(lift));
      forward.copy(cam).negate();
      right.set(0, 1, 0).cross(forward).negate().normalize();
      up.crossVectors(right, forward).normalize();
      const c = Math.cos(roll);
      const s = Math.sin(roll);
      const rx = right.clone().multiplyScalar(c).addScaledVector(up, s);
      const ux = up.clone().multiplyScalar(c).addScaledVector(right, -s);
      shared.uView.value.set(rx.x, ux.x, forward.x, rx.y, ux.y, forward.y, rx.z, ux.z, forward.z);
      cam.multiplyScalar(distance);
    };

    const draw = () => {
      // The star collapses to a point, flares, and the black hole opens from it (and back).
      const dark = swap >= 0.5;
      const scale = Math.max(0.02, dark ? smooth(0.5, 1, swap) : 1 - smooth(0, 0.5, swap));
      const flare = 1 - Math.abs(swap - 0.5) * 2;
      const dive = (trip / 0.92) ** 1.5;

      if (dark) {
        const start = (FOCAL * DISK_EDGE) / (box.spot * 1.02 * scale);
        const distance = start * (1.9 / start) ** Math.min(1, dive);
        aim(distance, lookX * 0.16, 0.13 + smooth(0, 0.8, trip) * 0.75 + lookY * 0.07, mix(-0.24, 0.12, smooth(0, 1, trip)));
        shared.uUnit.value = start;
        shared.uBody.value = (FOCAL * 2.7) / distance;
      } else {
        const size = box.spot * 0.70 * scale;
        const start = Math.sqrt(1 + (FOCAL / size) ** 2);
        const distance = 1 + (start - 1) * (0.05 / (start - 1)) ** Math.min(1, dive);
        aim(distance, lookX * 0.22, lookY * 0.14, smooth(0, 1, trip) * 0.2);
        shared.uUnit.value = start;
        shared.uBody.value = FOCAL / Math.sqrt(distance * distance - 1);
      }
      const centred = 1 - smooth(0, 0.5, trip);
      shared.uCenter.value.set(box.x * centred, box.y * centred);
      shared.uDive.value = smooth(0.1, 0.85, trip);
      shared.uWash.value = smooth(0.66, 0.88, trip);
      shared.uPower.value = 1 + flare * flare * 0.5;

      renderer.setRenderTarget(target);
      renderer.render(dark ? scenes.hole : scenes.star, camera);
      renderer.setRenderTarget(null);
      renderer.render(scenes.finish, camera);
      if (!dark && shared.uDive.value < 1) renderer.render(scenes.shell, camera);
      renderer.render(scenes.dust, camera);
      stage.style.setProperty('--trip', trip.toFixed(4));
    };

    /** Lowers the traced resolution when frames run long. Text and particles stay sharp. */
    const watchSpeed = (seconds: number) => {
      if (seconds > 0.4) return;
      slowTime += seconds;
      slowFrames += 1;
      if (slowFrames < 24) return;
      if (slowTime / slowFrames > 0.021 && quality > 0.34) {
        quality = Math.max(0.34, quality * 0.8);
        resize();
      }
      slowTime = 0;
      slowFrames = 0;
    };

    const step = (now: number) => {
      const real = Math.max(0, (now - last) / 1000);
      const seconds = Math.min(0.05, real);
      last = now;
      watchSpeed(real);

      const goal = tripGoal();
      trip += (goal - trip) * (1 - Math.exp(-seconds * 9));
      if (Math.abs(goal - trip) < 0.0004) trip = goal;
      const side = isDark() ? 1 : 0;
      swap = travel ? swap + Math.sign(side - swap) * Math.min(Math.abs(side - swap), Math.min(real, 0.1) / SWAP_SECONDS) : side;
      const night = shared.uNight;
      night.value += Math.sign(side - night.value) * Math.min(Math.abs(side - night.value), Math.min(real, 0.1) / DAWN_SECONDS);
      const ease = 1 - Math.exp(-seconds * 3);
      lookX += (pointerX - lookX) * ease;
      lookY += (pointerY - lookY) * ease;
      if (wantsPlay.current) shared.uTime.value += seconds;
      draw();

      const settled = trip === goal && swap === side && night.value === side && Math.abs(pointerX - lookX) + Math.abs(pointerY - lookY) < 0.002;
      // Nothing left to see once the page colour has taken over.
      if (visible && (!settled || (wantsPlay.current && trip < 0.9))) frame = requestAnimationFrame(step);
      else running = false;
    };
    const wake = () => {
      if (running || !ready || !visible) return;
      running = true;
      last = performance.now();
      slowTime = 0;
      slowFrames = 0;
      frame = requestAnimationFrame(step);
    };
    control.current = (on) => { wantsPlay.current = on; wake(); };

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !wantsPlay.current) return;
      pointerX = (event.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (event.clientY / window.innerHeight - 0.5) * 2;
      wake();
    };
    stage.addEventListener('pointermove', onPointer);
    window.addEventListener('scroll', wake, { passive: true });
    const themeWatch = new MutationObserver(() => {
      page.value.set(...(pageColor() as [number, number, number]));
      wake();
    });
    themeWatch.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
    seen.observe(stage);
    const sizer = new ResizeObserver(() => {
      resize();
      if (ready && !running) draw();
    });
    sizer.observe(stage);

    // Prepare the shaders off the main thread, then fade in.
    resize();
    trip = tripGoal();
    const first = isDark() ? scenes.hole : scenes.star;
    const second = isDark() ? scenes.star : scenes.hole;
    preparing = Promise.all([first, scenes.finish, scenes.dust, scenes.shell, scenes.gas].map((scene) => renderer.compileAsync(scene, camera)))
      .then(() => {
        if (gone) return undefined;
        renderer.setRenderTarget(gasTarget);
        renderer.render(scenes.gas, camera);
        ready = true;
        draw();
        stage.classList.add('lit');
        wake();
        return renderer.compileAsync(second, camera);
      })
      .catch(() => { if (!gone) onFail(); });

    return () => {
      gone = true;
      control.current = null;
      cancelAnimationFrame(frame);
      stage.classList.remove('lit');
      stage.style.removeProperty('--trip');
      stage.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', wake);
      themeWatch.disconnect();
      seen.disconnect();
      sizer.disconnect();
      // Shaders still being prepared must finish first.
      preparing.finally(() => {
        [star, hole, gas, finish, dust, shell, screen, field, dots, noise, target, gasTarget].forEach((item) => item.dispose());
        renderer.dispose();
      });
    };
  }, [travel, onFail]);

  useEffect(() => control.current?.(playing), [playing]);

  return <canvas ref={canvas} aria-hidden="true" />;
}
