import {
  AccentPicker,
  Button,
  Card,
  CardHeader,
  CardPanel,
  Chip,
  CopyButton,
  Input,
  SegmentedControl,
  SegmentedControlItem,
  Switch,
} from "@agenticuix/react";
import { Page, PageHeader, SectionHeading } from "./pages";

/**
 * /setup: what the first-install setup questions look like. The CLI (`init`,
 * `setup`), the AGENTS.md block it writes and the MCP's get_setup_questions
 * all link here, so a person can pick a corner option by eye.
 */

type Corner = { id: "smaller" | "standard" | "sharp"; title: string; sizes: string; text: string; attrs: string; recommended?: boolean };

const CORNERS: Corner[] = [
  {
    id: "smaller",
    title: "Soft squircle",
    sizes: "Button 14px, card 24px",
    text: "Calm squircle corners that follow each element's height. Best for dense tools, tables and dashboards.",
    attrs: 'data-shape="cawar"',
    recommended: true,
  },
  {
    id: "standard",
    title: "Squircle",
    sizes: "Button 17px, card 36px",
    text: "Rounder and softer. Suits friendly products and marketing pages.",
    attrs: 'data-shape="cawar" data-radius="standard"',
  },
  {
    id: "sharp",
    title: "Sharp",
    sizes: "Button 4px, card 8px",
    text: "Near-square, plain corners. Crisp and technical.",
    attrs: 'data-shape="cawar" data-radius="sharp"',
  },
];

const QUESTIONS: { title: string; text: string; later: string }[] = [
  { title: "Corner radius", text: "Sharp, squircle or soft squircle, as shown above.", later: "Soft squircle" },
  { title: "Brand colour", text: "A hex colour, or share your brand book (PDF, link or images) and your agent reads the colour, logo and fonts from it, then checks them with you.", later: "Cobalt #2745F5" },
  { title: "Logo", text: "An SVG, plus a square icon if you have one.", later: "A plain wordmark" },
  { title: "Fonts", text: "Your brand font, or keep Inter.", later: "Inter" },
  { title: "Light and dark", text: "Both with a switch, light only, or dark only.", later: "Both" },
  { title: "Your AI agent", text: "Connect the Agentic DS MCP server for live component search, or set the agent up locally with the rule files only. Local works fully on its own.", later: "Local" },
];

/** The same few live controls, so the three corner options compare like for like. */
function CornerSpecimen({ corner }: { corner: Corner }) {
  return (
    <div data-shape="cawar" data-radius={corner.id === "smaller" ? undefined : corner.id} className="flex">
      <Card variant="framed" className="flex w-full flex-col">
        <CardHeader
          title={corner.title}
          description={corner.sizes}
          action={corner.recommended ? <Chip variant="compact" color="soft">Recommended</Chip> : undefined}
        />
        <CardPanel className="flex flex-1 flex-col gap-5 p-5">
          <p className="text-body-sm text-pretty text-fg-secondary">{corner.text}</p>
          <Input label="Project name" defaultValue="Atlas redesign" />
          <SegmentedControl aria-label={`Plan, ${corner.title}`} defaultSelectedKeys={["team"]} className="flex w-full">
            <SegmentedControlItem id="solo" className="flex-1">
              Solo
            </SegmentedControlItem>
            <SegmentedControlItem id="team" className="flex-1">
              Team
            </SegmentedControlItem>
          </SegmentedControl>
          <Switch defaultSelected>Notify the team</Switch>
          <div className="mt-auto flex flex-wrap items-center justify-end gap-2">
            <Button variant="secondary" size="sm">
              Cancel
            </Button>
            <Button size="sm">Create project</Button>
          </div>
          <div className="flex min-w-0 items-start gap-2 border-t border-line pt-4">
            <code className="min-w-0 flex-1 font-code text-body-sm whitespace-pre-wrap text-fg-secondary">
              {`<html ${corner.attrs.replace(" data-radius", "\n      data-radius")}>`}
            </code>
            <CopyButton value={corner.attrs} iconOnly label={`Copy the ${corner.title} attributes`} size="sm" variant="tertiary" className="shrink-0" />
          </div>
        </CardPanel>
      </Card>
    </div>
  );
}

export function SetupPage() {
  return (
    <Page className="gap-16 py-10 sm:gap-20 sm:py-14">
      <PageHeader
        crumbs={[{ label: "Docs", href: "/docs" }, { label: "Setup" }]}
        title="Set up your design system"
        lead="When you install Agentic DS, your AI agent (or npx agenticuix setup) asks six quick questions before it builds anything. Here is what each choice looks like. Any of them can wait: answer “later” and the default stays until you decide."
      />

      <section aria-labelledby="corners" className="flex flex-col gap-8">
        <SectionHeading id="corners" title="1. Corner radius" description="The same controls in each option. Switch the site to dark to compare there too." />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {CORNERS.map((corner) => (
            <CornerSpecimen key={corner.id} corner={corner} />
          ))}
        </div>
      </section>

      <section aria-labelledby="colour" className="flex flex-col gap-8">
        <SectionHeading
          id="colour"
          title="2. Brand colour"
          description="Your colour becomes the accent: the primary button, selected marks and focus rings. It stays the same in light and dark, and surfaces stay neutral."
        />
        <Card variant="framed">
          <CardHeader title="Try a colour" description="Or share your brand book, and your agent reads the colour from it." />
          <CardPanel className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between">
            <AccentPicker aria-label="Brand colour" />
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm">
                Cancel
              </Button>
              <Button size="sm">Create project</Button>
            </div>
          </CardPanel>
        </Card>
      </section>

      <section aria-labelledby="questions" className="flex flex-col gap-8">
        <SectionHeading id="questions" title="The six questions" description="Asked once, in one message. Your answers are saved in windesign.json and applied as tokens." />
        <Card variant="framed">
          <CardPanel className="flex flex-col p-0">
            <ol className="flex flex-col">
              {QUESTIONS.map((q, i) => (
                <li key={q.title} className="flex flex-col gap-1 border-b border-line px-5 py-4 last:border-b-0 sm:flex-row sm:items-baseline sm:gap-6">
                  <span className="flex shrink-0 gap-3 text-body-md-strong text-fg sm:w-48">
                    <span className="text-fg-tertiary">{i + 1}.</span>
                    {q.title}
                  </span>
                  <span className="flex-1 text-body-md text-pretty text-fg-secondary">{q.text}</span>
                  <span className="shrink-0 text-body-sm text-fg-tertiary">Later: {q.later}</span>
                </li>
              ))}
            </ol>
          </CardPanel>
        </Card>
      </section>
    </Page>
  );
}
