import { Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Texture, WebGLRenderer } from "three";

/**
 * The hero mascots in WebGL. Each mascot is its own picture on a finely cut
 * plane that is puffed up from the picture's outline, so it turns in real 3D
 * while the colours stay exactly the artwork's (no tone mapping, no colour
 * space conversion, only a soft light on top).
 *
 * The scene rests by default (principle M2): it draws only while something is
 * still moving (the entrance, a hover bounce, or the turn towards the
 * pointer), then stops until the next change.
 */

const HEIGHT_RES = 96;

const puffVertex = /* glsl */ `
  uniform sampler2D uHeight;
  uniform float uDepth;
  varying vec2 vUv;
  varying vec3 vNormal;
  float puff(vec2 uv) { return sqrt(texture2D(uHeight, uv).r); }
  void main() {
    vUv = uv;
    float e = 1.5 / ${HEIGHT_RES}.0;
    float h = puff(uv);
    float hx = puff(uv + vec2(e, 0.0)) - puff(uv - vec2(e, 0.0));
    float hy = puff(uv + vec2(0.0, e)) - puff(uv - vec2(0.0, e));
    vec3 n = normalize(vec3(-hx * 3.2, -hy * 3.2, 1.0));
    vNormal = normalize(normalMatrix * n);
    vec3 p = position;
    p.z += h * uDepth;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const puffFragment = /* glsl */ `
  uniform sampler2D uMap;
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vec4 c = texture2D(uMap, vUv);
    if (c.a < 0.02) discard;
    vec3 n = normalize(vNormal);
    vec3 l = normalize(vec3(-0.45, 0.6, 1.0));
    float diffuse = max(dot(n, l), 0.0);
    float spec = pow(max(dot(reflect(-l, n), vec3(0.0, 0.0, 1.0)), 0.0), 28.0) * 0.08;
    vec3 col = c.rgb * (0.9 + 0.12 * diffuse) + spec;
    gl_FragColor = vec4(col * c.a, c.a);
  }
`;

const shadowFragment = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;
  void main() {
    float d = length((vUv - 0.5) * 2.0);
    float a = (1.0 - smoothstep(0.15, 1.0, d)) * uOpacity;
    gl_FragColor = vec4(uColor * a, a);
  }
`;

const shadowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * A soft height map from the picture's alpha: drawn small and scaled back up
 * twice, which blurs it in every browser (canvas filters are not everywhere).
 */
function heightMap(img: HTMLImageElement) {
  const out = document.createElement("canvas");
  out.width = out.height = HEIGHT_RES;
  const ctx = out.getContext("2d")!;
  const small = document.createElement("canvas");
  small.width = small.height = 14;
  const sctx = small.getContext("2d")!;
  sctx.drawImage(img, 0, 0, 14, 14);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, HEIGHT_RES, HEIGHT_RES);
  ctx.globalAlpha = 0.65;
  ctx.drawImage(small, 0, 0, HEIGHT_RES, HEIGHT_RES);
  // Alpha becomes height: white where the mascot is solid.
  const data = ctx.getImageData(0, 0, HEIGHT_RES, HEIGHT_RES);
  for (let i = 0; i < data.data.length; i += 4) {
    const a = data.data[i + 3]!;
    data.data[i] = data.data[i + 1] = data.data[i + 2] = a;
    data.data[i + 3] = 255;
  }
  ctx.putImageData(data, 0, 0);
  return out;
}

type Puppet = {
  mesh: Mesh;
  shadow: Mesh;
  shadowMat: ShaderMaterial;
  /** Entrance progress, 0 to 1. */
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
  setShadow(dark: boolean): void;
  dispose(): void;
};

export async function createMascotScene(canvas: HTMLCanvasElement, sources: string[]): Promise<MascotScene> {
  const images = await Promise.all(sources.map(loadImage));
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(18, 1, 10, 6000);

  const geometry = new PlaneGeometry(1, 1, 72, 72);
  const shadowGeometry = new PlaneGeometry(1, 1);
  const puppets: Puppet[] = images.map((img, i) => {
    const map = new Texture(img);
    map.needsUpdate = true;
    map.anisotropy = 4;
    const height = new Texture(heightMap(img));
    height.needsUpdate = true;
    const mat = new ShaderMaterial({
      uniforms: { uMap: { value: map }, uHeight: { value: height }, uDepth: { value: 0.32 } },
      vertexShader: puffVertex,
      fragmentShader: puffFragment,
      transparent: true,
      premultipliedAlpha: true,
    });
    const mesh = new Mesh(geometry, mat);
    const shadowMat = new ShaderMaterial({
      uniforms: { uOpacity: { value: 0.22 }, uColor: { value: [0.11, 0.13, 0.24] } },
      vertexShader: shadowVertex,
      fragmentShader: shadowFragment,
      transparent: true,
      premultipliedAlpha: true,
      depthWrite: false,
    });
    const shadow = new Mesh(shadowGeometry, shadowMat);
    scene.add(shadow, mesh);
    return { mesh, shadow, shadowMat, enter: 0, delay: i * 0.12, rotX: 0, rotY: 0, bounceY: 0, bounceV: 0 };
  });

  let width = 1;
  let height = 1;
  let size = 1;
  let target: { x: number; y: number } | null = null;
  let frame = 0;
  let last = 0;
  let started = 0;

  const layout = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // At this distance one world unit is one CSS pixel on the z = 0 plane.
    camera.position.set(0, 0, height / 2 / Math.tan((camera.fov * Math.PI) / 360));
    camera.updateProjectionMatrix();
    size = Math.min(height * 0.8, (width / puppets.length) * 0.82);
    puppets.forEach((p, i) => {
      const x = ((i + 0.5) / puppets.length - 0.5) * width;
      p.mesh.scale.set(size, size, size);
      p.mesh.position.x = x;
      p.shadow.position.set(x, -height / 2 + size * 0.1, -size * 0.2);
      p.shadow.scale.set(size * 0.78, size * 0.16, 1);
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
      const t = Math.min(1, Math.max(0, (elapsed - p.delay) / 0.75));
      p.enter = t;
      if (t < 1) moving = true;
      const grow = easeOutBack(t);

      // Turn towards the pointer, eased (never linear, M3).
      let tx = 0;
      let ty = 0;
      if (target) {
        const cx = rect.left + width / 2 + p.mesh.position.x;
        const cy = rect.top + height / 2;
        ty = Math.max(-1, Math.min(1, (target.x - cx) / 520)) * 0.5;
        tx = Math.max(-1, Math.min(1, (target.y - cy) / 420)) * 0.32;
      }
      const k = 1 - Math.exp(-dt * 7);
      p.rotX += (tx - p.rotX) * k;
      p.rotY += (ty - p.rotY) * k;
      if (Math.abs(tx - p.rotX) > 0.0008 || Math.abs(ty - p.rotY) > 0.0008) moving = true;

      // Bounce spring.
      const stiffness = 180;
      const damping = 11;
      p.bounceV += (-stiffness * p.bounceY - damping * p.bounceV) * dt;
      p.bounceY += p.bounceV * dt;
      if (Math.abs(p.bounceY) > 0.0005 || Math.abs(p.bounceV) > 0.005) moving = true;

      const lift = p.bounceY;
      const squash = 1 - lift * 0.35;
      p.mesh.rotation.set(p.rotX, p.rotY, 0);
      p.mesh.scale.set(size * grow * (2 - squash) ** 0.5, size * grow * squash ** -0.5 * (1 + Math.max(0, lift) * 0.05), size * grow);
      p.mesh.position.y = -height / 2 + size / 2 + size * 0.06 + (1 - t) * -size * 0.25 + Math.max(0, lift) * size * 0.35;
      const sh = Math.max(0.35, 1 - Math.max(0, lift) * 1.2) * Math.min(1, t * 1.4);
      p.shadow.scale.set(size * 0.78 * sh, size * 0.16 * sh, 1);
      p.shadowMat.uniforms.uOpacity!.value = 0.22 * sh;
    });

    renderer.render(scene, camera);
    if (moving) frame = requestAnimationFrame(step);
    else last = 0;
  };

  function kick() {
    if (!frame) frame = requestAnimationFrame(step);
  }

  const observer = new ResizeObserver(layout);
  observer.observe(canvas);
  layout();

  return {
    pointer(x, y) {
      target = x === null ? null : { x, y: y ?? 0 };
      kick();
    },
    bounce(index) {
      const p = puppets[index];
      if (!p || p.enter < 1) return;
      p.bounceV = 3.2;
      kick();
    },
    setShadow(dark) {
      puppets.forEach((p) => {
        p.shadowMat.uniforms.uColor!.value = dark ? [0, 0, 0] : [0.11, 0.13, 0.24];
      });
      kick();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      puppets.forEach((p) => {
        const m = p.mesh.material as ShaderMaterial;
        (m.uniforms.uMap!.value as Texture).dispose();
        (m.uniforms.uHeight!.value as Texture).dispose();
        m.dispose();
        p.shadowMat.dispose();
      });
      geometry.dispose();
      shadowGeometry.dispose();
      renderer.dispose();
    },
  };
}
