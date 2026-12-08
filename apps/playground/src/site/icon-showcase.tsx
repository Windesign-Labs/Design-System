import { useEffect, useRef } from "react";
import {
  BellRingingIcon, BoltIcon, BotIcon, CalendarCheckIcon, CameraIcon, ChatIcon, CreditCardIcon, DownloadIcon, GiftIcon, HeartIcon, LineChartIcon,
  LockIcon, MagicWandIcon, MailIcon, MapPinIcon, MusicIcon, PaletteIcon, RocketIcon, SearchIcon, SettingsIcon, ShieldCheckIcon, SparkleIcon,
  StethoscopeIcon, ToothIcon, TrophyIcon, WalletIcon,
  cx,
} from "@agenticuix/react";
import type { IconComponent } from "@agenticuix/react";

/**
 * A wall of the system's icons that draw themselves: each one traces its own
 * lines, holds, and fades, in a slow wave across the grid, so a few are always
 * moving and the rest are still. Hovering a tile draws its icon again. The
 * tiles take soft tag colours in turn. Under reduced motion every icon is
 * drawn and still.
 */

const ICONS: { icon: IconComponent; name: string }[] = [
  { icon: SparkleIcon, name: "Sparkle" },
  { icon: BotIcon, name: "Bot" },
  { icon: LineChartIcon, name: "Line chart" },
  { icon: WalletIcon, name: "Wallet" },
  { icon: BellRingingIcon, name: "Bell ringing" },
  { icon: RocketIcon, name: "Rocket" },
  { icon: ShieldCheckIcon, name: "Shield check" },
  { icon: CalendarCheckIcon, name: "Calendar check" },
  { icon: HeartIcon, name: "Heart" },
  { icon: StethoscopeIcon, name: "Stethoscope" },
  { icon: CreditCardIcon, name: "Credit card" },
  { icon: MagicWandIcon, name: "Magic wand" },
  { icon: ChatIcon, name: "Chat" },
  { icon: PaletteIcon, name: "Palette" },
  { icon: ToothIcon, name: "Tooth" },
  { icon: TrophyIcon, name: "Trophy" },
  { icon: MailIcon, name: "Mail" },
  { icon: LockIcon, name: "Lock" },
  { icon: MapPinIcon, name: "Map pin" },
  { icon: CameraIcon, name: "Camera" },
  { icon: MusicIcon, name: "Music" },
  { icon: GiftIcon, name: "Gift" },
  { icon: BoltIcon, name: "Bolt" },
  { icon: SearchIcon, name: "Search" },
  { icon: DownloadIcon, name: "Download" },
  { icon: SettingsIcon, name: "Settings" },
];

const TONES = ["bg-tag-blue text-tag-blue-fg", "bg-tag-lime text-tag-lime-fg", "bg-tag-orange text-tag-orange-fg", "bg-tag-purple text-tag-purple-fg", "bg-tag-cyan text-tag-cyan-fg", "bg-tag-rose text-tag-rose-fg"];

const CSS = `
.icon-draw svg :is(path,circle,rect,line,polyline,polygon,ellipse){stroke-dasharray:1;stroke-dashoffset:0}
.icon-wall[data-live] .icon-draw svg :is(path,circle,rect,line,polyline,polygon,ellipse){animation:icon-trace 7.2s var(--ds-motion-easing-standard) infinite;animation-delay:var(--d)}
.icon-wall[data-live] .icon-draw:hover svg :is(path,circle,rect,line,polyline,polygon,ellipse){animation:icon-again 1.1s var(--ds-motion-easing-out) both}
.icon-wall[data-live] .icon-draw svg{animation:icon-nudge 7.2s var(--ds-motion-easing-overshoot) infinite;animation-delay:var(--d)}
@keyframes icon-trace{0%{stroke-dashoffset:1}18%,100%{stroke-dashoffset:0}}
@keyframes icon-again{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes icon-nudge{0%{transform:scale(.86)}18%{transform:scale(1.08)}24%,100%{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.icon-wall[data-live] *{animation:none!important}}
`;

export function IconWall({ className }: { className?: string }) {
  const wall = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = wall.current;
    if (!el) return;
    // Every line of every icon is measured as one unit, so one keyframe draws them all.
    el.querySelectorAll("svg :is(path,circle,rect,line,polyline,polygon,ellipse)").forEach((shape) => shape.setAttribute("pathLength", "1"));
    // Draw only while the wall is on screen.
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) el.setAttribute("data-live", "");
      else el.removeAttribute("data-live");
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const cols = 7;
  return (
    <>
      <style>{CSS}</style>
      <ul ref={wall} aria-label="A few of the icons" className={cx("icon-wall grid grid-cols-5 gap-2 sm:grid-cols-7 sm:gap-3", className)}>
        {ICONS.slice(0, 21).map(({ icon: Icon, name }, i) => {
          // A diagonal wave: tiles further along the row and down the grid start later.
          const d = ((i % cols) + Math.floor(i / cols)) * 0.42;
          return (
            <li key={name} title={name} className={cx("icon-draw grid aspect-square place-items-center rounded-control-md", TONES[i % TONES.length], i === 20 && "max-sm:hidden")} style={{ ["--d" as string]: `${d}s` }}>
              <Icon aria-hidden className="size-6 sm:size-7" />
              <span className="sr-only">{name}</span>
            </li>
          );
        })}
      </ul>
    </>
  );
}
