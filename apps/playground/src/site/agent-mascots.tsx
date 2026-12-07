import { useEffect, useRef, useState } from "react";
import { Chip, cx, useTheme } from "@windesign-ds/react";
import type { ChipColor } from "@windesign-ds/react";
import type { MascotScene } from "./mascot-scene";

/**
 * The three agents of the hero, standing on the bottom of the headline card.
 * The pictures show first as plain images; the WebGL scene (Three.js, loaded
 * on its own so it never holds up the page) takes over once it is ready and
 * turns them in 3D towards the pointer, with a bounce on hover. Reduced
 * motion, or a browser without WebGL, keeps the still pictures.
 */

type Agent = { name: string; role: string; job: string; src: string; color: ChipColor };

export const AGENTS: Agent[] = [
  { name: "Flick", role: "Motion designer", job: "Eases every change", src: "/agents/motion.webp", color: "lime" },
  { name: "Pixel", role: "Product designer", job: "Builds with real components", src: "/agents/product.webp", color: "orange" },
  { name: "Scout", role: "QA checker", job: "Checks light, dark and phone", src: "/agents/qa.webp", color: "blue" },
];

const FADE = "transition-opacity duration-(--ds-motion-duration-slow) ease-out motion-reduce:transition-none";

function canUseWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!c.getContext("webgl2");
  } catch {
    return false;
  }
}

export function AgentMascots({ className }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<MascotScene | null>(null);
  const [live, setLive] = useState(false);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const el = canvas.current;
    const box = stage.current;
    if (!el || !box) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !canUseWebGL()) return;
    let cancelled = false;
    let made: MascotScene | null = null;
    const onMove = (e: PointerEvent) => made?.pointer(e.clientX, e.clientY);
    const onLeave = () => made?.pointer(null);
    // Follow the pointer only while the hero is on screen.
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) window.addEventListener("pointermove", onMove, { passive: true });
      else {
        window.removeEventListener("pointermove", onMove);
        onLeave();
      }
    });
    import("./mascot-scene")
      .then(({ createMascotScene }) => createMascotScene(el, AGENTS.map((a) => a.src)))
      .then((s) => {
        if (cancelled) return s.dispose();
        made = s;
        scene.current = s;
        setLive(true);
        io.observe(box);
        document.documentElement.addEventListener("pointerleave", onLeave);
      })
      .catch(() => setLive(false));
    return () => {
      cancelled = true;
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      made?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    scene.current?.setShadow(resolvedTheme === "dark");
  }, [resolvedTheme, live]);

  return (
    <div className={cx("w-full", className)}>
      <div ref={stage} className="relative h-32 sm:h-44">
        <canvas ref={canvas} aria-hidden className={cx("absolute inset-0 size-full", FADE, live ? "opacity-100" : "opacity-0")} />
        {/* The still pictures: shown until the 3D scene is ready, and for reduced motion. */}
        <div aria-hidden className={cx("absolute inset-0 grid grid-cols-3", FADE, live ? "opacity-0" : "opacity-100")}>
          {AGENTS.map((a, i) => (
            <div key={a.name} className="flex items-end justify-center pb-2" onPointerEnter={() => scene.current?.bounce(i)}>
              <img src={a.src} alt="" width={296} height={296} className="aspect-square h-[calc(100%-12px)] w-auto object-contain" />
            </div>
          ))}
        </div>
      </div>
      <ul aria-label="The agents" className="grid grid-cols-3 gap-2 pt-2">
        {AGENTS.map((a, i) => (
          <li key={a.name} className="flex min-w-0 flex-col items-center gap-1 text-center" onPointerEnter={() => scene.current?.bounce(i)}>
            <span className="text-body-md-strong text-fg">{a.name}</span>
            <Chip variant="compact" color={a.color} className="max-sm:hidden">
              {a.role}
            </Chip>
            {/* A phone has no room for three chips: the role wraps as text instead, never cut. */}
            <span className="text-caption text-balance text-fg-secondary sm:hidden">{a.role}</span>
            <span className="text-caption text-pretty text-fg-secondary max-sm:hidden">{a.job}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
