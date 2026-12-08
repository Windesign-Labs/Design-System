import { useEffect, useRef, useState } from "react";
import { Button as AriaButton } from "react-aria-components";
import { Tooltip, TooltipTrigger, cx, focusRing, useTheme } from "@agenticuix/react";
import type { AgentModel, MascotScene } from "./mascot-scene";

/**
 * The five agents of the hero, standing in a row where the headline card
 * melts into the page. They are real 3D models (Three.js, loaded on its own
 * so it never holds up the page): they enter one after another, turn towards
 * the pointer and bounce on hover. While the hero is on screen they are alive:
 * they float, blink, lift their glasses and smile wider, each on its own
 * clock. Hovering or focusing one names it.
 * Still pictures show until the scene is ready, and stay if there is no WebGL.
 * With reduced motion the scene draws once and does not move.
 */

type Agent = { name: string; role: string; model: AgentModel };

export const AGENTS: Agent[] = [
  { name: "Nimbus", role: "Design manager", model: "manager" },
  { name: "Flick", role: "Motion designer", model: "motion" },
  { name: "Echo", role: "Content reviewer", model: "reviewer" },
  { name: "Scout", role: "QA checker", model: "checker" },
  { name: "Pixel", role: "Product designer", model: "designer" },
];

/** The canvas overhangs the row (see the classes on it), so a turned or bouncing agent is never cut. */
const BLEED_X = 24;
const BLEED_TOP = 40;

const FADE = "transition-opacity duration-(--ds-motion-duration-slow) ease-out motion-reduce:transition-none";

function canUseWebGL() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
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
    if (!el || !box || !canUseWebGL()) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    let made: MascotScene | null = null;
    const onMove = (e: PointerEvent) => made?.pointer(e.clientX, e.clientY);
    const onLeave = () => made?.pointer(null);
    // Follow the pointer only while the hero is on screen.
    const io = new IntersectionObserver(([entry]) => {
      // On screen the agents are awake: they float, blink and fidget. Off screen the scene rests.
      made?.setAwake(!!entry?.isIntersecting);
      if (entry?.isIntersecting) window.addEventListener("pointermove", onMove, { passive: true });
      else {
        window.removeEventListener("pointermove", onMove);
        onLeave();
      }
    });
    import("./mascot-scene")
      .then(({ createMascotScene }) => {
        if (cancelled) return;
        made = createMascotScene(
          el,
          AGENTS.map((a) => a.model),
          { still, bleedX: BLEED_X, bleedTop: BLEED_TOP },
        );
        scene.current = made;
        setLive(true);
        if (!still) {
          io.observe(box);
          document.documentElement.addEventListener("pointerleave", onLeave);
        }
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
    <div ref={stage} className={cx("relative h-24 w-full sm:h-40", className)}>
      <canvas ref={canvas} aria-hidden className={cx("pointer-events-none absolute -inset-x-6 -top-10 bottom-0 h-[calc(100%+2.5rem)] w-[calc(100%+3rem)]", FADE, live ? "opacity-100" : "opacity-0")} />
      {/* The still pictures: shown until the 3D scene is ready. */}
      <div aria-hidden className={cx("pointer-events-none absolute inset-0 grid grid-cols-5", FADE, live ? "opacity-0" : "opacity-100")}>
        {AGENTS.map((a) => (
          <img key={a.name} src={`/agents/${a.model}.webp`} alt="" width={320} height={320} className="size-full object-contain object-bottom" />
        ))}
      </div>
      {/* One hit area per agent: hover or focus names it and makes it bounce. */}
      <ul aria-label="The agent team" className="absolute inset-0 grid grid-cols-5">
        {AGENTS.map((a, i) => (
          <li key={a.name} className="flex">
            <TooltipTrigger>
              <AriaButton
                aria-label={`${a.name}, ${a.role.toLowerCase()}`}
                onHoverStart={() => scene.current?.bounce(i)}
                onFocus={() => scene.current?.bounce(i)}
                onPress={() => scene.current?.bounce(i)}
                className={cx(
                  // A soft wash of the text colour sits behind the hovered agent, eased, in both themes.
                  "flex-1 cursor-default rounded-surface outline-none transition-[background-color] duration-(--ds-motion-duration-base) ease-out data-[hovered]:bg-fg/6 motion-reduce:transition-none",
                  focusRing,
                )}
              />
              <Tooltip placement="top" offset={4}>
                <span className="text-body-sm-strong">{a.name}</span> · {a.role}
              </Tooltip>
            </TooltipTrigger>
          </li>
        ))}
      </ul>
    </div>
  );
}
