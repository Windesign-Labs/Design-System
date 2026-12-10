import { ArrowRightIcon, BoxIcon, HeartIcon, TruckIcon, UsersIcon, Avatar, Button, Card, CardContent, CardFooter, CardHeader, CardMedia, CardPanel, CardTitle, Chip, IconButton, cx, toast } from "@agenticuix/react";
import type { CardVariant } from "@agenticuix/react";
import { Art, Delta, Section, Tile, num } from "./parts";

const STYLES: { variant: CardVariant; name: string; note: string }[] = [
  { variant: "outline", name: "Outline", note: "A hairline edge on the page colour. The everyday card." },
  { variant: "sunken", name: "Sunken", note: "One step below the page, for quiet, secondary content." },
  { variant: "raised", name: "Raised", note: "Lifted with a soft shadow, for the one thing to notice." },
  { variant: "framed", name: "Framed", note: "A soft shell with the content in a panel. Used on every dashboard block." },
];

const POSTS = [
  { series: 1, kicker: "Guide", title: "Plan a seasonal launch", text: "A four-week checklist, from first stock count to launch-day email.", author: "Ishaan Rao", initials: "IR" },
  { series: 3, kicker: "Story", title: "How a small shop tripled repeat orders", text: "Three changes to packing slips that brought customers back.", author: "Lena Okafor", initials: "LO" },
  { series: 2, kicker: "Update", title: "Faster payouts are here", text: "Money from card payments now reaches your bank in one working day.", author: "Tomas Vidal", initials: "TV" },
];

const TILES = [
  { label: "Orders to pack", value: 128, delta: 6.2, icon: BoxIcon, series: 1 },
  { label: "Out for delivery", value: 47, delta: -2.4, icon: TruckIcon, series: 4 },
  { label: "New customers", value: 312, delta: 11.8, icon: UsersIcon, series: 3 },
];

export function CardsPage() {
  return (
    <div className="flex flex-col gap-8">
      <Section title="Card styles" description="Four surfaces, one shape. Pick by how much the content should stand out.">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {STYLES.map((s) =>
            s.variant === "framed" ? (
              <Card key={s.variant} variant="framed">
                <div className="px-3 py-2"><CardTitle>{s.name}</CardTitle></div>
                <CardPanel className="flex flex-col items-start gap-3 p-4">
                  <p className="text-body-md text-pretty text-fg-secondary">{s.note}</p>
                  <Button variant="secondary" size="sm" onPress={() => toast.info(`${s.name} card`)}>Action</Button>
                </CardPanel>
              </Card>
            ) : (
              <Card key={s.variant} variant={s.variant}>
                <CardHeader title={s.name} description={s.note} />
                <CardContent><Button variant="secondary" size="sm" onPress={() => toast.info(`${s.name} card`)}>Action</Button></CardContent>
              </Card>
            ),
          )}
        </div>
      </Section>

      <Section title="With a picture" description="A picture on top, then a label, a title that is the link, and who wrote it.">
        <div className="grid gap-4 md:grid-cols-3">
          {POSTS.map((p) => (
            <Card key={p.title} as="article">
              <CardMedia className="aspect-video"><Art series={p.series} /></CardMedia>
              <CardHeader kicker={p.kicker} title={<CardTitle href="?page=ui-typography">{p.title}</CardTitle>} description={p.text} />
              <CardFooter>
                <Avatar size="xs" initials={p.initials} alt="" />
                <span className="truncate" title={p.author}>{p.author}</span>
                <span className="ms-auto text-fg-tertiary">4 min read</span>
              </CardFooter>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="Header and footer" description="A header for the title and one action, a body, and a ruled footer for what comes next.">
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader
              title="Linen throw, sand"
              description="Low stock: 6 left in the warehouse."
              action={<IconButton variant="ghost" size="sm" icon={HeartIcon} aria-label="Save Linen throw" tooltip="Save" onClick={() => toast.success("Saved to your list")} />}
            />
            <CardContent className="text-fg-secondary">Sells about nine a week. At this pace it runs out on Saturday, two days before the next delivery.</CardContent>
            <CardFooter className="justify-between">
              <Chip variant="compact" color="yellow">Reorder soon</Chip>
              <Button variant="tertiary" size="sm" trailingIcon={ArrowRightIcon} onPress={() => toast.info("Reorder is not part of this demo")}>Reorder</Button>
            </CardFooter>
          </Card>
          <Card className="sm:flex-row">
            <CardMedia className="aspect-video border-b sm:aspect-auto sm:w-2/5 sm:shrink-0 sm:border-e sm:border-b-0"><Art series={4} /></CardMedia>
            <div className="flex min-w-0 flex-1 flex-col">
              <CardHeader kicker="Side by side" title="A picture beside the text" description="On a narrow screen the picture moves above the text, and nothing is cut." />
              <CardFooter className="border-t-0 pt-0"><Button variant="secondary" size="sm" onPress={() => toast.info("Opened")}>Open</Button></CardFooter>
            </div>
          </Card>
        </div>
      </Section>

      <Section title="Numbers" description="One framed card holds the row, so three numbers read as one group.">
        <Card variant="framed">
          <div className="grid gap-1 sm:grid-cols-3">
            {TILES.map((t) => (
              <CardPanel key={t.label} className="flex min-w-0 items-center gap-4 p-4">
                <Tile icon={t.icon} series={t.series} size="lg" />
                <div className="flex min-w-0 flex-col gap-0.5">
                  <h3 className="truncate text-caption text-fg-tertiary" title={t.label}>{t.label}</h3>
                  <span className="truncate text-title-lg-strong tabular-nums text-fg">{num(t.value)}</span>
                  <Delta value={t.delta} tail="this week" />
                </div>
              </CardPanel>
            ))}
          </div>
        </Card>
      </Section>

      <Section title="Text alignment" description="Start is the default. Centre suits a short message; end suits numbers.">
        <div className="grid gap-4 md:grid-cols-3">
          {(["start", "center", "end"] as const).map((a) => (
            <Card key={a} variant="sunken">
              <CardContent className={cx("flex flex-col items-start gap-3", a === "center" && "items-center text-center", a === "end" && "items-end text-end")}>
                <CardTitle>{a === "start" ? "Start aligned" : a === "center" ? "Centred" : "End aligned"}</CardTitle>
                <p className="text-fg-secondary">The title, the text and the action share one edge.</p>
                <Button variant="secondary" size="sm" onPress={() => toast.info("Pressed")}>Action</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </Section>
    </div>
  );
}
