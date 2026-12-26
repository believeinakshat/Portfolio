/** GLSL for the portal: a star (light theme) and a black hole (dark theme), both ray traced per pixel. */

export const screenVertex = `
  void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const common = `
  precision highp float;
  uniform vec2 uSize;     // drawing size in pixels
  uniform vec2 uCenter;   // where the body sits, in half-heights from the middle
  uniform vec3 uCam;
  uniform mat3 uView;     // columns: right, up, forward
  uniform float uFocal;
  uniform float uTime;
  uniform float uDive;    // 0 outside, 1 inside
  uniform float uPower;   // brightness, peaks while the theme changes
  uniform float uNight;   // 0 light background, 1 dark
  uniform highp sampler3D uNoise;

  float hash(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }
  float noise(vec3 p) {
    vec3 i = floor(p), f = p - i;
    f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return texture(uNoise, (i + f + 0.5) / 64.0).r;
  }
  const mat3 turn = mat3(0.0, 0.8, 0.6, -0.8, 0.36, -0.48, -0.6, -0.48, 0.64);
  float fbm(vec3 p) {
    float sum = 0.0, size = 0.5;
    for (int i = 0; i < 4; i++) { sum += size * noise(p); p = turn * p * 2.03 + 7.1; size *= 0.5; }
    return sum / 0.9375;
  }

  /** Heat to colour, kept inside the palette: deep red, crimson, rose, then a soft off-white. */
  vec3 heat(float t) {
    vec3 c = mix(vec3(0.10, 0.035, 0.07), vec3(0.42, 0.045, 0.115), smoothstep(0.0, 0.30, t));
    c = mix(c, vec3(0.78, 0.13, 0.19), smoothstep(0.24, 0.50, t));
    c = mix(c, vec3(0.92, 0.40, 0.35), smoothstep(0.46, 0.74, t));
    return mix(c, vec3(0.97, 0.78, 0.69), smoothstep(0.72, 1.10, t));
  }

  /** Rolls bright areas off gently so nothing glares. */
  vec3 soften(vec3 c, float top) {
    float peak = max(c.r, max(c.g, c.b));
    float knee = top * 0.65;
    if (peak <= knee) return c;
    return c * (knee + (top - knee) * (1.0 - exp((knee - peak) / (top - knee)))) / peak;
  }

  /** Daylight: the page's off-white, cooling to grey-blue at the edges. */
  vec3 day() {
    vec2 p = (gl_FragCoord.xy * 2.0 - uSize) / uSize.y - uCenter;
    return mix(vec3(0.945, 0.957, 0.965), vec3(0.835, 0.865, 0.902), smoothstep(0.5, 3.0, length(p)));
  }

  vec3 rayDirection() {
    vec2 p = (gl_FragCoord.xy * 2.0 - uSize) / uSize.y - uCenter;
    return normalize(uView * vec3(p, uFocal));
  }
`;

export const starFragment = `
  ${common}
  /** A sunspot: dark centre, ragged lighter rim. */
  float spot(vec3 p, vec3 at, float size, float grain) {
    return smoothstep(size, size * 0.35, distance(p, normalize(at)) + (grain - 0.5) * size * 1.3);
  }

  vec3 surface(vec3 n, float facing) {
    float a = uTime * 0.025;
    vec3 p = vec3(cos(a) * n.x + sin(a) * n.z, n.y, cos(a) * n.z - sin(a) * n.x);
    vec3 drift = vec3(0.0, uTime * 0.03, uTime * 0.02);
    vec3 warp = vec3(noise(p * 3.0 + drift), noise(p * 3.0 + 17.0 - drift), noise(p * 3.0 + 41.0 + drift)) - 0.5;
    float broad = fbm(p * 3.4 + warp * 1.4 + drift);
    float cells = 1.0 - abs(2.0 * fbm(p * 13.0 + warp * 2.6 - drift * 2.0) - 1.0);
    float grain = fbm(p * 34.0 + warp * 4.0 + drift * 4.0);
    float spots = spot(p, vec3(0.42, 0.26, 0.87), 0.085, grain) + spot(p, vec3(0.53, 0.20, 0.82), 0.05, grain)
      + spot(p, vec3(-0.50, -0.30, 0.81), 0.07, grain) + spot(p, vec3(-0.86, 0.34, -0.38), 0.08, grain)
      + spot(p, vec3(0.70, -0.32, -0.64), 0.09, grain) + spot(p, vec3(0.93, 0.24, 0.27), 0.06, grain);
    float t = 0.40 + 0.24 * broad + 0.26 * cells * cells + 0.24 * (grain - 0.40);
    t -= spots * 0.30;
    t *= mix(0.78, 1.10, pow(facing, 0.55));
    t += uDive * uDive * 0.50; // hotter the closer you get
    return heat(t) * (0.86 + 0.28 * t);
  }

  void main() {
    vec3 rd = rayDirection();
    float along = -dot(uCam, rd);
    vec3 near = uCam + rd * along;
    float b = length(near);
    vec3 color = mix(day(), vec3(0.05, 0.052, 0.085), uNight);

    if (along > 0.0) {
      if (b > 0.985 && b < 4.5) {
      vec3 dir = near / max(b, 0.001);
      float e = max(b - 1.0, 0.0);
      float streams = fbm(dir * 2.4 + vec3(uTime * 0.02, 0.0, e * 0.5 - uTime * 0.05));
      float rays = fbm(dir * 8.0 + vec3(0.0, uTime * 0.03, e * 0.9 - uTime * 0.10));
      float corona = exp(-e * 3.4) * (0.25 + 1.1 * streams * streams + 0.7 * rays * streams) + 0.10 * exp(-e * 1.1);
      float flames = smoothstep(0.50, 0.82, fbm(dir * 6.0 + vec3(uTime * 0.05, e * 5.0 - uTime * 0.12, 0.0))) * exp(-e * 11.0);
      // Glow tints the background instead of adding light, so it stays gentle on a pale page.
      float haze = 1.0 - exp(-(corona * 1.25 + flames * 0.9 + exp(-e * 22.0) * 0.5) * uPower);
      color = mix(color, mix(vec3(0.90, 0.30, 0.33), vec3(0.96, 0.62, 0.54), exp(-e * 9.0)), haze * 0.92);
      }
      if (b < 1.0) {
        float depth = along - sqrt(1.0 - b * b);
        vec3 n = uCam + rd * depth;
        float facing = clamp(-dot(n, rd), 0.0, 1.0);
        vec3 lit = mix(surface(n, facing), vec3(0.96, 0.58, 0.50), pow(1.0 - facing, 2.5) * 0.75);
        float edge = smoothstep(0.0, 5.0 * along / (uFocal * uSize.y), 1.0 - b);
        lit = mix(lit, vec3(0.93, 0.95, 0.96), uDive * uDive * 0.8);
        color = mix(color, soften(lit, mix(0.98, 1.6, uDive)), edge);
      }
    }
    gl_FragColor = vec4(color, 1.0);
  }
`;

const INNER = '2.7';
const OUTER = '9.0';

/** The disk's gas, drawn once into a texture: angle across, distance from the hole up. */
export const gasFragment = `
  ${common}
  void main() {
    vec2 at = gl_FragCoord.xy / uSize;
    float a = at.x * 6.2831853, r = mix(${INNER}, ${OUTER}, at.y);
    vec3 ring = vec3(cos(a), sin(a), 0.0);
    float bend = noise(ring * 1.3 + vec3(0.0, 0.0, r * 0.7)) * 1.2;
    float wide = fbm(ring * 1.7 + vec3(5.0, 5.0, r * 2.1 + bend));
    float fine = fbm(ring * 4.2 + vec3(9.0, 3.0, r * 7.0 + bend * 2.0));
    gl_FragColor = vec4(vec3(0.60 * wide + 0.40 * fine), 1.0);
  }
`;

/**
 * Units: 1 = radius of the event horizon. A light path stays in one plane, where 1/r obeys u'' = 1.5u^2 - u,
 * so each pixel follows its own path with simple sums. The bent disk and the shadow come out of the physics.
 */
export const holeFragment = `
  ${common}
  uniform sampler2D uGas;

  vec3 sky(vec3 d) {
    float cloud = fbm(d * 2.2 + 4.0);
    return vec3(0.030, 0.032, 0.055) + vec3(0.075, 0.085, 0.13) * cloud * cloud;
  }

  vec3 stars(vec3 d) {
    vec3 c = vec3(0.0);
    for (int i = 0; i < 2; i++) {
      vec3 p = d * (i == 0 ? 26.0 : 48.0), cell = floor(p);
      float seed = hash(cell + float(i) * 31.0);
      if (seed > 0.90) {
        vec3 at = 0.3 + 0.4 * vec3(hash(cell + 3.1), hash(cell + 5.7), hash(cell + 9.2));
        float glow = smoothstep(0.17, 0.0, length(fract(p) - at));
        c += mix(vec3(0.55, 0.60, 0.70), vec3(1.0, 0.75, 0.68), hash(cell + 1.3)) * glow * glow * (seed - 0.90) * 9.0;
      }
    }
    return c;
  }

  float gas(float angle, float r, float age, float lod) {
    return textureLod(uGas, vec2((angle - age * 2.6 * pow(r, -1.5)) / 6.2831853, (r - ${INNER}) / (${OUTER} - ${INNER})), lod).r;
  }

  vec4 disk(vec3 out_, float r, vec3 rd, float spread) {
    float body = smoothstep(${INNER}, ${INNER} + 0.45, r) * pow(smoothstep(${OUTER}, ${INNER} + 0.6, r), 0.85);
    if (body <= 0.0) return vec4(0.0);
    // Two copies of the flow, each restarted while invisible, so it never winds up into stripes.
    float age = uTime / 14.0, a = fract(age), b = fract(age + 0.5);
    float angle = atan(out_.z, out_.x);
    float lod = clamp(log2(spread * 81.0 / max(abs(rd.y), 0.08)) - 0.5, 0.0, 5.0);
    float flow = mix(gas(angle, r, b * 14.0, lod), gas(angle + 2.0, r, a * 14.0, lod), 1.0 - abs(2.0 * a - 1.0));
    flow = clamp((flow - 0.5) * 1.35 + 0.5, 0.0, 1.0);
    float dense = body * smoothstep(0.16, 0.72, flow + 0.10 * body);
    float speed = sqrt(0.5 / r);
    float shift = sqrt(1.0 - speed * speed) / (1.0 + dot(vec3(-out_.z, 0.0, out_.x), rd) * speed);
    float t = pow(${INNER} / r, 0.62) * (0.58 + 0.5 * flow) * mix(1.0, shift, 0.8);
    return vec4(heat(t) * pow(shift, 1.5) * (0.55 + 0.85 * t), clamp(dense * 1.15, 0.0, 0.97));
  }

  void main() {
    vec3 rd = rayDirection();
    float r0 = length(uCam);
    vec3 e1 = uCam / r0;
    float c = dot(rd, e1);
    float s = max(sqrt(max(0.0, 1.0 - c * c)), 0.0005);
    vec3 e2 = normalize(rd - e1 * c + vec3(1e-6, 0.0, 0.0));

    float u = 1.0 / r0;
    float w = -c / s * u;
    float phi = 0.0;
    float cross_ = atan(-e1.y, e2.y);
    if (cross_ <= 0.0) cross_ += 3.14159265;
    int crossings = 0;

    // Distance at which this path would pass the hole; below 2.598 nothing gets away.
    float reach = 1.0 / sqrt(max(w * w + u * u - u * u * u, 1e-6));
    float pixel = 2.0 * r0 / (uFocal * uSize.y);
    float shadow = c < 0.0 ? smoothstep(2.598 + pixel, 2.598 - pixel, reach) : 0.0;

    vec3 color = vec3(0.0);
    float through = 1.0;
    vec3 leave = rd;
    const float h = 0.13;
    for (int i = 0; i < 64; i++) {
      float k1 = 1.5 * u * u - u;
      float u2 = u + 0.5 * h * w, w2 = w + 0.5 * h * k1, k2 = 1.5 * u2 * u2 - u2;
      float u3 = u + 0.5 * h * w2, w3 = w + 0.5 * h * k2, k3 = 1.5 * u3 * u3 - u3;
      float u4 = u + h * w3, w4 = w + h * k3, k4 = 1.5 * u4 * u4 - u4;
      float nu = u + h / 6.0 * (w + 2.0 * w2 + 2.0 * w3 + w4);
      float nw = w + h / 6.0 * (k1 + 2.0 * k2 + 2.0 * k3 + k4);

      if (crossings < 2 && phi + h >= cross_) {
        float f = (cross_ - phi) / h, g = 1.0 - f;
        float at = g * g * (1.0 + 2.0 * f) * u + f * g * g * h * w + f * f * (3.0 - 2.0 * f) * nu - f * f * g * h * nw;
        float slope = mix(w, nw, f);
        if (at > 0.0) {
          vec3 out_ = cos(cross_) * e1 + sin(cross_) * e2;
          vec3 onward = cos(cross_) * e2 - sin(cross_) * e1;
          vec4 d = disk(out_, 1.0 / at, normalize(onward - out_ * slope / at), pixel * (crossings == 0 ? 0.5 : 2.0));
          color += through * d.rgb * d.a;
          through *= 1.0 - d.a;
        }
        cross_ += 3.14159265;
        crossings++;
      }
      if (nu <= 0.0) {
        float end = phi + h * u / max(u - nu, 1e-6);
        leave = cos(end) * e1 + sin(end) * e2;
        break;
      }
      if (nu > 1.0 || through < 0.02) break;
      u = nu; w = nw; phi += h;
    }

    float open = through * (1.0 - shadow);
    // The thin ring of light that circles the hole before escaping.
    float ring = c < 0.0 ? exp(-max(reach - 2.598, 0.0) / (0.035 + pixel)) : 0.0;
    color += open * heat(0.80) * ring * 0.75;
    if (c < 0.0) color += heat(0.42) * 0.10 * exp(-abs(r0 * s - 3.4) * 0.42) * (1.0 - uDive) * uNight;
    color = soften(color * 0.98 * uPower, 0.84);
    if (open > 0.0) {
      vec3 night = sky(leave) + stars(rd) * smoothstep(5.0, 9.0, reach);
      color += open * (1.0 - ring) * mix(day(), night, uNight);
    }
    gl_FragColor = vec4(color, 1.0);
  }
`;

/** Puts the traced image on screen and washes it into the page colour at the end of the trip. */
export const finishFragment = `
  precision highp float;
  uniform sampler2D uImage;
  uniform vec2 uFull;
  uniform vec3 uPage;
  uniform float uWash;
  float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
  void main() {
    vec3 c = texture2D(uImage, gl_FragCoord.xy / uFull).rgb;
    c += (grain(gl_FragCoord.xy) - 0.5) / 160.0;
    gl_FragColor = vec4(mix(c, uPage, uWash), 1.0);
  }
`;

export const particleVertex = `
  attribute vec4 aSeed; // size, tint, twinkle speed, twinkle offset
  uniform vec3 uCam;
  uniform mat3 uView;
  uniform vec2 uCenter;
  uniform vec2 uFull;
  uniform float uFocal;
  uniform float uTime;
  uniform float uUnit;    // starting distance, so both bodies get the same field
  uniform float uBody;    // apparent size of the body, to hide what is behind it
  uniform float uWash;
  varying float vAlpha;
  varying float vSoft;
  varying float vTint;
  void main() {
    float a = uTime * 0.008;
    vec3 world = vec3(cos(a) * position.x + sin(a) * position.z, position.y, cos(a) * position.z - sin(a) * position.x) * uUnit;
    vec3 seen = (world - uCam) * uView;
    float depth = seen.z;
    vec2 at = seen.xy * uFocal / max(depth, 0.001);
    vec2 ndc = vec2((at.x + uCenter.x) * uFull.y / uFull.x, at.y + uCenter.y);
    gl_Position = vec4(ndc, 0.0, depth > 0.02 * uUnit ? 1.0 : -1.0);
    float px = aSeed.x * uFocal * uUnit * uFull.y / max(depth, 0.02 * uUnit) * 0.0011;
    float limit = uFull.y * 0.022;
    gl_PointSize = clamp(px, uFull.y * 0.0026, limit) * 1.5;
    vSoft = clamp(px / limit, 0.0, 1.0);
    float behind = step(length(uCam), depth) * (1.0 - smoothstep(uBody, uBody * 1.12, length(at)));
    vAlpha = (0.55 + 0.45 * sin(uTime * aSeed.z + aSeed.w)) * smoothstep(0.02, 0.16, depth / uUnit) * mix(0.95, 0.30, vSoft) * (1.0 - behind) * (1.0 - uWash);
    vTint = aSeed.y;
  }
`;

export const particleFragment = `
  precision highp float;
  uniform float uNight;
  varying float vAlpha;
  varying float vSoft;
  varying float vTint;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float round_ = smoothstep(1.0, mix(0.35, 0.05, vSoft), d);
    vec3 color = vTint < 0.25 ? vec3(0.95, 0.20, 0.27) : mix(vec3(0.553, 0.60, 0.682), mix(vec3(0.30, 0.33, 0.45), vec3(0.929, 0.949, 0.957), uNight), vTint);
    gl_FragColor = vec4(color, round_ * vAlpha);
  }
`;

/** The globe's fine dots, laid over the star and turning with it. */
export const shellVertex = `
  uniform vec3 uCam;
  uniform mat3 uView;
  uniform vec2 uCenter;
  uniform vec2 uFull;
  uniform float uFocal;
  uniform float uTime;
  uniform float uDive;
  varying float vAlpha;
  void main() {
    float a = uTime * 0.025;
    vec3 world = vec3(cos(a) * position.x - sin(a) * position.z, position.y, cos(a) * position.z + sin(a) * position.x) * 1.004;
    vec3 toCam = uCam - world;
    vec3 seen = -toCam * uView;
    float depth = max(seen.z, 0.001);
    vec2 at = seen.xy * uFocal / depth;
    gl_Position = vec4((at.x + uCenter.x) * uFull.y / uFull.x, at.y + uCenter.y, 0.0, seen.z > 0.01 ? 1.0 : -1.0);
    gl_PointSize = clamp(0.0062 * uFocal * uFull.y / depth, 1.5, uFull.y * 0.02);
    float facing = dot(normalize(toCam), normalize(world));
    vAlpha = smoothstep(0.0, 0.18, facing) * 0.62 * (1.0 - uDive);
  }
`;

export const shellFragment = `
  precision highp float;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    gl_FragColor = vec4(0.929, 0.949, 0.957, smoothstep(1.0, 0.35, d) * vAlpha);
  }
`;
