import { ArrowLeftIcon, Button, Card, CardPanel, DescriptionItem, DescriptionList, SegmentedControl, SegmentedControlItem, cx } from "@agenticuix/react";
import { useEffect, useRef } from "react";
import { frameOf, pageOf } from "./data";
import type { Frame, PageId } from "./data";
import { Group, Lead, MOVE, useGo } from "./parts";
import type { ScreenProps } from "./pages";
import { Logo } from "./shell";

const LAYOUTS: PageId[] = ["layout-no-menu", "layout-no-navbar", "layout-container", "layout-fluid", "layout-blank"];
const NOTES: Partial<Record<PageId, string>> = {
  "layout-no-menu": "The side menu is away, so the content has the full width under the top bar. Good for a focused task, such as checkout or a long form.",
  "layout-no-navbar": "The top bar is away. The side menu still moves between pages. Good for tools that bring their own toolbar.",
  "layout-container": "The content stops at a comfortable reading width and stays centred on wide screens. This is the default for every page here.",
  "layout-fluid": "The content runs the full width of the window. Good for wide tables, boards and maps.",
  "layout-blank": "No menu and no top bar: only what the page puts there. Sign-in, error and maintenance pages start from this.",
};

const BLOCK = "rounded-item border border-dashed border-line-hover bg-fg/3";

/** A small picture of the frame. Its parts slide in and out as the layout changes. */
function Diagram({ frame }: { frame: Frame }) {
  const part = "bg-fg/10 transition-[width,height,opacity]";
  return (
    <div aria-hidden className="flex h-36 w-full max-w-xs overflow-hidden rounded-item border border-line bg-canvas">
      <div className={cx(part, MOVE, "border-e border-line", frame.menu ? "w-16 opacity-100" : "w-0 border-e-0 opacity-0")} />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className={cx(part, MOVE, "border-b border-line", frame.bar ? "h-6 opacity-100" : "h-0 border-b-0 opacity-0")} />
        <div className="flex flex-1 justify-center p-2">
          <div className={cx("h-full rounded-xs bg-accent-600/20 transition-[width]", MOVE, frame.width === "fluid" || frame.bare ? "w-full" : "w-3/5")} />
        </div>
      </div>
    </div>
  );
}

function Facts({ frame }: { frame: Frame }) {
  return (
    <DescriptionList layout="stacked">
      <DescriptionItem term="Side menu">{frame.menu ? "Shown" : "Away"}</DescriptionItem>
      <DescriptionItem term="Top bar">{frame.bar ? "Shown" : "Away"}</DescriptionItem>
      <DescriptionItem term="Content width">{frame.bare ? "Set by the page" : frame.width === "fluid" ? "Full width" : "Up to 1280 pixels, centred"}</DescriptionItem>
    </DescriptionList>
  );
}

function Switcher({ current }: { current: PageId }) {
  const go = useGo();
  const box = useRef<HTMLDivElement>(null);
  // On a narrow screen the row scrolls, so bring the chosen layout into view.
  useEffect(() => {
    const row = box.current;
    const chosen = row?.querySelector<HTMLElement>("[aria-checked='true']");
    if (!row || !chosen) return;
    const a = row.getBoundingClientRect();
    const b = chosen.getBoundingClientRect();
    if (b.left >= a.left && b.right <= a.right) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollTo({ left: row.scrollLeft + (b.left - a.left) - (a.width - b.width) / 2, behavior: still ? "auto" : "smooth" });
  }, [current]);
  return (
    <div ref={box} className="max-w-full overflow-x-auto pb-1">
      <SegmentedControl aria-label="Layout" selectedKeys={[current]} onSelectionChange={(k) => { const next = [...k][0]; if (next && next !== current) go(next as PageId); }}>
        {LAYOUTS.map((id) => <SegmentedControlItem key={id} id={id}>{pageOf(id).title}</SegmentedControlItem>)}
      </SegmentedControl>
    </div>
  );
}

export function LayoutPage({ page, target }: ScreenProps) {
  const frame = frameOf(page);
  const current = LAYOUTS.includes(target) ? target : page;
  return (
    <div className="flex flex-col gap-4">
      <Switcher current={current} />
      <Lead>{NOTES[page]}</Lead>
      <Group title="What this layout keeps">
        <div className="flex flex-wrap items-center gap-6 p-4">
          <Diagram frame={frame} />
          <div key={page} className="min-w-0 flex-1 basis-64 animate-reveal"><Facts frame={frame} /></div>
        </div>
      </Group>
      <Group title="Your content" description="Blocks stand in for a page, to show how wide the content runs.">
        <div className="grid gap-4 p-4 sm:grid-cols-3">
          <div aria-hidden className={cx(BLOCK, "h-28 sm:col-span-2")} />
          <div aria-hidden className={cx(BLOCK, "h-28")} />
          <div aria-hidden className={cx(BLOCK, "h-40 sm:col-span-3")} />
        </div>
      </Group>
    </div>
  );
}

/** The blank layout: nothing but the page. It says what it is, and offers the way back. */
export function BlankPage({ page }: ScreenProps) {
  const go = useGo();
  const frame = frameOf(page);
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-10">
      <Card variant="framed" className="w-full max-w-lg">
        <div className="flex flex-col gap-3 px-3 pt-3 pb-4">
          <Logo />
          <div className="flex flex-col gap-1">
            <h1 className="text-title-md-strong text-fg">Blank layout</h1>
            <p className="text-body-md text-pretty text-fg-secondary">{NOTES["layout-blank"]}</p>
          </div>
        </div>
        <CardPanel className="flex flex-col gap-4 p-4">
          <Diagram frame={frame} />
          <Facts frame={frame} />
        </CardPanel>
        <div className="flex flex-wrap items-center gap-2 px-3 py-2">
          <Button variant="primary" leadingIcon={ArrowLeftIcon} onPress={() => go("layout-container")}>Back to the layouts</Button>
          <Button variant="secondary" onPress={() => go("dashboard")}>Dashboard</Button>
        </div>
      </Card>
    </div>
  );
}
