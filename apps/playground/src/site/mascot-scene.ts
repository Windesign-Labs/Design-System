import {
  BufferAttribute,
  BufferGeometry,
  CapsuleGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Euler,
  ExtrudeGeometry,
  IcosahedronGeometry,
  LinearSRGBColorSpace,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Raycaster,
  Scene,
  ShaderMaterial,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * The five hero agents as real 3D models, built in code (no model files to
 * download): a soft body with a face and one prop each. Every agent is merged
 * into a single mesh with its colours baked into the vertices, so the whole
 * scene is ten draw calls and one small shader.
 *
 * The agents are alive while the hero is on screen (`setAwake`): they float a
 * little, blink, lift their glasses, change their smile and their props
 * twinkle, each on its own clock. The face parts stay in the one merged mesh:
 * every vertex carries the part it belongs to and that part's pivot, and the
 * vertex shader moves the part. Off screen the scene rests (principle M2): it
 * draws only while something is still moving (the entrance, a hover bounce,
 * the turn towards the pointer), then stops. With `still`, it draws one frame
 * and never animates (reduced motion).
 *
 * The colours here are the artwork's own, like a logo's: they are the same in
 * light and dark and don't come from the UI tokens.
 */

const INK = 0x22222e;
const WHITE = 0xfafaff;

/* ── Material: soft clay, colours from the vertices ──────────────────────── */

/** The parts of a face that move on their own. 0 is the body: it never does. */
const PART = { body: 0, eye: 1, glasses: 2, mouth: 3, spark: 4, dashes: 5, wobble: 6 } as const;

const clayVertex = /* glsl */ `
  attribute vec3 tint;
  attribute float part;
  attribute vec3 pivot;
  uniform float uBlink;
  uniform float uGlasses;
  uniform float uMouth;
  uniform float uPulse;
  uniform float uSpin;
  uniform float uWobble;
  varying vec3 vColor;
  varying vec3 vNormal;
  vec2 turn(vec2 v, float a) {
    float c = cos(a);
    float s = sin(a);
    return vec2(c * v.x - s * v.y, s * v.x + c * v.y);
  }
  void main() {
    vec3 p = position;
    vec3 n = normal;
    if (part > 0.5) {
      vec3 d = p - pivot;
      if (part < 1.5) {
        // An eye closes onto its own middle.
        d.y *= 1.0 - 0.86 * uBlink;
      } else if (part < 2.5) {
        // Glasses ride up the face and settle back.
        d.y += uGlasses;
      } else if (part < 3.5) {
        // The smile widens and deepens.
        d.x *= 1.0 + 0.22 * uMouth;
        d.y *= 1.0 + 0.75 * uMouth;
      } else if (part < 4.5) {
        // A spark turns and swells.
        d.xy = turn(d.xy, uSpin) * (1.0 + 0.3 * uPulse);
        n.xy = turn(n.xy, uSpin);
      } else if (part < 5.5) {
        // Dashes shoot out from where they start.
        d *= 1.0 + 0.45 * uPulse;
      } else {
        // A prop rocks around its base.
        d.xy = turn(d.xy, uWobble);
        n.xy = turn(n.xy, uWobble);
      }
      p = pivot + d;
    }
    vColor = tint;
    vNormal = normalize(normalMatrix * n);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const clayFragment = /* glsl */ `
  varying vec3 vColor;
  varying vec3 vNormal;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 l = normalize(vec3(-0.4, 0.7, 0.8));
    float wrap = dot(n, l) * 0.5 + 0.5;
    vec3 col = vColor * mix(0.8, 1.08, wrap);
    float rim = pow(1.0 - max(n.z, 0.0), 3.0);
    col += rim * 0.1;
    vec3 h = normalize(l + vec3(0.0, 0.0, 1.0));
    col += pow(max(dot(n, h), 0.0), 48.0) * 0.16;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const shadowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const shadowFragment = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    float d = length((vUv - 0.5) * 2.0);
    float a = (1.0 - smoothstep(0.1, 1.0, d)) * uOpacity;
    gl_FragColor = vec4(uColor * a, a);
  }
`;

/* ── Building blocks ─────────────────────────────────────────────────────── */

type Paint = number | { top: number; bottom: number; from: number; to: number };

type Mark = { part: number; pivot?: [number, number, number] };

/** Says which moving part a geometry belongs to, and the point that part moves around (its own middle by default). */
function tag(g: BufferGeometry, mark: Mark = { part: PART.body }) {
  const count = g.getAttribute("position").count;
  let pivot = mark.pivot;
  if (!pivot) {
    g.computeBoundingBox();
    const c = g.boundingBox!.getCenter(new Vector3());
    pivot = [c.x, c.y, c.z];
  }
  const parts = new Float32Array(count).fill(mark.part);
  const pivots = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) pivots.set(pivot, i * 3);
  g.setAttribute("part", new BufferAttribute(parts, 1));
  g.setAttribute("pivot", new BufferAttribute(pivots, 3));
  return g;
}

/** Bakes a flat colour, or a top-to-bottom gradient, into the geometry, and tags its moving part. */
function paint(geometry: BufferGeometry, how: Paint, mark?: Mark) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  g.deleteAttribute("uv");
  const pos = g.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  const a = new Color();
  const b = new Color();
  const c = new Color();
  for (let i = 0; i < pos.count; i++) {
    if (typeof how === "number") c.setHex(how, LinearSRGBColorSpace);
    else {
      const t = Math.min(1, Math.max(0, (pos.getY(i) - how.from) / (how.to - how.from)));
      c.copy(a.setHex(how.bottom, LinearSRGBColorSpace)).lerp(b.setHex(how.top, LinearSRGBColorSpace), t * t * (3 - 2 * t));
    }
    // Kept as raw sRGB values (no conversion): the shader writes them straight to the screen.
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  g.setAttribute("tint", new BufferAttribute(colors, 3));
  return tag(g, mark);
}

/** A smooth ball, reshaped by moving each point of the unit sphere. */
function blob(shape: (d: Vector3) => void, detail = 10) {
  const ico = new IcosahedronGeometry(1, detail);
  ico.deleteAttribute("uv");
  ico.deleteAttribute("normal");
  const g = mergeVertices(ico, 1e-4);
  const pos = g.getAttribute("position");
  const v = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    shape(v);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

const place = (g: BufferGeometry, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => {
  const m = new Matrix4().makeRotationFromEuler(new Euler(rx, ry, rz));
  g.applyMatrix4(new Matrix4().makeScale(sx, sy, sz));
  g.applyMatrix4(m);
  g.applyMatrix4(new Matrix4().makeTranslation(x, y, z));
  return g;
};

/** An arc of tube: a smile when `down`, a happy closed eye when not. */
const arc = (radius: number, tube: number, down: boolean, sweep = Math.PI * 0.8) => {
  const g = new TorusGeometry(radius, tube, 8, 20, sweep);
  g.rotateZ((Math.PI - sweep) / 2 + (down ? Math.PI : 0));
  // Sit it on its middle so it turns around the right point.
  g.translate(0, down ? radius * 0.6 : -radius * 0.6, 0);
  return g;
};

const flatShape = (points: [number, number][], depth: number, bevel = 0.012) => {
  const s = new Shape();
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  const g = new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 4 });
  g.translate(0, 0, -depth / 2);
  return g;
};

/** Sunglasses lens: a rounded shape, flat on top. */
const lens = (w: number, h: number) => {
  const s = new Shape();
  s.moveTo(-w, h * 0.55);
  s.lineTo(w, h * 0.55);
  s.quadraticCurveTo(w * 1.08, -h * 0.2, w * 0.55, -h * 0.75);
  s.quadraticCurveTo(0, -h * 1.2, -w * 0.55, -h * 0.75);
  s.quadraticCurveTo(-w * 1.08, -h * 0.2, -w, h * 0.55);
  const g = new ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 8 });
  g.translate(0, 0, -0.01);
  return g;
};

/**
 * Collects the parts of one agent. `stick` drops a part onto the body's
 * surface at (x, y) seen from the front, tilted to follow the surface.
 */
function builder() {
  const parts: BufferGeometry[] = [];
  const bodies: Mesh[] = [];
  const ray = new Raycaster();
  const front = new Vector3(0, 0, 1);
  let mark: Mark | undefined;
  return {
    /** The parts added from here on belong to this moving part (until the next call; none = the body). */
    as(part: number = PART.body, pivot?: [number, number, number]) {
      mark = part === PART.body ? undefined : { part, pivot };
    },
    body(g: BufferGeometry, how: Paint) {
      const mesh = new Mesh(g);
      mesh.material = new ShaderMaterial({ side: DoubleSide });
      bodies.push(mesh);
      parts.push(paint(g, how));
    },
    add(g: BufferGeometry, how: Paint) {
      parts.push(paint(g, how, mark));
    },
    /** A part that is already painted. */
    raw(g: BufferGeometry) {
      parts.push(g);
    },
    stick(g: BufferGeometry, how: Paint, x: number, y: number, lift = 0.012, follow = 0.7) {
      ray.set(new Vector3(x, y, 5), new Vector3(0, 0, -1));
      const hit = ray.intersectObjects(bodies, false)[0];
      const z = hit ? hit.point.z : 0;
      const n = hit?.face ? hit.face.normal.clone() : front.clone();
      const q = new Quaternion().slerpQuaternions(new Quaternion(), new Quaternion().setFromUnitVectors(front, n.normalize()), follow);
      g.applyQuaternion(q);
      g.translate(x, y, z + lift);
      parts.push(paint(g, how, mark));
    },
    build() {
      const merged = mergeGeometries(parts, false)!;
      parts.forEach((p) => p.dispose());
      bodies.forEach((b) => (b.material as ShaderMaterial).dispose());
      return merged;
    },
  };
}

const sunglasses = (b: ReturnType<typeof builder>, y: number, w = 0.135, gap = 0.155) => {
  b.as(PART.glasses);
  for (const side of [-1, 1]) {
    b.stick(lens(w, 0.09), INK, side * gap, y, 0.02, 0.5);
    // The glint: two thin slanted bars.
    b.stick(place(new CapsuleGeometry(0.008, 0.07, 2, 6), 0, 0, 0.022, 0, 0, -0.6), 0x8a8a98, side * gap + 0.03, y - 0.015, 0.03, 0.5);
    b.stick(place(new CapsuleGeometry(0.008, 0.05, 2, 6), 0, 0, 0.022, 0, 0, -0.6), 0x8a8a98, side * gap + 0.065, y - 0.02, 0.03, 0.5);
  }
  b.stick(place(new CapsuleGeometry(0.014, gap * 1.2, 2, 6), 0, 0, 0, 0, 0, Math.PI / 2), INK, 0, y + 0.03, 0.022, 0.2);
  b.as();
};

/** A smile: it widens now and then. */
const smile = (b: ReturnType<typeof builder>, radius: number, x: number, y: number) => {
  b.as(PART.mouth);
  b.stick(arc(radius, 0.014, true), INK, x, y);
  b.as();
};

const dashes = (b: ReturnType<typeof builder>, x: number, y: number, color: number) => {
  b.as(PART.dashes, [x, y, 0.05]);
  [-0.5, 0, 0.5].forEach((turn, i) => {
    const r = 0.12;
    const a = Math.PI / 2 - 0.5 - turn * 0.9;
    b.add(place(new CapsuleGeometry(0.013, i === 1 ? 0.06 : 0.04, 2, 6), x + Math.cos(a) * r, y + Math.sin(a) * r, 0.05, 0, 0, a - Math.PI / 2), color);
  });
  b.as();
};

/* ── The five agents ─────────────────────────────────────────────────────── */

function manager() {
  const b = builder();
  const tone = { top: 0x98f0f0, bottom: 0x3cc0d4, from: -0.3, to: 0.38 };
  const puff = (x: number, y: number, r: number) => b.body(place(new SphereGeometry(r, 28, 20), x, y, 0, 0, 0, 0, 1, 0.9, 0.82), tone);
  puff(0, 0.06, 0.33);
  puff(-0.27, -0.1, 0.23);
  puff(0.28, -0.09, 0.25);
  puff(-0.02, -0.13, 0.26);
  puff(0.15, 0.13, 0.24);
  sunglasses(b, 0.07);
  smile(b, 0.065, 0, -0.14);
  // The crown: this one runs the team. It rocks on its base.
  b.as(PART.wobble, [0.19, 0.38, 0.02]);
  b.add(
    place(
      flatShape(
        [
          [-0.1, -0.05],
          [-0.11, 0.07],
          [-0.045, 0.01],
          [0, 0.09],
          [0.045, 0.01],
          [0.11, 0.07],
          [0.1, -0.05],
        ],
        0.03,
      ),
      0.2,
      0.43,
      0.02,
      -0.15,
      0,
      -0.3,
    ),
    0xffd43b,
  );
  b.as();
  return b.build();
}

function motion() {
  const b = builder();
  b.body(
    place(
      blob((d) => {
        const k = 1 + 0.2 * Math.cos(5 * (Math.atan2(d.y, d.x) - Math.PI / 2));
        d.set(d.x * k * 0.44, d.y * k * 0.44, d.z * 0.28);
      }, 14),
      0,
      0,
      0,
      0,
      0,
      0.18,
    ),
    { top: 0xe2f96c, bottom: 0x5fdc48, from: -0.45, to: 0.45 },
  );
  b.as(PART.eye);
  for (const side of [-1, 1]) b.stick(arc(0.055, 0.015, false), INK, side * 0.115 + 0.04, 0.0);
  b.as();
  smile(b, 0.05, 0.04, -0.13);
  // The play button: this one makes things move.
  b.stick(place(new SphereGeometry(0.115, 20, 14), 0, 0, 0, 0, 0, 0, 1, 1, 0.4), INK, -0.2, 0.2, 0.03, 0.9);
  b.stick(
    flatShape(
      [
        [-0.03, 0.045],
        [0.05, 0],
        [-0.03, -0.045],
      ],
      0.012,
      0.008,
    ),
    WHITE,
    -0.2,
    0.2,
    0.085,
    0.9,
  );
  // An orbit around it, and a spark.
  b.add(place(new TorusGeometry(0.56, 0.016, 8, 64), 0, -0.1, 0, 1.25, 0.25, 0), 0xb9f39a);
  b.as(PART.spark, [0.36, 0.4, 0.05]);
  b.add(
    place(
      flatShape(
        [
          [0, 0.085],
          [0.022, 0.022],
          [0.085, 0],
          [0.022, -0.022],
          [0, -0.085],
          [-0.022, -0.022],
          [-0.085, 0],
          [-0.022, 0.022],
        ],
        0.02,
        0.008,
      ),
      0.36,
      0.4,
      0.05,
    ),
    0xffd43b,
  );
  b.as();
  return b.build();
}

function reviewer() {
  const b = builder();
  b.body(
    blob((d) => d.set(d.x * 0.47 * (1 - d.y * 0.1), d.y * (d.y < 0 ? 0.33 : 0.41) + 0.02, d.z * 0.36)),
    { top: 0xcfaaf7, bottom: 0x856cf0, from: -0.32, to: 0.42 },
  );
  sunglasses(b, 0.07);
  smile(b, 0.06, 0.01, -0.13);
  // Headphones: this one listens to how it reads.
  b.add(place(new TorusGeometry(0.455, 0.024, 8, 40, Math.PI), 0, 0.03, 0), 0xb89af5);
  for (const side of [-1, 1]) {
    b.add(place(new SphereGeometry(0.13, 20, 14), side * 0.46, 0.0, 0, 0, 0, 0, 0.5, 1, 1), WHITE);
    b.add(place(new SphereGeometry(0.085, 16, 12), side * 0.5, 0.0, 0, 0, 0, 0, 0.5, 1, 1), 0x9b82f3);
  }
  dashes(b, 0.3, 0.36, 0xb89af5);
  return b.build();
}

function checker() {
  const b = builder();
  b.body(
    blob((d) => {
      const k = 1 + 0.17 * Math.cos(3 * (Math.atan2(d.y, d.x) - Math.PI / 2));
      d.set(d.x * k * 0.47, d.y * k * 0.44 - 0.03, d.z * 0.32);
    }, 14),
    { top: 0xa4ccff, bottom: 0x5590f4, from: -0.4, to: 0.45 },
  );
  // The magnifier over one eye: this one inspects everything.
  const mx = -0.1;
  const my = 0.02;
  b.as(PART.glasses);
  b.stick(new TorusGeometry(0.135, 0.03, 10, 32), INK, mx, my, 0.05, 0.4);
  b.stick(new CircleGeometry(0.125, 28), 0xdcebff, mx, my, 0.04, 0.4);
  b.stick(place(new CapsuleGeometry(0.028, 0.12, 3, 8), -0.135, -0.135, 0, 0, 0, -Math.PI / 4), INK, mx - 0.03, my - 0.03, 0.06, 0.4);
  // The eye behind the glass and its glint blink as one, around the eye's middle.
  b.as(PART.eye, [mx + 0.02, my, 0.3]);
  b.stick(place(new SphereGeometry(0.045, 14, 10), 0, 0, 0, 0, 0, 0, 0.8, 1.15, 0.4), INK, mx + 0.02, my, 0.05, 0.4);
  b.stick(new SphereGeometry(0.013, 8, 6), WHITE, mx + 0.03, my + 0.024, 0.07, 0.4);
  b.as(PART.eye);
  b.stick(arc(0.05, 0.015, false), INK, 0.2, 0.03);
  b.as();
  smile(b, 0.05, 0.08, -0.15);
  dashes(b, 0.22, 0.3, 0x7fb0ff);
  return b.build();
}

function designer() {
  const b = builder();
  b.body(
    blob((d) => {
      const n = 4.2;
      const k = Math.pow(Math.abs(d.x) ** n + Math.abs(d.y) ** n + Math.abs(d.z) ** n, -1 / n);
      d.set(d.x * k * 0.42, d.y * k * 0.41, d.z * k * 0.27);
    }, 14),
    { top: 0xffc48e, bottom: 0xf68a4e, from: -0.42, to: 0.42 },
  );
  // Glasses with happy eyes behind them.
  for (const side of [-1, 1]) {
    b.as(PART.glasses);
    b.stick(new TorusGeometry(0.12, 0.026, 10, 28), INK, side * 0.15 - 0.03, 0.07, 0.03, 0.3);
    b.stick(new CircleGeometry(0.108, 24), 0xffd9b8, side * 0.15 - 0.03, 0.07, 0.014, 0.3);
    b.as(PART.eye);
    b.stick(arc(0.05, 0.014, false), INK, side * 0.15 - 0.03, 0.065, 0.022, 0.3);
  }
  b.as(PART.glasses);
  b.stick(place(new CapsuleGeometry(0.014, 0.04, 2, 6), 0, 0, 0, 0, 0, Math.PI / 2), INK, -0.03, 0.09, 0.03, 0.2);
  b.as();
  smile(b, 0.06, -0.03, -0.16);
  // The pencil: this one draws the screens.
  const pencil = [
    paint(new CylinderGeometry(0.042, 0.042, 0.3, 14), WHITE),
    paint(place(new ConeGeometry(0.042, 0.075, 14), 0, -0.187, 0, Math.PI), 0xf3d7b4),
    paint(place(new ConeGeometry(0.02, 0.036, 10), 0, -0.208, 0, Math.PI), INK),
    paint(place(new SphereGeometry(0.042, 12, 8), 0, 0.15, 0), INK),
  ];
  const whole = mergeGeometries(pencil, false)!;
  pencil.forEach((p) => p.dispose());
  place(whole, 0.33, -0.14, 0.27, 0.15, 0, -0.42);
  // The pencil rocks around its tip, as if sketching.
  b.raw(tag(whole, { part: PART.wobble, pivot: [0.25, -0.33, 0.27] }));
  dashes(b, 0.26, 0.37, 0xf5a25d);
  return b.build();
}

const MAKERS = { manager, motion, reviewer, checker, designer };
export type AgentModel = keyof typeof MAKERS;

/* ── The scene ───────────────────────────────────────────────────────────── */

/** One small act an agent does on its own, now and then. */
type Gesture = {
  /** Which uniform it drives. */
  kind: "blink" | "glasses" | "mouth" | "prop";
  /** Seconds it takes. */
  length: number;
  /** Seconds between two of them: a random wait between these. */
  every: [number, number];
  /** When the next one starts, in scene seconds. */
  at: number;
};

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const ramp = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** What each agent does. Those in sunglasses have no eyes to blink: they lift the glasses more often instead. */
const GESTURES: Record<AgentModel, Omit<Gesture, "at">[]> = {
  manager: [
    { kind: "glasses", length: 1.3, every: [4, 7] },
    { kind: "mouth", length: 1.5, every: [5, 9] },
    { kind: "prop", length: 1.1, every: [4, 8] },
  ],
  motion: [
    { kind: "blink", length: 0.24, every: [2.2, 4.6] },
    { kind: "mouth", length: 1.5, every: [5, 9] },
    { kind: "prop", length: 1.2, every: [2.5, 5] },
  ],
  reviewer: [
    { kind: "glasses", length: 1.3, every: [4.5, 8] },
    { kind: "mouth", length: 1.5, every: [4, 8] },
    { kind: "prop", length: 0.9, every: [3, 6] },
  ],
  checker: [
    { kind: "blink", length: 0.24, every: [2.4, 5] },
    { kind: "glasses", length: 1.3, every: [6, 10] },
    { kind: "mouth", length: 1.5, every: [5, 9] },
    { kind: "prop", length: 0.9, every: [3, 6] },
  ],
  designer: [
    { kind: "blink", length: 0.24, every: [2, 4.4] },
    { kind: "glasses", length: 1.3, every: [5, 9] },
    { kind: "mouth", length: 1.5, every: [5, 9] },
    { kind: "prop", length: 1.1, every: [3, 6] },
  ],
};

type Puppet = {
  mesh: Mesh;
  /** This agent's own copy of the clay material: its face moves on its own clock. */
  clay: ShaderMaterial;
  gestures: Gesture[];
  /** Where it is in its slow float. */
  phase: number;
  shadow: Mesh;
  shadowMat: ShaderMaterial;
  enter: number;
  delay: number;
  rotX: number;
  rotY: number;
  /** Hover bounce: a damped spring on height and squash. */
  bounceY: number;
  bounceV: number;
};

const easeOutBack = (t: number) => {
  const c = 1.4;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};

export type MascotScene = {
  /** Pointer position in viewport pixels, or null when it leaves. */
  pointer(x: number | null, y?: number): void;
  bounce(index: number): void;
  /** On screen or not: awake, the agents float, blink and fidget; asleep, the scene rests. */
  setAwake(on: boolean): void;
  setShadow(dark: boolean): void;
  dispose(): void;
};

export function createMascotScene(canvas: HTMLCanvasElement, models: AgentModel[], options: { still?: boolean; /** The canvas is this much wider (each side) and taller (on top) than the row, so a turn or a bounce is never cut. */ bleedX?: number; bleedTop?: number } = {}): MascotScene {
  const still = options.still ?? false;
  const bleedX = options.bleedX ?? 0;
  const bleedTop = options.bleedTop ?? 0;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power", preserveDrawingBuffer: still });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(10, 1, 10, 20000);

  const shadowGeometry = new PlaneGeometry(1, 1);
  const puppets: Puppet[] = models.map((model, i) => {
    const clay = new ShaderMaterial({
      uniforms: { uBlink: { value: 0 }, uGlasses: { value: 0 }, uMouth: { value: 0 }, uPulse: { value: 0 }, uSpin: { value: 0 }, uWobble: { value: 0 } },
      vertexShader: clayVertex,
      fragmentShader: clayFragment,
    });
    const mesh = new Mesh(MAKERS[model](), clay);
    // The first of each starts a little after the entrance, never all at once.
    const gestures = GESTURES[model].map((g) => ({ ...g, at: 1.2 + rand(0, g.every[1]) }));
    const shadowMat = new ShaderMaterial({
      uniforms: { uOpacity: { value: 0.2 }, uColor: { value: [0.11, 0.13, 0.24] } },
      vertexShader: shadowVertex,
      fragmentShader: shadowFragment,
      transparent: true,
      premultipliedAlpha: true,
      depthWrite: false,
    });
    const shadow = new Mesh(shadowGeometry, shadowMat);
    scene.add(shadow, mesh);
    return { mesh, clay, gestures, phase: i * 1.3, shadow, shadowMat, enter: still ? 1 : 0, delay: i * 0.09, rotX: 0, rotY: 0, bounceY: 0, bounceV: 0 };
  });

  let width = 1;
  let height = 1;
  let size = 1;
  let target: { x: number; y: number } | null = null;
  let frame = 0;
  let last = 0;
  let started = 0;
  let shadowBase = 0.2;
  /** On screen: the agents float and make their small gestures. */
  let awake = false;

  const layout = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // At this distance one world unit is one CSS pixel on the z = 0 plane.
    camera.position.set(0, 0, height / 2 / Math.tan((camera.fov * Math.PI) / 360));
    camera.updateProjectionMatrix();
    const row = width - bleedX * 2;
    size = Math.min((height - bleedTop) * 0.8, (row / puppets.length) * 0.8);
    puppets.forEach((p, i) => {
      const x = ((i + 0.5) / puppets.length - 0.5) * row;
      p.mesh.position.x = x;
      p.shadow.position.set(x, -height / 2 + size * 0.09, -size * 0.45);
    });
    kick();
  };

  const step = (now: number) => {
    frame = 0;
    if (!started) started = now;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    const elapsed = (now - started) / 1000;
    let moving = false;
    const rect = canvas.getBoundingClientRect();

    puppets.forEach((p) => {
      // Entrance: rise and grow with a little overshoot, one after another (M4).
      const t = still ? 1 : Math.min(1, Math.max(0, (elapsed - p.delay) / 0.7));
      p.enter = t;
      if (t < 1) moving = true;
      const grow = t <= 0 ? 0.0001 : easeOutBack(t);

      // Turn towards the pointer, eased (never linear, M3).
      let tx = 0;
      let ty = 0;
      if (target && !still) {
        const cx = rect.left + width / 2 + p.mesh.position.x;
        const cy = rect.top + height / 2;
        ty = Math.max(-1, Math.min(1, (target.x - cx) / 520)) * 0.55;
        tx = Math.max(-1, Math.min(1, (target.y - cy) / 420)) * 0.3;
      }
      const k = 1 - Math.exp(-dt * 7);
      p.rotX += (tx - p.rotX) * k;
      p.rotY += (ty - p.rotY) * k;
      if (Math.abs(tx - p.rotX) > 0.0008 || Math.abs(ty - p.rotY) > 0.0008) moving = true;

      // Bounce spring.
      p.bounceV += (-180 * p.bounceY - 11 * p.bounceV) * dt;
      p.bounceY += p.bounceV * dt;
      if (Math.abs(p.bounceY) > 0.0005 || Math.abs(p.bounceV) > 0.005) moving = true;

      // Alive: a slow float, and each gesture on its own clock (blink, glasses, smile, prop).
      let float = 0;
      const u = p.clay.uniforms;
      if (awake && !still && t >= 1) {
        moving = true;
        float = Math.sin(elapsed * 1.5 + p.phase) * 0.014;
        for (const g of p.gestures) {
          const x = (elapsed - g.at) / g.length;
          if (x >= 1) g.at = elapsed + rand(g.every[0], g.every[1]);
          const on = x > 0 && x < 1;
          // Up and back down, eased at both ends; a held one rests at the top for a moment.
          const tap = on ? Math.sin(Math.PI * x) : 0;
          const hold = on ? ramp(0, 0.28, x) * (1 - ramp(0.68, 1, x)) : 0;
          if (g.kind === "blink") u.uBlink!.value = tap;
          else if (g.kind === "glasses") u.uGlasses!.value = hold * 0.05;
          else if (g.kind === "mouth") u.uMouth!.value = hold;
          else {
            u.uPulse!.value = tap;
            // A quarter turn: the four-point spark ends up looking as it began.
            u.uSpin!.value = on ? ramp(0, 1, x) * (Math.PI / 2) : 0;
            u.uWobble!.value = on ? Math.sin(Math.PI * 4 * x) * 0.16 * tap : 0;
          }
        }
      } else if (!awake) {
        // Asleep, every part goes back to rest so the still frame is the plain face.
        for (const key of ["uBlink", "uGlasses", "uMouth", "uPulse", "uSpin", "uWobble"] as const) u[key]!.value = 0;
      }

      const lift = p.bounceY;
      const squash = 1 - lift * 0.3;
      p.mesh.rotation.set(p.rotX, p.rotY, 0);
      p.mesh.scale.set((size * grow) / Math.sqrt(squash), size * grow * squash, size * grow);
      p.mesh.position.y = -height / 2 + size * (0.56 + float) - (1 - t) * size * 0.25 + Math.max(0, lift) * size * 0.35;
      const sh = Math.max(0.35, 1 - Math.max(0, lift) * 1.2) * Math.min(1, t * 1.4);
      p.shadow.scale.set(size * 0.8 * sh, size * 0.15 * sh, 1);
      p.shadowMat.uniforms.uOpacity!.value = shadowBase * sh;
    });

    renderer.render(scene, camera);
    if (moving) frame = requestAnimationFrame(step);
    else last = 0;
  };

  function kick() {
    if (still) step(performance.now());
    else if (!frame) frame = requestAnimationFrame(step);
  }

  const observer = new ResizeObserver(layout);
  observer.observe(canvas);
  layout();

  return {
    pointer(x, y) {
      target = x === null ? null : { x, y: y ?? 0 };
      kick();
    },
    setAwake(on) {
      awake = on;
      kick();
    },
    bounce(index) {
      const p = puppets[index];
      if (!p || p.enter < 1 || still) return;
      p.bounceV = 3.2;
      kick();
    },
    setShadow(dark) {
      shadowBase = dark ? 0.45 : 0.2;
      puppets.forEach((p) => {
        p.shadowMat.uniforms.uColor!.value = dark ? [0, 0, 0] : [0.11, 0.13, 0.24];
      });
      kick();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      puppets.forEach((p) => {
        p.mesh.geometry.dispose();
        p.clay.dispose();
        p.shadowMat.dispose();
      });
      shadowGeometry.dispose();
      renderer.dispose();
    },
  };
}
