import { BURST, dotPrinter, type Ball } from './dotPrinter';

/** Moves the Game Sales dots: around globes, into charts, and out in a burst under the pointer. */

/**
 * Where every dot goes: flat, or on a globe as points one unit from its middle.
 * One big globe can be spun by hand. Small ones only turn on the spot, so the lit share always faces you.
 */
export type Shape = { x: Float32Array; y: Float32Array; gap: number; globes: Ball[]; on?: Uint8Array; points?: Float32Array };
type Turn = number[]; // a 3 by 3 rotation, row by row
type Point = { x: number; y: number };

const FLIGHT = 1300;
const REACH = 92; // how far around the pointer the burst picks up dots

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** A turn around an axis. */
function around([ax, ay, az]: number[], angle: number): Turn {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const t = 1 - c;
  return [t * ax * ax + c, t * ax * ay - s * az, t * ax * az + s * ay, t * ax * ay + s * az, t * ay * ay + c, t * ay * az - s * ax, t * ax * az - s * ay, t * ay * az + s * ax, t * az * az + c];
}
const after = (a: Turn, b: Turn): Turn => [0, 1, 2].flatMap((row) => [0, 1, 2].map((col) => a[row * 3] * b[col] + a[row * 3 + 1] * b[col + 3] + a[row * 3 + 2] * b[col + 6]));

/** A steady random number for each dot. */
const chance = (dot: number) => { const wild = Math.sin(dot * 127.1 + 3.7) * 43758.5453; return wild - Math.floor(wild); };

export function dotField(canvas: HTMLCanvasElement, count: number) {
  const pen = canvas.getContext('2d')!;
  const printer = dotPrinter(count);
  const x = new Float32Array(count);
  const y = new Float32Array(count);
  const z = new Float32Array(count).fill(1); // how near the front a dot is, from -1 to 1
  const luck = Float32Array.from({ length: count }, (_, dot) => chance(dot));
  const length = Float32Array.from({ length: count }, (_, dot) => 34 + 120 * chance(dot + 0.5)); // how far a burst throws it
  const places = new Float32Array(count * 4);
  const lines = new Float32Array(BURST * 8);
  let wide = 0;
  let tall = 0;
  let sharp = 1;
  let gap = 1.5;
  let lit: number[] = [];
  let wasLit: number[] = [];
  let flight: { from: { x: Float32Array; y: Float32Array; z: Float32Array; gap: number; globes: Ball[] }; start: number } | null = null;
  let shape: Shape | null = null;
  let globes: Ball[] = []; // the ones on screen, which fade as the dots fly
  let glow = 0;
  let turn = after(around([0, 1, 0], 0.5), around([1, 0, 0], 0.55)); // tips the lit patch towards you
  let spin = 0;
  let throwing = { x: 0, y: 0 }; // how fast a drag left it turning
  let held = false;
  let facing = false; // turning to bring the picked dot to the front
  let seen = true;
  let shown = 1; // how far the new lit dots have faded in
  let frame = 0;
  let last = 0;
  let time = 0;
  let picked = -1;
  let pointer: Point | null = null;
  const burst = { x: 0, y: 0, size: 0 }; // follows the pointer, a little behind

  const single = () => shape?.globes.length === 1;

  /** Copies the dots for painting, throwing some of those near the pointer outwards. Returns how many. */
  function arrange() {
    const nearby = Math.PI * REACH * REACH / (gap * gap);
    const share = Math.min(1, (single() ? 300 : 170) / nearby);
    let thrown = 0;
    for (let dot = 0; dot < count; dot++) {
      let px = x[dot];
      let py = y[dot];
      let out = 0;
      if (burst.size > 0.01 && z[dot] > 0.05 && dot !== picked && thrown < BURST && luck[dot] < share) {
        const dx = px - burst.x;
        const dy = py - burst.y;
        const away = Math.hypot(dx, dy);
        if (away < REACH && away > 0.5) {
          out = (1 - (away / REACH) ** 2) * burst.size;
          const far = length[dot] * out;
          px += (dx / away) * far;
          py += (dy / away) * far;
          const at = thrown * 8;
          lines[at] = burst.x; lines[at + 1] = burst.y; lines[at + 2] = out; lines[at + 3] = 0;
          lines[at + 4] = px; lines[at + 5] = py; lines[at + 6] = out; lines[at + 7] = 1;
          thrown++;
        }
      }
      places[dot * 4] = px;
      places[dot * 4 + 1] = py;
      places[dot * 4 + 2] = z[dot];
      places[dot * 4 + 3] = out;
    }
    return thrown;
  }

  /** The plain way, one square at a time, for browsers without WebGL. */
  function drawPlain(size: number) {
    for (const ball of globes) {
      pen.fillStyle = `rgba(178, 3, 26, ${0.45 * glow})`;
      pen.beginPath();
      pen.arc(ball.x, ball.y, ball.size, 0, Math.PI * 2);
      pen.fill();
    }
    const all = (dots: Iterable<number>, colour: string) => {
      pen.fillStyle = colour;
      for (const dot of dots) if (z[dot] > 0) pen.fillRect(x[dot] - size / 2, y[dot] - size / 2, size, size);
    };
    all(x.keys(), '#a3aeb370');
    all(lit, '#f09848');
  }

  function draw() {
    const size = Math.max(0.5, gap * 0.8);
    pen.setTransform(sharp, 0, 0, sharp, 0, 0);
    pen.clearRect(0, 0, wide, tall);
    const thrown = printer ? arrange() : 0;
    const look = { wide, tall, sharp, size, glow, shown, time, globes, turn: now, touch: [burst.x, burst.y, burst.size] as [number, number, number] };
    if (printer?.print(places, lines, thrown, look)) pen.drawImage(printer.canvas, 0, 0, wide, tall);
    else drawPlain(size);
    if (picked >= 0 && z[picked] > 0) {
      pen.strokeStyle = '#fff';
      pen.lineWidth = 2;
      pen.beginPath();
      pen.arc(x[picked], y[picked], Math.max(6, size * 1.6), 0, Math.PI * 2);
      pen.stroke();
    }
  }

  /** Turns the globe the way a hand would, by angles across and down. */
  function roll(across: number, down: number) {
    if (across) turn = after(around([0, 1, 0], across), turn);
    if (down) turn = after(around([1, 0, 0], -down), turn);
  }

  let now: Turn = turn; // the turn and the spin together, worked out once a frame
  const ready = () => { now = after(single() ? turn : [1, 0, 0, 0, 1, 0, 0, 0, 1], around([0, 0, 1], spin)); };

  /** Puts a dot where its shape wants it. */
  function place(dot: number) {
    const { points, on, globes: balls, x: flatX, y: flatY } = shape!;
    if (!points) { x[dot] = flatX[dot]; y[dot] = flatY[dot]; z[dot] = 1; return; }
    const ball = balls[on ? on[dot] : 0];
    const a = points[dot * 3];
    const b = points[dot * 3 + 1];
    const c = points[dot * 3 + 2];
    x[dot] = ball.x + ball.size * (now[0] * a + now[1] * b + now[2] * c);
    y[dot] = ball.y + ball.size * (now[3] * a + now[4] * b + now[5] * c);
    z[dot] = now[6] * a + now[7] * b + now[8] * c;
  }

  function step(when: number) {
    const past = Math.min(0.032, (when - last) / 1000 || 0.016);
    last = when;
    const calm = still();
    if (!calm) time += past;
    if (single()) {
      const ball = shape!.globes[0];
      if (facing && picked >= 0) {
        const angle = Math.acos(Math.min(1, Math.max(-1, z[picked])));
        const side = Math.hypot(x[picked] - ball.x, y[picked] - ball.y) || 1;
        if (angle < 0.3) facing = false;
        else turn = after(around([(y[picked] - ball.y) / side, -(x[picked] - ball.x) / side, 0], angle * (calm ? 0.8 : 1 - Math.exp(-4 * past))), turn);
      } else if (!held) {
        roll(throwing.x * past, throwing.y * past);
        const slower = Math.exp(-2.2 * past);
        throwing = { x: throwing.x * slower, y: throwing.y * slower };
      }
    }
    if (!calm && !pointer && !held && !facing) spin += past * 0.1; // it waits while you look around
    ready();

    // The burst opens under the pointer, trails it, and folds away when it leaves.
    const open = pointer && !calm ? 1 : 0;
    burst.size += (open - burst.size) * (1 - Math.exp(-(open ? 7 : 5) * past));
    if (pointer) {
      const catchUp = burst.size < 0.05 ? 1 : 1 - Math.exp(-14 * past);
      burst.x += (pointer.x - burst.x) * catchUp;
      burst.y += (pointer.y - burst.y) * catchUp;
    }

    if (flight) {
      const { from, start } = flight;
      const done = calm ? 1 : Math.min(1, Math.max(0, (when - start) / FLIGHT));
      for (let dot = 0; dot < count; dot++) {
        const wait = luck[dot] * 0.35; // dots leave one after another
        const along = Math.min(1, Math.max(0, (done - wait) / 0.65));
        const ease = 1 - (1 - along) ** 3;
        place(dot);
        x[dot] = from.x[dot] + (x[dot] - from.x[dot]) * ease;
        y[dot] = from.y[dot] + (y[dot] - from.y[dot]) * ease;
        z[dot] = from.z[dot] + (z[dot] - from.z[dot]) * ease;
      }
      gap = from.gap + (shape!.gap - from.gap) * done;
      globes = done < 0.4 ? from.globes : shape!.globes; // the old globes fade, then the new ones light up
      glow = done < 0.4 ? 1 - done / 0.4 : (done - 0.4) / 0.6;
      shown = done;
      if (done === 1) flight = null;
    } else if (shape?.points) for (let dot = 0; dot < count; dot++) place(dot);

    draw();
    const busy = flight || facing || held || burst.size > 0.01;
    frame = seen && (!calm || busy) ? requestAnimationFrame(step) : 0;
  }

  const wake = () => {
    if (frame || !wide) return; // no size yet: the card is showing its text
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  return {
    /** Flies every dot to its place in a shape, and lights the ones that matter. */
    show(newShape: Shape, newLit: number[], newWide: number, newTall: number) {
      const first = !wide;
      const resized = newWide !== wide || newTall !== tall;
      wide = newWide;
      tall = newTall;
      if (resized) {
        sharp = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(wide * sharp);
        canvas.height = Math.round(tall * sharp);
      }
      if (first) for (let dot = 0; dot < count; dot++) { x[dot] = Math.random() * wide; y[dot] = Math.random() * tall; }
      wasLit = lit;
      lit = newLit;
      printer?.light(lit, wasLit);
      shown = 0;
      shape = newShape;
      facing = false;
      throwing = { x: 0, y: 0 };
      flight = { from: { x: x.slice(), y: y.slice(), z: z.slice(), gap, globes }, start: performance.now() };
      wake();
    },
    /** Rings a dot, turning the globe to face it when asked. */
    pick(dot: number, face: boolean) {
      picked = dot;
      facing = face && single();
      if (facing) throwing = { x: 0, y: 0 };
      wake();
    },
    /** The dot nearest a point among the first few, or -1. */
    near(at: Point, among: number) {
      let best = -1;
      let nearest = 14;
      for (let dot = 0; dot < among; dot++) {
        if (z[dot] < 0.12) continue; // round the back
        const away = Math.hypot(x[dot] - at.x, y[dot] - at.y);
        if (away < nearest) { nearest = away; best = dot; }
      }
      return best;
    },
    /** Opens the burst at a point, or folds it away. */
    point(at: Point | null) { pointer = at; wake(); },
    /** Spins the globe with a drag. */
    drag(across: number, down: number, took: number) {
      if (!single()) return;
      const by = { x: across / shape!.globes[0].size, y: down / shape!.globes[0].size };
      held = true;
      facing = false;
      roll(by.x, by.y);
      const fast = 1 / Math.max(0.008, took);
      throwing = still() ? { x: 0, y: 0 } : { x: Math.max(-6, Math.min(6, by.x * fast)), y: Math.max(-6, Math.min(6, by.y * fast)) };
      wake();
    },
    letGo() { held = false; wake(); },
    /** Stops all work while it is off the screen. */
    watch(on: boolean) { seen = on; if (on) wake(); },
    stop() { cancelAnimationFrame(frame); frame = 0; printer?.stop(); },
  };
}
