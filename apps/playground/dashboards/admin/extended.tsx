import { useMemo, useState } from "react";
import { PlusIcon, StarIcon, Button, Chip, Divider, EmptyState, ScrollArea, SearchField, SearchIcon, SegmentedControl, SegmentedControlItem, SmoothHeight, cx, toast } from "@agenticuix/react";
import type { IconComponent } from "@agenticuix/react";
import { ICONS } from "./icon-set";
import { Columns, Group, HOVER, swapClass, useSwap } from "./parts";

/* ----------------------------------------------------------- scroll area */

const LOG = Array.from({ length: 18 }, (_, i) => ({ id: i, when: `${String(9 + Math.floor(i / 3)).padStart(2, "0")}:${String((i * 17) % 60).padStart(2, "0")}`, text: ["Order packed", "Courier collected a parcel", "Payment received", "Stock counted", "Refund sent", "Label printed"][i % 6]!, order: 4821 - i }));
const SWATCHES = Array.from({ length: 12 }, (_, i) => i + 1);

export function ScrollAreaPage() {
  return (
    <div className="flex flex-col gap-4">
      <Columns>
        <Group title="Up and down" description="A fixed height that scrolls, with a thin bar and a soft edge where there is more.">
          <div className="p-4">
            <ScrollArea aria-label="Activity today" className="h-64 rounded-item border border-line">
              <ol className="flex flex-col">
                {LOG.map((l) => (
                  <li key={l.id} className="flex items-baseline gap-3 border-b border-line px-4 py-2.5 last:border-b-0">
                    <span className="w-12 shrink-0 font-mono text-caption text-fg-tertiary">{l.when}</span>
                    <span className="min-w-0 flex-1 truncate text-body-sm text-fg">{l.text}</span>
                    <span className="shrink-0 text-caption tabular-nums text-fg-secondary">#{l.order}</span>
                  </li>
                ))}
              </ol>
            </ScrollArea>
          </div>
        </Group>
        <Group title="Side to side" description="A row that is wider than its box, such as a strip of pictures or a wide table.">
          <div className="p-4">
            <ScrollArea aria-label="Colour strip" orientation="horizontal" className="rounded-item border border-line">
              <ul className="flex w-max gap-3 p-3">
                {SWATCHES.map((n) => (
                  <li key={n} className="flex w-32 shrink-0 flex-col gap-2">
                    <span aria-hidden className="h-24 rounded-item" style={{ background: `color-mix(in oklch, var(--ds-color-chart-${((n - 1) % 9) + 1}) 30%, transparent)` }} />
                    <span className="text-caption text-fg-secondary">Swatch {n}</span>
                  </li>
                ))}
              </ul>
            </ScrollArea>
          </div>
        </Group>
      </Columns>
      <Group title="Both ways" description="For content that is larger than its box in both directions.">
        <div className="p-4">
          <ScrollArea aria-label="Stock by warehouse" orientation="both" className="h-56 rounded-item border border-line">
            <div className="grid w-max grid-cols-8 gap-px bg-line">
              {Array.from({ length: 96 }, (_, i) => (
                <span key={i} className="w-36 bg-surface px-3 py-2 text-caption tabular-nums text-fg-secondary">{i < 8 ? `Warehouse ${i + 1}` : `${((i * 37) % 90) + 4} in stock`}</span>
              ))}
            </div>
          </ScrollArea>
        </div>
      </Group>
    </div>
  );
}

/* ---------------------------------------------------------- text divider */

export function TextDividerPage() {
  return (
    <div className="flex flex-col gap-4">
      <Columns>
        <Group title="A line with a word" description="Splits a page into parts and names the part that follows.">
          <div className="flex flex-col gap-6 p-4">
            <Divider />
            <Divider>Details</Divider>
            <Divider align="start">At the start</Divider>
            <Divider align="end">At the end</Divider>
          </div>
        </Group>
        <Group title="Other lines" description="A double rule for a strong break, and a filled band for a heading row.">
          <div className="flex flex-col gap-6 p-4">
            <Divider variant="double" />
            <Divider variant="double">Chapter two</Divider>
            <Divider variant="fill">This week</Divider>
          </div>
        </Group>
      </Columns>
      <Columns>
        <Group title="With something other than text" description="A chip, an icon or a button can sit in the line.">
          <div className="flex flex-col gap-6 p-4">
            <Divider><Chip variant="compact" color="soft">Today</Chip></Divider>
            <Divider><StarIcon aria-hidden className="size-4 text-icon-tertiary" /></Divider>
            <Divider><Button variant="secondary" size="xs" leadingIcon={PlusIcon} onPress={() => toast.info("A row would be added here")}>Add a row</Button></Divider>
          </div>
        </Group>
        <Group title="In use" description="Between two ways to do the same thing.">
          <div className="flex flex-col gap-4 p-4">
            <Button variant="primary" className="w-full" onPress={() => toast.info("Sign-in is on the Authentication pages")}>Continue with email</Button>
            <Divider>or</Divider>
            <Button variant="secondary" className="w-full" onPress={() => toast.info("Sign-in is on the Authentication pages")}>Use a one-time code</Button>
          </div>
        </Group>
      </Columns>
    </div>
  );
}

/* ----------------------------------------------------------------- icons */

const STYLES = ["Line", "Duotone", "Twotone", "Solid"] as const;
const SUFFIX = ["", "Duotone", "Twotone", "Solid"];

export function IconsPage() {
  const [query, setQuery] = useState("");
  const [style, setStyle] = useState(0);
  const found = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ICONS.filter((i) => !q || i.name.includes(q) || i.tags.some((t) => t.includes(q)));
  }, [query]);
  const view = useMemo(() => ({ found, style }), [found, style]);
  const [shown, leaving] = useSwap(view);
  const copy = async (name: string) => {
    try {
      await navigator.clipboard.writeText(name);
      toast.success(`Copied ${name}`);
    } catch {
      toast.info(name);
    }
  };
  return (
    <Group
      title={`${ICONS.length} icons, four styles each`}
      description="A part of the full set of 1,374. Press an icon to copy its name."
      action={
        <>
          <SearchField aria-label="Search icons" placeholder="Search icons" size="sm" className="w-52 max-w-full" value={query} onChange={setQuery} />
          <SegmentedControl aria-label="Icon style" selectedKeys={[String(style)]} onSelectionChange={(k) => { const v = [...k][0]; if (v !== undefined) setStyle(Number(v)); }}>
            {STYLES.map((s, i) => <SegmentedControlItem key={s} id={String(i)}>{s}</SegmentedControlItem>)}
          </SegmentedControl>
        </>
      }
      footer={<span className={cx("text-caption tabular-nums text-fg-secondary", swapClass(leaving))}>{shown.found.length} of {ICONS.length} shown, in {STYLES[shown.style]!.toLowerCase()} style</span>}
    >
      <SmoothHeight>
      <div className={cx("min-h-80 p-3", swapClass(leaving))}>
        {shown.found.length === 0 ? (
          <div className="flex min-h-72 items-center justify-center">
            <EmptyState icon={SearchIcon} size="sm" title="No icons match" description={`Nothing is named or tagged "${query}".`} actions={<Button variant="secondary" size="sm" onPress={() => setQuery("")}>Clear search</Button>} />
          </div>
        ) : (
          <ul className="grid grid-cols-3 gap-1 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-8">
            {shown.found.map((icon) => {
              const Icon: IconComponent = icon.styles[shown.style]!;
              const name = icon.component.replace(/Icon$/, `${SUFFIX[shown.style]}Icon`);
              return (
                <li key={icon.name}>
                  <Button variant="ghost" className={cx("h-auto w-full flex-col gap-2 px-2 py-4", HOVER)} aria-label={`Copy ${name}`} onPress={() => void copy(name)}>
                    <span className="flex w-full flex-col items-center gap-2">
                      <Icon aria-hidden className="size-6 text-fg" />
                      <span className="w-full truncate text-center text-caption text-fg-secondary" title={icon.name}>{icon.name}</span>
                    </span>
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      </SmoothHeight>
    </Group>
  );
}
