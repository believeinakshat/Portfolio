/** Paints the Game Sales sky, its globes of flowing light, the burst under the pointer and every dot, on the graphics chip. */

const MOST = 12; // globes in one picture
export const BURST = 260; // the most dots one burst can throw

/** Gola's flowing light, in Game Sales colours. */
const skyFragment = `
  precision highp float;
  uniform vec2 view;
  uniform float sharp, time, glow;
  uniform vec3 globes[${MOST}]; // x, y and size of each
  uniform mat3 turn;
  uniform vec3 touch; // x, y and strength
  const vec3 DEEP = vec3(0.086, 0.129, 0.145);
  const vec3 RED = vec3(0.698, 0.012, 0.102);
  const vec3 ORANGE = vec3(0.941, 0.596, 0.282);

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1) * 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }
  float layers(vec3 p) {
    float sum = 0.0, size = 0.5;
    for (int i = 0; i < 3; i++) { sum += size * noise(p); p = p * 2.03 + 7.1; size *= 0.5; }
    return sum * 1.07;
  }

  void main() {
    vec2 at = vec2(gl_FragCoord.x, view.y * sharp - gl_FragCoord.y) / sharp;
    float low = at.y / view.y;
    vec3 colour = DEEP * 0.32 + RED * 0.10 * low * low;
    float near = exp(-dot(at - touch.xy, at - touch.xy) / 7000.0) * touch.z;

    vec3 ball = vec3(0.0);
    float seed = 0.0, away = 100.0;
    for (int i = 0; i < ${MOST}; i++) {
      if (globes[i].z < 1.0) continue;
      float d = length(at - globes[i].xy) / globes[i].z;
      if (d < away) { away = d; ball = globes[i]; seed = float(i) * 3.7; }
    }
    if (away < 100.0) {
      vec2 q = (at - ball.xy) / ball.z;
      float side = 0.5 + 0.5 * sin(atan(q.y, q.x) + time * 0.12);
      // The halo, one colour melting into the other around the edge.
      colour += mix(RED * 1.1, ORANGE * 0.75, side) * exp(-max(0.0, away - 1.0) * 6.5) * 0.62 * step(1.0, away) * glow;
      float inside = smoothstep(1.0, 1.0 - 1.5 / (ball.z * sharp), away);
      if (inside > 0.0) {
        float face = sqrt(max(0.0, 1.0 - away * away));
        vec3 point = turn * vec3(q, face);
        float t = time * 0.07;
        // Bends the pattern with itself, so the light flows like slow liquid.
        vec3 p = point * 1.5 + seed;
        vec3 bend = vec3(layers(p + t), layers(p + 4.2 - t), layers(p + 9.1 + t * 0.6));
        float flow = layers(p + bend * 1.9 + vec3(0.0, t * 0.8, 0.0));
        float ribbons = smoothstep(0.34, 0.80, flow);
        float threads = pow(1.0 - abs(flow * 2.0 - 1.0), 7.0);
        vec3 light = mix(RED, ORANGE * 0.9, smoothstep(0.42, 0.66, bend.x + point.y * 0.1));
        vec3 skin = DEEP * (0.3 + 0.3 * face) + light * (ribbons * 0.95 + threads * 0.36) * (0.35 + 0.65 * face);
        skin += mix(RED * 1.2, ORANGE, side) * pow(1.0 - face, 3.0) * 1.1;
        colour = mix(colour, skin, inside * glow);
      }
    }
    colour += mix(RED, ORANGE, near * 0.6) * near * 0.5;
    colour += (hash(vec3(gl_FragCoord.xy, 1.0)) - 0.5) / 160.0; // hides banding
    gl_FragColor = vec4(colour, 1.0);
  }`;

const skyVertex = 'attribute vec2 corner; void main() { gl_Position = vec4(corner, 0.0, 1.0); }';

const dotVertex = `
  attribute vec4 place; // x, y, nearness and how far the burst has thrown it
  attribute vec2 lit; // lit now, lit before
  uniform vec2 view;
  uniform float size, sharp, shown;
  uniform vec3 touch;
  varying vec4 colour;
  varying float across;
  void main() {
    float near = place.z;
    float on = mix(lit.y, lit.x, shown);
    float front = smoothstep(-0.05, 0.6, near); // dots fade as they go round the back
    vec3 tint = mix(vec3(0.72, 0.74, 0.76), vec3(1.0, 0.74, 0.46), on);
    colour = vec4(tint, mix(mix(0.03, 0.32, front) * clamp(size / 1.7, 0.3, 1.0), mix(0.12, 1.0, front), on));
    vec2 off = place.xy - touch.xy;
    colour.a *= 1.0 - 0.8 * touch.z * exp(-dot(off, off) / 4200.0); // clears a space for the burst
    colour.a = mix(colour.a, 1.0, smoothstep(0.0, 0.25, place.w));
    across = (size * (0.72 + 0.28 * near) + 2.2 * place.w) * sharp + 1.0;
    gl_PointSize = across;
    gl_Position = vec4(place.x / view.x * 2.0 - 1.0, 1.0 - place.y / view.y * 2.0, 0.0, 1.0);
  }`;

const dotFragment = `
  precision mediump float;
  varying vec4 colour;
  varying float across;
  void main() {
    float edge = clamp((0.5 - length(gl_PointCoord - 0.5)) * across + 0.5, 0.0, 1.0);
    float alpha = colour.a * edge;
    gl_FragColor = vec4(colour.rgb * alpha, alpha);
  }`;

const lineVertex = `
  attribute vec4 end; // x, y, strength, and 1 at the tip
  uniform vec2 view;
  varying vec4 colour;
  void main() {
    float alpha = end.z * mix(0.55, 0.9, end.w);
    colour = vec4(mix(vec3(0.90, 0.16, 0.16), vec3(0.941, 0.596, 0.282), end.w) * alpha, alpha);
    gl_Position = vec4(end.x / view.x * 2.0 - 1.0, 1.0 - end.y / view.y * 2.0, 0.0, 1.0);
  }`;

const plainFragment = 'precision mediump float; varying vec4 colour; void main() { gl_FragColor = colour; }';

const DUST = 420;
/** Dust circling behind the globes, like Gola's. It is only scenery, so it keeps off them. */
const dustVertex = `
  attribute vec4 seed;
  uniform vec2 view;
  uniform float sharp, time;
  uniform vec3 globes[${MOST}];
  varying vec4 colour;
  void main() {
    float angle = seed.x * 6.2831 + time * (0.02 + 0.04 * seed.w);
    float far = 0.45 + 0.75 * seed.y;
    vec2 at = view * 0.5 + vec2(cos(angle) * far * view.x * 0.55, (sin(angle) * far * 0.42 + (seed.z - 0.5) * 0.45 - cos(angle) * 0.12) * view.y);
    float light = (0.25 + 0.6 * seed.w * seed.w) * (0.75 + 0.25 * sin(time * (0.6 + seed.z) + seed.x * 40.0));
    if (globes[0].z == 0.0) light *= 0.4; // so it isn't mistaken for the dots of a flat chart
    for (int i = 0; i < ${MOST}; i++) if (globes[i].z > 0.0) light *= smoothstep(globes[i].z, globes[i].z + 10.0, length(at - globes[i].xy));
    colour = vec4(mix(vec3(0.95, 0.35, 0.32), vec3(0.98, 0.78, 0.58), seed.z) * light, 0.0);
    gl_PointSize = (2.0 + 4.0 * seed.w * seed.w) * sharp;
    gl_Position = vec4(at.x / view.x * 2.0 - 1.0, 1.0 - at.y / view.y * 2.0, 0.0, 1.0);
  }`;
const dustFragment = 'precision mediump float; varying vec4 colour; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = colour * exp(-d * d * 4.0) * (1.0 - smoothstep(0.8, 1.0, d)); }';

export interface Ball { x: number; y: number; size: number }
export interface Look { wide: number; tall: number; sharp: number; size: number; glow: number; shown: number; time: number; globes: Ball[]; turn: number[]; touch: [number, number, number] }

/** Returns null where the browser has no WebGL. */
export function dotPrinter(count: number) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { antialias: true });
  if (!gl) return null;

  /** One painting step: its program, its points and its settings. */
  const brush = (vertex: string, fragment: string, attributes: [name: string, parts: number, data: Float32Array | number][]) => {
    const program = gl.createProgram()!;
    for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    const inputs = attributes.map(([name, parts, data]) => {
      const buffer = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      if (typeof data === 'number') gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      else gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      return { buffer, parts, at: gl.getAttribLocation(program, name) };
    });
    const places = new Map<string, WebGLUniformLocation | null>();
    return {
      at(name: string) {
        if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name));
        return places.get(name)!;
      },
      fill(input: number, data: Float32Array) {
        gl.bindBuffer(gl.ARRAY_BUFFER, inputs[input].buffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
      },
      use() {
        gl.useProgram(program);
        for (const { buffer, parts, at } of inputs) {
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.enableVertexAttribArray(at);
          gl.vertexAttribPointer(at, parts, gl.FLOAT, false, 0, 0);
        }
      },
    };
  };

  const marks = new Float32Array(count * 2);
  const balls = new Float32Array(MOST * 3);
  const sky = brush(skyVertex, skyFragment, [['corner', 2, new Float32Array([-1, -1, 3, -1, -1, 3])]]);
  const dust = brush(dustVertex, dustFragment, [['seed', 4, Float32Array.from({ length: DUST * 4 }, Math.random)]]);
  const lines = brush(lineVertex, plainFragment, [['end', 4, BURST * 8 * 4]]);
  const dots = brush(dotVertex, dotFragment, [['place', 4, count * 16], ['lit', 2, count * 8]]);
  if (!sky || !dust || !lines || !dots) return null;
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return {
    canvas,
    /** Says which dots are lit now and which were before. */
    light(now: number[], before: number[]) {
      marks.fill(0);
      now.forEach((dot) => { marks[dot * 2] = 1; });
      before.forEach((dot) => { marks[dot * 2 + 1] = 1; });
      dots.fill(1, marks);
    },
    /** Paints one picture. Each burst line is two ends of four numbers. */
    print(places: Float32Array, burst: Float32Array, thrown: number, look: Look) {
      if (gl.isContextLost()) return false;
      const { wide, tall, sharp, time, globes, touch } = look;
      const across = Math.round(wide * sharp);
      const down = Math.round(tall * sharp);
      if (canvas.width !== across || canvas.height !== down) { canvas.width = across; canvas.height = down; }
      gl.viewport(0, 0, across, down);
      balls.fill(0);
      globes.forEach(({ x, y, size }, i) => balls.set([x, y, size], i * 3));

      sky.use();
      gl.uniform2f(sky.at('view'), wide, tall);
      gl.uniform1f(sky.at('sharp'), sharp);
      gl.uniform1f(sky.at('time'), time);
      gl.uniform1f(sky.at('glow'), look.glow);
      gl.uniform3fv(sky.at('globes[0]'), balls);
      gl.uniformMatrix3fv(sky.at('turn'), false, look.turn); // read sideways, which undoes the turn
      gl.uniform3f(sky.at('touch'), ...touch);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      dust.use();
      gl.uniform2f(dust.at('view'), wide, tall);
      gl.uniform1f(dust.at('sharp'), sharp);
      gl.uniform1f(dust.at('time'), time);
      gl.uniform3fv(dust.at('globes[0]'), balls);
      gl.drawArrays(gl.POINTS, 0, DUST);

      dots.fill(0, places);
      dots.use();
      gl.uniform2f(dots.at('view'), wide, tall);
      gl.uniform1f(dots.at('sharp'), sharp);
      gl.uniform1f(dots.at('size'), look.size);
      gl.uniform1f(dots.at('shown'), look.shown);
      gl.uniform3f(dots.at('touch'), ...touch);
      gl.drawArrays(gl.POINTS, 0, count);

      if (thrown) {
        lines.fill(0, burst);
        lines.use();
        gl.uniform2f(lines.at('view'), wide, tall);
        gl.drawArrays(gl.LINES, 0, thrown * 2);
      }
      return true;
    },
    stop() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
