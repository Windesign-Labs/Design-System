import { useEffect, type ReactNode } from "react";
import { Card, CardHeader, CardPanel, Chip, cx } from "@windesign-ds/react";
import { iconNamed } from "./icon-catalog";
import { CORNERS, loadCorner, type Corner, type IconRecord } from "./icon-data";
import type { IconTone } from "./icon-usage";

/* The icon style guidelines, as the icon forge's page shows them. Every figure
   is drawn from the same icon data as the library. */

export const GUIDE_SECTIONS = [
  { id: "grid", label: "Grid and live area", icon: "grid" },
  { id: "stroke", label: "Stroke", icon: "edit" },
  { id: "corners", label: "Corner styles", icon: "shapes" },
  { id: "tones", label: "Tones", icon: "image" },
  { id: "anatomy", label: "Anatomy of an icon", icon: "code" },
  { id: "families", label: "Families", icon: "user" },
  { id: "naming", label: "Naming", icon: "file" },
  { id: "rules", label: "Do and avoid", icon: "shield-check" },
] as const;

type Icons = Record<string, IconRecord>;

function Spec({ icons, name, corner = "rounded", tone = "stroke", size = 56, stroke }: { icons: Icons; name: string; corner?: Corner; tone?: IconTone; size?: number; stroke?: number }) {
  const v = icons[name]?.[corner]?.[tone];
  if (!v) return null;
  const attrs = Object.entries(v.attrs)
    .map(([k, x]) => ` ${k}="${k === "stroke-width" && stroke ? stroke : x}"`)
    .join("");
  return <span aria-hidden className="inline-flex shrink-0" dangerouslySetInnerHTML={{ __html: `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24"${attrs}>${v.body}</svg>` }} />;
}

function Section({ id, title, tag, children }: { id: string; title: string; tag: string; children: ReactNode }) {
  return (
    <Card variant="framed" id={`guide-${id}`} className="scroll-mt-20 lg:scroll-mt-5">
      <CardHeader title={title} action={<Chip variant="compact" color="neutral">{tag}</Chip>} />
      <CardPanel className="flex flex-col gap-4 p-5">{children}</CardPanel>
    </Card>
  );
}

function Tile({ children, title, text }: { children: ReactNode; title: string; text: string }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-3 rounded-tile bg-sunken px-3 pt-5 pb-3 text-center text-fg">
      {children}
      <div className="flex min-w-0 flex-col gap-0.5">
        <b className="text-body-sm-strong">{title}</b>
        <span className="text-caption text-fg-tertiary">{text}</span>
      </div>
    </div>
  );
}

const Row = ({ children, cols = "sm:grid-cols-3" }: { children: ReactNode; cols?: string }) => <div className={cx("grid grid-cols-2 gap-3", cols)}>{children}</div>;
const P = ({ children }: { children: ReactNode }) => <p className="max-w-prose text-body-sm text-pretty text-fg-secondary [&_b]:text-fg">{children}</p>;
const K = ({ children }: { children: ReactNode }) => <code className="rounded-[5px] bg-muted px-1 font-mono text-caption text-fg">{children}</code>;

function List({ items, ok = true }: { items: ReactNode[]; ok?: boolean }) {
  const Mark = ok ? iconNamed("stroke", "check") : iconNamed("stroke", "close");
  return (
    <ul className="flex flex-col gap-2">
      {items.map((t, i) => (
        <li key={i} className="flex gap-2.5 text-body-sm text-fg-secondary [&_b]:text-fg">
          <Mark size={18} className={cx("mt-px shrink-0", ok ? "text-status-success-fg" : "text-status-danger-fg")} />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="scrollbar-thin overflow-x-auto">
      <table className="w-full min-w-md text-start text-body-sm">
        <thead>
          <tr className="border-b border-line text-caption-strong text-fg-tertiary">
            {head.map((h) => (
              <th key={h} className="px-3 py-2 text-start font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="border-b border-line last:border-0">
              {r.map((c, i) => (
                <td key={i} className={cx("px-3 py-2", i === 0 ? "text-fg" : "text-fg-secondary")}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function GridFigure({ icons, name }: { icons: Icons; name: string }) {
  const v = icons[name]?.rounded?.stroke;
  if (!v) return null;
  const attrs = Object.entries(v.attrs).map(([k, x]) => ` ${k}="${x}"`).join("");
  let lines = "";
  for (let i = 0; i <= 24; i++) lines += `<path d="M${i} 0V24M0 ${i}H24" stroke-width="${i % 4 ? 0.02 : 0.05}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-0.5 -0.5 25 25" class="size-full">
    <rect width="24" height="24" fill="var(--ds-color-bg-surface)"/>
    <path fill="var(--ds-color-accent-500)" fill-opacity=".14" fill-rule="evenodd" d="M0 0H24V24H0ZM2.25 2.25V21.75H21.75V2.25Z"/>
    <g fill="none" stroke="currentColor" opacity=".35">${lines}</g>
    <rect x="2.25" y="2.25" width="19.5" height="19.5" fill="none" stroke="var(--ds-color-accent-500)" stroke-width=".09" stroke-dasharray=".35 .25"/>
    <path d="M12 0V24M0 12H24" fill="none" stroke="var(--ds-color-accent-500)" stroke-width=".05" opacity=".7"/>
    <g${attrs}>${v.body}</g></svg>`;
  return <div role="img" aria-label="The 24 grid with the live area marked" className="aspect-square w-full max-w-72 shrink-0 rounded-tile bg-sunken p-3 text-fg" dangerouslySetInnerHTML={{ __html: svg }} />;
}

const first = (icons: Icons, ...names: string[]) => names.find((n) => icons[n]) ?? Object.keys(icons)[0]!;

export function IconGuide({ icons, section }: { icons: Icons; section: string }) {
  // The corner styles figure shows all four.
  useEffect(() => {
    for (const c of CORNERS) loadCorner(c.id).catch(() => undefined);
  }, []);
  useEffect(() => {
    if (!section) return;
    document.getElementById(`guide-${section}`)?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [section]);

  const base = first(icons, "home", "mail");
  const line = first(icons, "arrow-right", "check");
  const two = first(icons, "mail", "image", "folder");
  const n = Object.keys(icons).length;
  const fam = (
    [
      ["bell", "bell-plus", "Badge", "A small mark in the corner: plus, check, minus, cancel, dot."],
      ["bell", "bell-off", "Slash", "A diagonal line for off. The name ends in -off."],
      ["user", "user-circle", "Container", "The base inside a circle or square. The name ends in -circle or -square."],
      ["file", "file-pdf", "Label", "Short text drawn in our own one-line letters."],
    ] as const
  ).filter(([a, b]) => icons[a] && icons[b]);
  const names = ["alarm-plus", "alert-circle", "bell-off", "file-pdf", "arrow-up-right", "user-check", "mail-arrow-down", "bar-chart"].filter((x) => icons[x]);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 pb-10">
      <header className="flex flex-col gap-2 pt-2">
        <h1 className="text-title-lg text-fg">Icon style guidelines</h1>
        <P>
          The rules every Smart Icons icon follows. Each icon is drawn once on these rules, and the generator turns it into four corner styles and four tones. All {n.toLocaleString("en")} icons in the library are
          built this way.
        </P>
      </header>

      <Section id="grid" title="Grid and live area" tag="24 x 24">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <GridFigure icons={icons} name={base} />
          <div className="flex flex-col gap-3 text-body-sm text-fg-secondary [&_b]:text-fg">
            <div className="flex gap-3">
              <i className="mt-0.5 size-4 shrink-0 rounded-[4px] bg-accent-500/25" />
              <span>
                <b>Padding.</b> The outer band stays empty. The edge of the stroke stops 1.5 from the frame on every side.
              </span>
            </div>
            <div className="flex gap-3">
              <i className="mt-0.5 size-4 shrink-0 rounded-[4px] border-[1.5px] border-dashed border-accent-500" />
              <span>
                <b>Live area.</b> Centre lines stay between 2.25 and 21.75. The build fails if a shape leaves this area.
              </span>
            </div>
            <div className="flex gap-3">
              <i className="mt-2 h-0.5 w-4 shrink-0 bg-accent-500" />
              <span>
                <b>Centre.</b> The icon is balanced on the middle of the grid, by eye and not only by numbers.
              </span>
            </div>
            <P>
              Every icon is drawn on a <b>24 by 24</b> grid. Coordinates sit on whole, half or quarter units, so lines stay crisp at small sizes.
            </P>
          </div>
        </div>
      </Section>

      <Section id="stroke" title="Stroke" tag="1.5 default">
        <Row>
          {(
            [
              [1, "1", "Light, for large sizes"],
              [1.5, "1.5", "Default"],
              [2, "2", "Bold, for small sizes"],
            ] as const
          ).map(([w, b, t]) => (
            <Tile key={b} title={b} text={t}>
              <Spec icons={icons} name={base} stroke={w} />
            </Tile>
          ))}
        </Row>
        <P>
          Icons are drawn at <b>1.5</b>. The outline tones (stroke, duotone, twotone) can be set to 1 or 2 when used, and the shape does not change. <b>Solid</b> is baked at 1.5, so the stroke setting does
          not affect it.
        </P>
      </Section>

      <Section id="corners" title="Corner styles" tag="4 styles">
        <Row cols="sm:grid-cols-4">
          {(
            [
              ["rounded", "Rounded", "Squircle corners"],
              ["pillow", "Pillow", "Softer corners, sides bow"],
              ["standard", "Standard", "40% of the radius"],
              ["sharp", "Sharp", "No radius"],
            ] as const
          ).map(([c, b, t]) => (
            <Tile key={c} title={b} text={t}>
              {icons[base]?.[c] ? <Spec icons={icons} name={base} corner={c} size={64} /> : <span className="size-16 animate-pulse rounded-item bg-muted" />}
            </Tile>
          ))}
        </Row>
        <Table
          head={["Style", "Corner radius", "Line ends", "Joins"]}
          rows={[
            ["Rounded", "100% of the drawn radius, with corner smoothing", "Round", "Round"],
            ["Pillow", "The same, with softer corners and sides that bow a little", "Round", "Round"],
            ["Standard", "40% of the drawn radius, plain circular corners", "Round", "Round"],
            ["Sharp", "0", "Square", "Mitred"],
          ]}
        />
        <P>
          The radius is drawn once, for Rounded. The generator scales it for the others. A curve that is part of the drawing, such as a shoulder or an arc, is marked <b>fixed</b> and stays the same in
          every style.
        </P>
      </Section>

      <Section id="tones" title="Tones" tag="4 tones">
        <Row cols="sm:grid-cols-4">
          {(
            [
              ["stroke", "Stroke", "Outline only"],
              ["duotone", "Duotone", "Body filled at 40%"],
              ["twotone", "Twotone", "Secondary shape at 40%"],
              ["solid", "Solid", "One filled shape"],
            ] as const
          ).map(([t, b, d]) => (
            <Tile key={t} title={b} text={d}>
              <Spec icons={icons} name={two} tone={t} />
            </Tile>
          ))}
        </Row>
        <Table
          head={["Tone", "How it is made"]}
          rows={[
            ["Stroke", "Every shape as an outline."],
            ["Duotone", "The body shape is filled at 40% under the outline."],
            ["Twotone", "The shape marked secondary is drawn at 40%. Without one, twotone equals stroke."],
            ["Solid", "The body is filled and grown by half a stroke, so it matches the outline size. Details are cut out as real paths, with no masks."],
          ]}
        />
        <Row cols="sm:grid-cols-2">
          <Tile title="Line icon, outline" text="Stroke 1.5">
            <Spec icons={icons} name={line} size={48} />
          </Tile>
          <Tile title="Line icon, solid" text="The same lines at 2.25">
            <Spec icons={icons} name={line} tone="solid" size={48} />
          </Tile>
        </Row>
        <P>
          An icon with no body, such as an arrow or a tick, is a <b>line icon</b>. Its duotone equals its stroke, and its solid is the same lines made heavier.
        </P>
      </Section>

      <Section id="anatomy" title="Anatomy of an icon" tag="Draw once">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-3">
            <h3 className="text-body-md-strong text-fg">Parts</h3>
            <List
              items={[
                <><b>Body.</b> The main closed shape. It is filled in duotone and solid.</>,
                <><b>Details.</b> Lines and dots on top of the body. In solid they are cut out of it.</>,
                <><b>Secondary shape.</b> The one part that fades in twotone.</>,
                <><b>Tone-only details.</b> A few icons show a different detail in solid, such as the door of the home icon.</>,
              ]}
            />
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="text-body-md-strong text-fg">Shapes we draw with</h3>
            <List
              items={[
                "Rectangles, circles, lines and dots on the grid.",
                "Point paths, where each point carries its own corner radius.",
                "Free curves for forms a point list cannot describe, such as a heart or a cloud. These look the same in every corner style.",
              ]}
            />
          </div>
        </div>
      </Section>

      <Section id="families" title="Families" tag="Compose">
        <Row cols="sm:grid-cols-4">
          {fam.map(([a, b, t, d]) => (
            <Tile key={b} title={t} text={d}>
              <span className="flex items-center gap-2">
                <Spec icons={icons} name={a} size={40} />
                <em className="text-caption not-italic text-fg-tertiary">to</em>
                <Spec icons={icons} name={b} size={40} />
              </span>
            </Tile>
          ))}
        </Row>
        <P>
          A new meaning is made from an existing icon wherever possible. One line adds a badge, a slash, a container, a label or a scan frame to a base icon, and all sixteen variants follow. This keeps
          related icons identical in size and weight.
        </P>
      </Section>

      <Section id="naming" title="Naming" tag="kebab-case">
        <div className="flex flex-wrap gap-2">
          {names.map((x) => (
            <span key={x} className="inline-flex items-center gap-1.5 rounded-chip border border-line bg-surface py-1 ps-1.5 pe-2.5 font-mono text-caption text-fg">
              <Spec icons={icons} name={x} size={18} />
              {x}
            </span>
          ))}
        </div>
        <List
          items={[
            "Lower case words joined by a hyphen.",
            <>The object comes first and the modifier after it: <K>alarm-plus</K>, not plus-alarm.</>,
            <><K>-off</K> means the slashed version. <K>-circle</K> and <K>-square</K> mean a container.</>,
            "Short, plain names. Other names people search for are kept as tags, so search still finds the icon.",
            "Every icon belongs to exactly one category. The build fails if an icon has none.",
          ]}
        />
      </Section>

      <Section id="rules" title="Do and avoid" tag="Checklist">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-3">
            <h3 className="text-body-md-strong text-fg">Do</h3>
            <List
              items={[
                "Draw every icon ourselves, from its name and meaning.",
                "Keep one clear body and as few details as the meaning needs.",
                <>Use <K>currentColor</K>, so the icon takes the colour of the text around it.</>,
                "Mark an icon with no body as a line icon.",
                "Check all sixteen variants before adding an icon, solid most of all.",
              ]}
            />
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="text-body-md-strong text-fg">Avoid</h3>
            <List
              ok={false}
              items={["Copying or tracing paths from another icon library.", "Drawing brand or trademark logos.", "Letting any shape leave the live area.", "Masks, gradients or fixed colours inside an icon.", "A new drawing where a family of an existing icon would do."]}
            />
          </div>
        </div>
      </Section>
    </div>
  );
}
