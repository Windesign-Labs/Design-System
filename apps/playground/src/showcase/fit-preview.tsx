import { createContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** True inside a card, so a demo can drop the room it only needs on its own page. */
export const InPreview = createContext(false);

/**
 * Shrinks a preview to fit its card, so a tall component shows whole rather than
 * cropped to its middle. It never enlarges, and it measures the component at
 * its real width, so the component lays out as it would on its own page.
 */
export function FitPreview({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const outer = box.current;
    const inner = content.current;
    if (!outer || !inner) return;
    // offsetHeight ignores the scale, so measuring can't feed back into itself.
    const measure = () => setScale(Math.min(1, outer.clientHeight / Math.max(1, inner.offsetHeight)));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(outer);
    observer.observe(inner);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className="flex size-full items-center justify-center overflow-hidden">
      <div ref={content} className="flex w-full shrink-0 justify-center" style={{ scale }}>
        <InPreview.Provider value>{children}</InPreview.Provider>
      </div>
    </div>
  );
}

/**
 * PreviewWindow: shows a component whole, never cropped. The component lays
 * out at the window's width (or at `width`, for a full page) and the window
 * takes its height. Only when that passes `maxHeight` (or the page is wider
 * than the window) is it scaled down, so it still fits in one piece.
 *
 * Demos grow while they play (a reply streams in, a list fills), so the
 * window keeps the tallest height it has seen at this width instead of
 * jumping back, and the grid around it stays still.
 */
export function PreviewWindow({ children, maxHeight = 480, width, className }: { children: ReactNode; maxHeight?: number; width?: number; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{ scale: number; height: number; width: number } | null>(null);
  const tallest = useRef({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const outer = box.current;
    const inner = content.current;
    if (!outer || !inner) return;
    const measure = () => {
      const room = outer.clientWidth;
      if (!room) return;
      const w = width ?? room;
      // offsetHeight ignores the scale, so measuring can't feed back into itself.
      const natural = inner.offsetHeight;
      if (tallest.current.width !== room) tallest.current = { width: room, height: 0 };
      tallest.current.height = Math.max(tallest.current.height, natural);
      const scale = Math.min(1, room / w, maxHeight / Math.max(1, tallest.current.height));
      const height = Math.ceil(tallest.current.height * scale);
      setFit((f) => (f && f.scale === scale && f.height === height && f.width === w ? f : { scale, height, width: w }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(outer);
    observer.observe(inner);
    return () => observer.disconnect();
  }, [maxHeight, width]);

  return (
    <div ref={box} className={`relative w-full overflow-hidden ${className ?? ""}`} style={{ height: fit?.height ?? "auto", visibility: fit ? undefined : "hidden" }}>
      <div
        ref={content}
        className="absolute top-0 left-1/2 flex flex-col items-center"
        style={{ width: fit?.width ?? "100%", transform: `translateX(-50%) scale(${fit?.scale ?? 1})`, transformOrigin: "top center" }}
      >
        <InPreview.Provider value>{children}</InPreview.Provider>
      </div>
    </div>
  );
}
