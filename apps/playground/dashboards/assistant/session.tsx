import { useEffect, useRef, useState } from "react";
import {
  BookOpenIcon, BrainIcon, CheckIcon, CodeIcon, ExternalLinkIcon, FileTextIcon, FolderIcon, GitBranchIcon, GitPullRequestIcon, ImageIcon, LayersIcon, MonitorIcon,
  ShareIcon, SidebarRightCloseIcon, SidebarRightOpenIcon, SmartphoneIcon, SparklesIcon,
  AgentThinking, AnimatedTick, Button, ChatMessage, Chip, ComposerPanel, CopyButton, Dialog, Drawer, EmptyState, IconButton, Meter, StableLabel, StatusDot, cx, toast,
} from "@agenticuix/react";
import type { ChatMessageData } from "@agenticuix/react";
import { MODELS, findProject, findSession } from "./data";
import { FOLDERS, MODES } from "./home";
import { FileTile, Group, MOVE, Row, Rows, Screen, SwitchRow, useWide } from "./parts";
import type { View } from "./shell";

/** The assistant's face in a transcript. */
export function Mark() {
  return (
    <span aria-hidden className="flex size-7 items-center justify-center rounded-control-xs bg-accent-600 text-on-action">
      <SparklesIcon className="size-4" />
    </span>
  );
}

/** The steps the assistant took, ticked off. */
export function StepList({ steps, title, time, plain }: { steps: string[]; title: string; time: string; plain?: boolean }) {
  const list = (
    <ul className={cx("flex flex-col gap-2.5", !plain && "px-4 py-3")}>
      {steps.map((step) => (
        <li key={step} className="flex items-start gap-2.5 text-body-md text-fg">
          <span aria-hidden className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-status-success text-status-success-text"><CheckIcon className="size-3" /></span>
          <span className="min-w-0">{step}<span className="sr-only">, done</span></span>
        </li>
      ))}
    </ul>
  );
  if (plain)
    return (
      <div className="flex flex-col gap-2.5">
        <p className="flex items-center justify-between gap-3 text-body-sm-strong text-fg-secondary">{title}<span className="text-caption tabular-nums">{time}</span></p>
        {list}
      </div>
    );
  return <Group title={title} action={<span className="text-caption text-fg-secondary tabular-nums">{time}</span>}>{list}</Group>;
}

const PRICING_STEPS = ["Read the pricing section and its styles", "Rebuilt the plan cards on one grid", "Added a monthly and yearly switch", "Checked light, dark and phone widths"];

const PRICING_REPLY = `The pricing section now reads as one table instead of three separate cards.

- **One grid for all plans.** Every feature sits on the same line across plans, so they compare at a glance.
- **Monthly and yearly switch.** Yearly shows the saving next to each price.
- **The middle plan is marked** as the one most teams pick, in the accent colour.

I changed \`pricing.tsx\` and moved the numbers into \`plans.ts\`, so prices live in one place.`;

const CANNED = "Done. I made that change and checked it again in light and dark. Tell me when you want a pull request.";

/** One question from the assistant, answered with a press. */
function Question({ onAnswer }: { onAnswer: (answer: string) => void }) {
  const [answer, setAnswer] = useState<string | null>(null);
  const pick = (text: string) => { setAnswer(text); onAnswer(text); };
  return (
    <Group title="One question before I go on">
      <div className="flex flex-col gap-3 px-4 py-3">
        <p className="text-body-md text-pretty text-fg">Should the yearly price show as an amount per month, or as one amount for the year?</p>
        <div className="flex min-h-9 flex-wrap items-center gap-2">
          {answer ? (
            <p key="answered" className="flex animate-reveal items-center gap-2 text-body-sm text-fg-secondary"><AnimatedTick className="size-4 text-status-success-fg" />You chose: {answer}</p>
          ) : (
            <>
              <Button variant="secondary" size="sm" onPress={() => pick("Show it per month")}>Show it per month</Button>
              <Button variant="secondary" size="sm" onPress={() => pick("Show it per year")}>Show it per year</Button>
            </>
          )}
        </div>
      </div>
    </Group>
  );
}

/** A page the assistant opened, as a card you can open too. */
function Preview() {
  return (
    <div className="flex items-center gap-3 rounded-surface bg-surface p-2 ring ring-inset ring-line">
      <span aria-hidden className="flex h-14 w-20 shrink-0 flex-col gap-1 rounded-control-sm bg-muted p-1.5">
        <span className="h-1 w-8 rounded-full bg-fg/20" />
        <span className="flex flex-1 gap-1">
          <span className="flex-1 rounded-xs bg-fg/10" />
          <span className="flex-1 rounded-xs bg-fg/25" />
          <span className="flex-1 rounded-xs bg-fg/10" />
        </span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-body-sm-strong text-fg" title="Pricing, local preview">Pricing, local preview</span>
        <span className="truncate font-mono text-caption text-fg-secondary" title="localhost:5173/pricing">localhost:5173/pricing</span>
      </span>
      <Button variant="ghost" size="sm" trailingIcon={ExternalLinkIcon} aria-label="Open the pricing preview" onPress={() => toast.info("The preview is not part of this demo")}>Open</Button>
    </div>
  );
}

const Mono = ({ children }: { children: string }) => <span className="block truncate font-mono text-body-sm" title={children}>{children}</span>;

function SidePanel({ project, folder, branch, fresh }: { project?: string; folder: string; branch: string; fresh: boolean }) {
  const [phone, setPhone] = useState(false);
  const [added, setAdded] = useState(false);
  const [fixed, setFixed] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <Group title="Where it runs">
        <Rows>
          <Row icon={MonitorIcon} label="This computer" />
          {project && <Row icon={LayersIcon} label={project} />}
          <Row icon={FolderIcon} label={<Mono>{folder}</Mono>} />
          <Row icon={GitBranchIcon} label={<Mono>{branch}</Mono>} />
          <Row icon={BookOpenIcon} label="Instructions">
            <Button variant="ghost" size="xs" isDisabled={added} aria-label={added ? "Instructions added" : "Add instructions"} onPress={() => { setAdded(true); toast.success("Instructions file added"); }}><StableLabel text={added ? "Added" : "Add"} options={["Add", "Added"]} /></Button>
          </Row>
          <Row icon={BrainIcon} label="Memory"><span className="text-body-sm text-fg-secondary">On</span></Row>
          <SwitchRow icon={SmartphoneIcon} label="Phone access" description="Follow and steer this session from your phone" isSelected={phone} onChange={setPhone} />
        </Rows>
      </Group>
      <Group title="Room left">
        <div className="px-4 py-3"><Meter label="Used so far" showValue value={fresh ? 2 : 32} hint={fresh ? "This session has just started" : "About a third of what this session can hold"} /></div>
      </Group>
      <Group title="Connectors" action={<Chip key={String(fixed)} variant="compact" color={fixed ? "lime" : "yellow"} className="animate-reveal">{fixed ? "All connected" : "2 to reconnect"}</Chip>}>
        <Rows>
          {["Hosting panel", "Team notes"].map((name) => (
            <Row key={name} label={<span className="flex items-center gap-2"><StatusDot color={fixed ? "green" : "yellow"} />{name}</span>}>
              <span className="flex min-h-6 items-center">
                {fixed
                  ? <span className="flex animate-reveal items-center gap-1 text-body-sm text-fg-secondary"><AnimatedTick className="size-4 text-status-success-fg" />Connected</span>
                  : <Button variant="ghost" size="xs" aria-label={`Reconnect ${name}`} onPress={() => { setFixed(true); toast.success("Both connectors are signed in again"); }}>Reconnect</Button>}
              </span>
            </Row>
          ))}
        </Rows>
      </Group>
      {!fresh && (
        <>
          <Group title="Outputs">
            <Rows>
              <Row icon={CodeIcon} label={<Mono>pricing.tsx</Mono>}><span className="text-caption text-fg-secondary">2m ago</span></Row>
              <Row icon={FileTextIcon} label={<Mono>plans.ts</Mono>}><span className="text-caption text-fg-secondary">2m ago</span></Row>
              <Row icon={ImageIcon} label={<Mono>pricing-dark.png</Mono>}><span className="text-caption text-fg-secondary">1m ago</span></Row>
            </Rows>
          </Group>
          <Group
            title="Changes"
            footer={<><span className="text-caption text-fg-secondary">Not pushed yet</span><Button size="xs" leadingIcon={GitPullRequestIcon} onPress={() => toast.info("Pull requests are not part of this demo")}>Create pull request</Button></>}
          >
            <Rows>
              {[["3 files changed", "+128", "-34"], ["pricing.tsx", "+96", "-30"], ["plans.ts", "+28", "-0"], ["pricing.test.tsx", "+4", "-4"]].map(([file, add, del], i) => (
                <Row key={file} label={i === 0 ? file : <Mono>{file!}</Mono>}>
                  <span className="flex gap-2 font-mono text-caption tabular-nums"><span className="text-status-success-fg"><span className="sr-only">added </span>{add}</span><span className="text-status-danger-fg"><span className="sr-only">removed </span>{del}</span></span>
                </Row>
              ))}
            </Rows>
          </Group>
        </>
      )}
    </div>
  );
}

/** A view that does not exist: say so, and offer a way on. */
export function MissingView({ go }: { go: (view: View) => void }) {
  return (
    <Screen title="Not found" heading={false}>
      <div role="status" className="flex h-full items-center justify-center p-6">
        <EmptyState headingLevel={2} title="That session is not here" description="It may have been deleted, or the link is wrong." actions={<Button onPress={() => go("new")}>Start a new session</Button>} />
      </div>
    </Screen>
  );
}

/** One session: the conversation in the middle, what it is working with on the right. */
export function SessionView({ sessionId, first }: { sessionId?: string; first?: { text: string; folder: string } }) {
  const session = sessionId ? findSession(sessionId) : undefined;
  const project = session ? findProject(session.project) : undefined;
  const fresh = !session;
  const title = session?.title ?? (first && first.text.length > 48 ? `${first.text.slice(0, 48)}…` : first?.text) ?? "New session";
  const wide = useWide("(min-width: 1280px)");
  const [panel, setPanel] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [extra, setExtra] = useState<ChatMessageData[]>(first ? [{ id: "first", role: "user", content: first.text }] : []);
  const [busy, setBusy] = useState(Boolean(first));
  const timer = useRef(0);
  const end = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLDivElement>(null);
  const pricing = sessionId === "harbor-1";
  const folder = first?.folder ?? FOLDERS.find((f) => project && f.id.startsWith(project.id.slice(0, 4)))?.path ?? `~/work/${project?.id ?? "new"}`;
  const branch = pricing ? "feat/pricing-switch" : fresh ? "main" : `work/${sessionId}`;

  const reply = (text = CANNED) => {
    setBusy(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setExtra((list) => [...list, { id: `a${list.length}`, role: "assistant", content: text }]);
      setBusy(false);
    }, 2400);
  };
  const say = (text: string) => { setExtra((list) => [...list, { id: `u${list.length}`, role: "user", content: text }]); reply(); };
  useEffect(() => {
    if (first) reply("I read through the folder and I have a plan. I will start with the smallest change that shows the idea, then check it in light and dark before I show you.");
    return () => window.clearTimeout(timer.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (extra.length > (first ? 1 : 0) || (busy && !first)) end.current?.scrollIntoView({ block: "end", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [extra.length, busy]); // eslint-disable-line react-hooks/exhaustive-deps

  const side = <SidePanel project={project?.name} folder={folder} branch={branch} fresh={fresh} />;
  const open = wide ? panel : drawer;
  return (
    <Screen
      title={title}
      scroll={false}
      meta={project && <Chip variant="compact" color="gray" className="hidden max-w-40 truncate sm:inline-block" title={project.name}>{project.name}</Chip>}
      actions={
        <>
          <span className="hidden sm:flex"><CopyButton icon={ShareIcon} label="Share" copiedLabel="Link copied" variant="ghost" value={() => location.href} /></span>
          <span className="flex sm:hidden"><CopyButton icon={ShareIcon} label="Share" copiedLabel="Link copied" variant="ghost" iconOnly value={() => location.href} /></span>
          <IconButton variant="ghost" size="sm" icon={open ? SidebarRightCloseIcon : SidebarRightOpenIcon} aria-label={open ? "Hide details" : "Show details"} tooltip={open ? "Hide details" : "Show details"} aria-expanded={open} onClick={() => (wide ? setPanel((p) => !p) : setDrawer(true))} />
        </>
      }
    >
      <div className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div role="log" aria-label="Conversation" className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6">
              {pricing && (
                <>
                  <ChatMessage message={{ id: "u0", role: "user", content: "The pricing section is hard to scan. Make the plans easier to compare and add a yearly option." }} />
                  <StepList steps={PRICING_STEPS} title="Finished 4 steps" time="1m 42s" />
                  <ChatMessage avatar={<Mark />} message={{ id: "a0", role: "assistant", content: PRICING_REPLY }} />
                  <div className="flex flex-col gap-3 sm:ps-10">
                    <Preview />
                    <div className="flex flex-wrap gap-2">
                      <FileTile icon={CodeIcon} tone="blue" name="pricing.tsx" meta="Changed, 96 lines added" />
                      <FileTile icon={FileTextIcon} tone="lime" name="plans.ts" meta="New file" />
                    </div>
                    <Question onAnswer={say} />
                  </div>
                </>
              )}
              {session && !pricing && (
                <>
                  <ChatMessage message={{ id: "u0", role: "user", content: `Where did we get to with "${session.title}"?` }} />
                  <StepList steps={["Read the last session's notes", "Checked what changed since then"]} title="Finished 2 steps" time="24s" />
                  <ChatMessage
                    avatar={<Mark />}
                    message={{ id: "a0", role: "assistant", content: `Here is where **${session.title}** stands.\n\n- **Done:** the first version is built and checked in light and dark.\n- **Waiting on you:** two wording choices, listed in the notes.\n- **Next:** the phone layout, then a last pass before it ships.\n\nSay "go" and I will carry on with the phone layout.` }}
                  />
                </>
              )}
              {extra.map((message) => (
                <div key={message.id} className="animate-reveal"><ChatMessage avatar={message.role === "assistant" ? <Mark /> : undefined} message={message} /></div>
              ))}
              {busy && <div className="animate-reveal sm:ps-10"><AgentThinking label="Working" showTimer={false} /></div>}
              <div ref={end} />
            </div>
          </div>
          <div ref={composer} className="mx-auto w-full max-w-3xl px-4 pb-4">
            <ComposerPanel
              models={MODELS}
              modes={MODES}
              isBusy={busy}
              onStop={() => { window.clearTimeout(timer.current); setBusy(false); requestAnimationFrame(() => composer.current?.querySelector("textarea")?.focus()); }}
              placeholder="Reply, or ask for a change"
              onSubmit={({ text }) => say(text)}
            />
          </div>
        </div>
        <aside
          aria-label="Session details"
          inert={!panel}
          className={cx("hidden shrink-0 overflow-hidden border-line transition-[width,opacity] xl:block", MOVE, panel ? "w-88 border-s opacity-100" : "w-0 opacity-0")}
        >
          <div className="h-full w-88 overflow-y-auto p-3">{wide && side}</div>
        </aside>
      </div>
      <Drawer placement="end" size="sm" isOpen={drawer && !wide} onOpenChange={setDrawer}>
        <Dialog title="Session details" bodyClassName="bg-canvas">{side}</Dialog>
      </Drawer>
    </Screen>
  );
}
