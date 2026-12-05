import { useState } from "react";
import {
  RiAlignCenter, RiAlignLeft, RiAlignRight, RiBold, RiCalendarLine, RiDeleteBinLine, RiFileCopyLine, RiFileTextLine, RiCodeSSlashLine, RiChat3Line,
  RiItalic, RiLayoutGridLine, RiLinkM, RiListUnordered, RiPencilLine, RiReplyLine, RiSparkling2Line, RiUnderline,
} from "@remixicon/react";
import {
  AgentInbox, AgentSearch, AlertDialog, Banner, BriefForm, CommentThread, ContextMenu, ContextMenuArea, IconButton, Menu, MenuItem, MenuSection, MenuSeparator,
  PersonCard, ProfileMenu, SegmentedControl, SegmentedControlItem, SpendLimit, StreamingReply, SubmenuTrigger, Tooltip, TooltipTrigger,
  type BannerTone, type InboxItem, type Person, type ThemeChoice,
} from "@windesign-ds/react";
import { Stage, useReplayClock } from "./agent-demos";

/* Sample data only: made-up people, projects and numbers. */

const SAM: Person = { name: "Sam Rivera", initials: "SR", color: "blue", role: "Product designer", doing: "Editing the pricing page", online: true };
const LEE: Person = { name: "Lee Park", initials: "LP", color: "pink", role: "Engineer", doing: "Reviewing a pull request", online: true };
const ROBIN: Person = { name: "Robin Shah", initials: "RS", color: "lime", role: "Marketing", doing: "Away until 2 PM" };
const AGENT: Person = { name: "Design agent", initials: "DA", color: "neutral", agent: true, role: "Agent", doing: "Checking contrast on 12 screens", step: "Step 3 of 5 · Reading the tokens" };

/* ── Form ── */

export function BriefFormDemo() {
  const [run, setRun] = useState(0);
  return (
    <Stage onReplay={() => setRun((r) => r + 1)} minHeight={560}>
      <BriefForm
        key={run}
        className="w-full max-w-lg"
        fields={[
          { id: "name", label: "Project name", required: true, placeholder: "e.g. Spring launch" },
          { id: "goal", label: "Goal", kind: "textarea", required: true, placeholder: "What should this project achieve?" },
          { id: "audience", label: "Audience", kind: "select", options: ["New visitors", "Current customers", "Partners"], required: true },
          { id: "deadline", label: "Deadline", placeholder: "e.g. 14 March" },
        ]}
        onDraft={() => ({
          name: "Pricing page refresh",
          goal: "Make the three plans easier to compare and lift trial starts from the pricing page by a fifth.",
          audience: "New visitors",
          deadline: "14 March",
        })}
      />
    </Stage>
  );
}

/* ── Comments ── */

export function CommentsDemo() {
  const [run, setRun] = useState(0);
  return (
    <Stage onReplay={() => setRun((r) => r + 1)} minHeight={460} className="items-start">
      <CommentThread
        key={run}
        className="w-full max-w-md"
        pin={3}
        title="Hero headline"
        me={SAM}
        comments={[
          { id: "c1", author: LEE, body: "The headline wraps to three lines on phones. Can we make it shorter?", time: "10:12", agrees: 2 },
          { id: "c2", author: ROBIN, body: "Agree. Something under 40 characters would fit.", time: "10:20" },
        ]}
        agent={{
          person: AGENT,
          reply: () => ({ body: "Here are two shorter options: “Plans that grow with you” (24 characters) and “Pick a plan, change it any time” (31).", actions: ["Use the first", "Try more"] }),
        }}
      />
    </Stage>
  );
}

/* ── Search input ── */

const DOCS = [
  { id: "d1", title: "Pricing page brief", meta: "Docs", scope: "docs" },
  { id: "d2", title: "Plan comparison table", meta: "Docs", scope: "docs" },
  { id: "d3", title: "Pricing experiment results", meta: "Sheets", scope: "sheets" },
  { id: "d4", title: "#pricing channel: launch thread", meta: "Chat", scope: "chat" },
  { id: "d5", title: "Fix the plan toggle on mobile", meta: "Code", scope: "code" },
];

export function SearchInputDemo() {
  return (
    <Stage minHeight={460} className="items-start">
      <AgentSearch
        className="max-w-lg"
        recents={["pricing experiment", "launch checklist", "brand colours"]}
        scopes={[
          { id: "docs", label: "Docs", icon: RiFileTextLine },
          { id: "sheets", label: "Sheets", icon: RiLayoutGridLine },
          { id: "chat", label: "Chat", icon: RiChat3Line },
          { id: "code", label: "Code", icon: RiCodeSSlashLine },
        ]}
        search={(q, scopes) => {
          const hits = DOCS.filter((d) => d.title.toLowerCase().includes(q.toLowerCase().replace(/@\w*/g, "").trim()) && (!scopes.length || scopes.includes(d.scope)));
          const groups = [...new Set(hits.map((h) => h.meta))].map((m) => ({ title: m, items: hits.filter((h) => h.meta === m) }));
          return { groups, answer: hits.length ? `${hits.length} ${hits.length === 1 ? "match" : "matches"}. The pricing brief sets the goal: lift trial starts by a fifth.` : undefined };
        }}
      />
    </Stage>
  );
}

/* ── Tooltip ── */

export function TooltipDemo() {
  const tools = [
    { label: "Bold", key: "⌘B", icon: RiBold },
    { label: "Italic", key: "⌘I", icon: RiItalic },
    { label: "Underline", key: "⌘U", icon: RiUnderline },
    { label: "Link", key: "⌘K", icon: RiLinkM },
    { label: "List", key: "⌘⇧8", icon: RiListUnordered },
  ];
  return (
    <Stage minHeight={300}>
      <div className="flex flex-col items-center gap-8">
        <div role="toolbar" aria-label="Formatting" className="flex items-center gap-0.5 rounded-panel border border-line bg-surface p-1 shadow-raised">
          {tools.map((t) => (
            <TooltipTrigger key={t.label} delay={700}>
              <IconButton variant="ghost" size="sm" icon={t.icon} aria-label={t.label} />
              <Tooltip>{t.label} <span className="ms-1 text-fg-tertiary">{t.key}</span></Tooltip>
            </TooltipTrigger>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-caption text-fg-tertiary">On this page</span>
          <div className="flex -space-x-1.5">
            {[SAM, LEE, ROBIN, AGENT].map((p) => <PersonCard key={p.name} person={p} />)}
          </div>
        </div>
        <p className="max-w-xs text-center text-caption text-fg-tertiary">Rest on one button: the label shows after a pause, then follows you across the rest without waiting.</p>
      </div>
    </Stage>
  );
}

/* ── Banner ── */

export function BannerDemo() {
  const [tone, setTone] = useState<BannerTone>("accent");
  const copy: Record<BannerTone, { eyebrow: string; title: string; text: string; action: string }> = {
    accent: { eyebrow: "New", title: "Agents can now plan before they act", text: "Turn on plan mode to review every step before it runs.", action: "Try plan mode" },
    violet: { eyebrow: "Beta", title: "Voice notes in the composer", text: "Dictate a request and the agent tidies it into a brief.", action: "Join the beta" },
    green: { eyebrow: "Done", title: "Your workspace is ready", text: "Three sources are connected and indexed.", action: "Open the workspace" },
    warning: { eyebrow: "Heads up", title: "You're close to this month's limit", text: "At this pace runs will pause on the 24th.", action: "Raise the limit" },
  };
  const c = copy[tone];
  return (
    <Stage minHeight={340}>
      <div className="flex w-full max-w-2xl flex-col gap-4">
        <SegmentedControl aria-label="Tone" selectedKeys={[tone]} onSelectionChange={(k) => setTone(([...k][0] as BannerTone) ?? "accent")} className="self-start">
          <SegmentedControlItem id="accent">News</SegmentedControlItem>
          <SegmentedControlItem id="violet">Beta</SegmentedControlItem>
          <SegmentedControlItem id="green">Done</SegmentedControlItem>
          <SegmentedControlItem id="warning">Alert</SegmentedControlItem>
        </SegmentedControl>
        <Banner key={tone} tone={tone} eyebrow={c.eyebrow} title={c.title} action={{ label: c.action }} link={{ label: "Learn more", href: "#/components/banner" }}>{c.text}</Banner>
      </div>
    </Stage>
  );
}

/* ── Notifications ── */

const INBOX: (InboxItem & { at: number })[] = [
  { at: 2600, id: "n5", kind: "agent", from: AGENT, title: "finished the contrast check", body: "2 screens need a darker label colour.", time: "now", unread: true },
  { at: 1200, id: "n4", kind: "mention", from: LEE, title: "mentioned you in Hero headline", body: "@Sam can we make it shorter?", time: "1m", unread: true },
  { at: 0, id: "n3", kind: "agent", from: AGENT, title: "needs your approval to send the report", time: "12m", unread: true },
  { at: 0, id: "n2", kind: "mention", from: ROBIN, title: "replied to your comment", body: "Under 40 characters would fit.", time: "1h" },
  { at: 0, id: "n1", kind: "system", from: { name: "Workspace", initials: "W" }, title: "3 sources finished indexing", time: "3h" },
];

export function NotificationsDemo() {
  const { t, replay } = useReplayClock(3200, 200);
  const [run, setRun] = useState(0);
  const items = INBOX.filter((i) => i.at <= t).map(({ at, ...i }) => i);
  return (
    <Stage onReplay={() => { setRun((r) => r + 1); replay(); }} minHeight={500} className="items-start">
      <AgentInbox key={run} items={items} className="w-full max-w-md" />
    </Stage>
  );
}

/* ── Profile menu ── */

export function ProfileMenuDemo() {
  const [ws, setWs] = useState("acme");
  const [theme, setTheme] = useState<ThemeChoice>("system");
  return (
    <Stage minHeight={300} className="items-start">
      <div className="w-64 rounded-panel border border-line bg-surface p-1.5 shadow-raised">
        <ProfileMenu
          className="w-full"
          user={{ name: "Sam Rivera", email: "sam@northwind.test", initials: "SR", color: "blue" }}
          workspaces={[{ id: "acme", name: "Northwind" }, { id: "side", name: "Side projects" }]}
          workspace={ws}
          onWorkspaceChange={setWs}
          theme={theme}
          onThemeChange={setTheme}
        />
      </div>
    </Stage>
  );
}

/* ── Context menu ── */

const MESSAGE = "We moved the launch to 14 March so the pricing page and the onboarding emails can ship together. Design sign-off is on the 7th, and the agent will draft the announcement once the copy is final.";
const SUMMARY: Record<string, string> = {
  explain: "The launch moved a week so two pieces ship at once; design signs off on the 7th.",
  summarise: "Launch moves to 14 March. Sign-off on the 7th. Announcement drafted after final copy.",
  shorter: "Launch moved to 14 March so pricing and onboarding ship together.",
};

export function ContextMenuDemo() {
  const [pinned, setPinned] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [ask, setAsk] = useState<string | null>(null);
  return (
    <Stage onReplay={() => { setDeleted(false); setAsk(null); setPinned(false); }} minHeight={380} className="items-start">
      <div className="flex w-full max-w-lg flex-col gap-3">
        {deleted ? (
          <p className="animate-reveal rounded-panel border border-dashed border-line p-4 text-body-sm text-fg-tertiary">Message deleted.</p>
        ) : (
          <ContextMenu>
            <ContextMenuArea aria-label="Message from Lee Park. Right-click, long-press or Shift+F10 for actions." className="rounded-panel border border-line bg-surface p-4 shadow-raised">
              <div className="mb-1.5 flex items-center gap-2 text-caption text-fg-tertiary">
                <span className="text-body-sm-strong text-fg">Lee Park</span>10:24{pinned && <span className="animate-reveal text-accent-600">· Pinned</span>}
              </div>
              <p className="text-body-sm text-fg-secondary">{MESSAGE}</p>
              <p className="mt-2 text-caption text-fg-tertiary">Right-click, long-press, or focus and press Shift+F10.</p>
            </ContextMenuArea>
            <Menu
              onAction={(k) => {
                if (k === "delete") setConfirm(true);
                if (k === "explain" || k === "summarise" || k === "shorter") setAsk(String(k));
              }}
            >
              <MenuItem id="reply" icon={RiReplyLine} shortcut="R">Reply</MenuItem>
              <MenuItem id="copy" icon={RiFileCopyLine} shortcut="⌘C">Copy text</MenuItem>
              <MenuItem id="edit" icon={RiPencilLine} shortcut="E">Edit</MenuItem>
              <SubmenuTrigger>
                <MenuItem id="ask" icon={RiSparkling2Line}>Ask the agent</MenuItem>
                <Menu onAction={(k) => setAsk(String(k))}>
                  <MenuItem id="explain">Explain</MenuItem>
                  <MenuItem id="summarise">Summarise</MenuItem>
                  <MenuItem id="shorter">Rewrite shorter</MenuItem>
                </Menu>
              </SubmenuTrigger>
              <MenuSeparator />
              <MenuSection aria-label="Options" selectionMode="multiple" selectedKeys={pinned ? ["pin"] : []} onSelectionChange={(k) => setPinned([...k].includes("pin"))}>
                <MenuItem id="pin">Pin to channel</MenuItem>
              </MenuSection>
              <MenuSeparator />
              <MenuItem id="delete" icon={RiDeleteBinLine} variant="danger" shortcut="⌫">Delete</MenuItem>
            </Menu>
          </ContextMenu>
        )}
        {ask && !deleted && (
          <div key={ask} className="flex animate-reveal gap-2.5 rounded-panel bg-accent-600/6 p-3">
            <RiSparkling2Line className="mt-0.5 size-4 shrink-0 text-accent-600" aria-hidden />
            <StreamingReply text={SUMMARY[ask]!} unit="word" speed={1} bare className="[&>p]:text-body-sm" />
          </div>
        )}
        <AlertDialog isOpen={confirm} onOpenChange={setConfirm} variant="danger" title="Delete this message?" primaryActionLabel="Delete" onPrimaryAction={() => setDeleted(true)}>
          It will be removed for everyone in the channel.
        </AlertDialog>
      </div>
    </Stage>
  );
}

/* ── Set limit ── */

export function SetLimitDemo() {
  const [cap, setCap] = useState(400);
  return (
    <Stage onReplay={() => setCap(400)} minHeight={360}>
      <SpendLimit className="w-full max-w-lg" spent={212} day={14} daysInMonth={31} cap={cap} onCapChange={setCap} step={10} />
    </Stage>
  );
}

/* ── Segmented control ── */

export function SegmentedDemo() {
  const [view, setView] = useState("week");
  const [align, setAlign] = useState("left");
  return (
    <Stage minHeight={260}>
      <div className="flex flex-col items-center gap-5">
        <SegmentedControl aria-label="View" selectedKeys={[view]} onSelectionChange={(k) => setView(String([...k][0] ?? view))}>
          <SegmentedControlItem id="day">Day</SegmentedControlItem>
          <SegmentedControlItem id="week">Week</SegmentedControlItem>
          <SegmentedControlItem id="month">Month</SegmentedControlItem>
          <SegmentedControlItem id="agenda" icon={RiCalendarLine}>Agenda</SegmentedControlItem>
        </SegmentedControl>
        <SegmentedControl aria-label="Alignment" selectedKeys={[align]} onSelectionChange={(k) => setAlign(String([...k][0] ?? align))}>
          <SegmentedControlItem id="left" icon={RiAlignLeft} tooltip="Align left" />
          <SegmentedControlItem id="center" icon={RiAlignCenter} tooltip="Align centre" />
          <SegmentedControlItem id="right" icon={RiAlignRight} tooltip="Align right" />
        </SegmentedControl>
      </div>
    </Stage>
  );
}

