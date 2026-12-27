import { useEffect, useRef } from 'react';

const PUSH = 150; // how far from the pointer dots move aside, in pixels
const PARALLAX = 0.38;
const LIGHT_PAGE = ['#565f75', '#8d99ae', '#d90429'];
const DARK_PAGE = ['#edf2f4', '#8d99ae', '#ef4b5c'];

interface Dot { x: number; y: number; depth: number; size: number; drift: number; sway: number; phase: number; tint: number }

const newDot = (): Dot => ({
  x: Math.random(), y: Math.random(),
  depth: 0.2 + Math.random() * 0.8,
  size: 0.9 + Math.random() ** 3 * 2.6,
  drift: 3 + Math.random() * 9,
  sway: 4 + Math.random() * 10,
  phase: Math.random() * 6.28,
  tint: Math.random() < 0.18 ? 2 : Math.random() < 0.5 ? 1 : 0,
});
const wrap = (value: number, size: number) => ((value % size) + size) % size;

interface Props {
  playing: boolean;
  /** Fills a dark panel instead of sitting behind the whole page. The panel needs the class `starry`. */
  panel?: boolean;
}

/**
 * Drifting dots. Near ones move more than far ones as the page scrolls, fast scrolling stretches them
 * into streaks, and they make way for the pointer. Paused, they are a still picture.
 */
export default function Particles({ playing, panel = false }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  // Kept outside the effect, so pausing holds the picture instead of dealing new dots.
  const field = useRef<{ dots: Dot[]; time: number }>({ dots: [], time: 20 });

  useEffect(() => {
    const surface = canvas.current;
    const pen = surface?.getContext('2d');
    if (!surface || !pen) return;

    const root = document.documentElement;
    const margin = 12;
    const kept = field.current;
    let width = 0;
    let height = 0;
    let last = 0;
    let frame = 0;
    let visible = true;
    let scroll = window.scrollY;
    let speed = 0;
    const pointer = { x: 0, y: 0, goalX: 0, goalY: 0, power: 0, on: false };

    /** The opening scene hides the page's dots until its own have faded. */
    const covered = () => {
      if (panel) return false;
      const portal = document.querySelector<HTMLElement>('.portal');
      if (!portal || portal.getBoundingClientRect().bottom < window.innerHeight) return false;
      return !(Number(portal.style.getPropertyValue('--trip')) > 0.86);
    };

    const draw = () => {
      pen.clearRect(0, 0, width, height);
      const dark = panel || root.dataset.theme === 'dark';
      const colors = dark ? DARK_PAGE : LIGHT_PAGE;
      const box = panel ? surface.getBoundingClientRect() : { left: 0, top: 0 };
      const px = pointer.x - box.left;
      const py = pointer.y - box.top;
      const parallax = panel ? PARALLAX * 0.4 : PARALLAX;
      pen.lineCap = 'round';
      const { time } = kept;
      for (const dot of kept.dots) {
        let x = wrap(dot.x * width + Math.sin(time * 0.25 + dot.phase) * dot.sway, width + margin * 2) - margin;
        let y = wrap(dot.y * height - time * dot.drift * dot.depth - scroll * dot.depth * parallax, height + margin * 2) - margin;
        const dx = x - px;
        const dy = y - py;
        const away = Math.hypot(dx, dy);
        if (pointer.power > 0.01 && away < PUSH && away > 0) {
          const push = (1 - away / PUSH) ** 2 * 46 * dot.depth * pointer.power;
          x += (dx / away) * push;
          y += (dy / away) * push;
        }
        const streak = Math.max(-34, Math.min(34, speed * dot.depth * parallax * 1.6));
        pen.globalAlpha = (0.3 + dot.depth * 0.6) * (0.72 + 0.28 * Math.sin(time * 0.9 + dot.phase));
        pen.strokeStyle = colors[dot.tint];
        pen.lineWidth = dot.size * (0.8 + dot.depth) * 1.3;
        pen.beginPath();
        pen.moveTo(x, y);
        pen.lineTo(x, y + streak + 0.01);
        pen.stroke();
      }
    };

    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      const seconds = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      kept.time += seconds;
      const top = window.scrollY;
      speed += (top - scroll - speed) * (1 - Math.exp(-seconds * 12));
      scroll = top;
      const ease = 1 - Math.exp(-seconds * 8);
      pointer.x += (pointer.goalX - pointer.x) * ease;
      pointer.y += (pointer.goalY - pointer.y) * ease;
      pointer.power += ((pointer.on ? 1 : 0) - pointer.power) * ease;
      if (!covered()) draw();
    };
    const run = () => {
      cancelAnimationFrame(frame);
      if (!playing || !visible) return;
      last = performance.now();
      scroll = window.scrollY;
      speed = 0;
      frame = requestAnimationFrame(step);
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 2);
      width = surface.clientWidth;
      height = surface.clientHeight;
      surface.width = Math.round(width * ratio);
      surface.height = Math.round(height * ratio);
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.round(Math.min(320, Math.max(44, (width * height) / 5000)));
      while (kept.dots.length < count) kept.dots.push(newDot());
      kept.dots.length = count;
      draw();
    };

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      if (!pointer.on && pointer.power < 0.05) {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
      }
      pointer.goalX = event.clientX;
      pointer.goalY = event.clientY;
      pointer.on = true;
    };
    const onLeave = () => { pointer.on = false; };

    const sizer = new ResizeObserver(resize);
    sizer.observe(surface);
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); });
    seen.observe(surface);
    const themeWatch = new MutationObserver(draw);
    themeWatch.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    if (playing) {
      window.addEventListener('pointermove', onPointer, { passive: true });
      root.addEventListener('pointerleave', onLeave);
    }

    return () => {
      cancelAnimationFrame(frame);
      sizer.disconnect();
      seen.disconnect();
      themeWatch.disconnect();
      window.removeEventListener('pointermove', onPointer);
      root.removeEventListener('pointerleave', onLeave);
    };
  }, [playing, panel]);

  return <canvas ref={canvas} className={panel ? 'particles in-panel' : 'particles'} aria-hidden="true" />;
}
