import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  GitBranchIcon, ImagesIcon, CodeIcon, SparklesIcon, ThumbDownIcon, ThumbUpIcon,
  AgentThinking, Button, ChatMessage, Chip, CodePanel, CopyButton, ComposerPanel, Dialog, Drawer, GeneratedImage, IconButton, Tab, TabList, TabPanel, Tabs, cx, toast, useChatSession,
} from "@agenticuix/react";
import type { ChatMessageData, ChatRespond } from "@agenticuix/react";
import { CHATS, NEW_REPLY, STARTERS } from "./chat-data";
import type { ChatSpec, Panel, Widget } from "./chat-data";
import { Compare, Picture, Places, Single } from "./chat-widgets";
import { USER, VIEWS } from "./data";
import type { ViewId } from "./data";
import { PageActions } from "./kit";
import { Tile, useWide } from "./parts";

/* A chat with the workspace agent. Each saved chat opens on a question and its answer;
   anything typed after that gets one honest canned reply, a word at a time. */

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => { clearTimeout(timer); reject(new DOMException("Aborted", "AbortError")); });
  });
const canned = (reply: string): ChatRespond =>
  async function* (_history, signal) {
    await wait(900, signal);
    for (const word of reply.split(/(?<=\s)/)) {
      await wait(26, signal);
      yield word;
    }
  };

const MODES = [{ id: "ask", label: "Ask first" }, { id: "auto", label: "Make changes" }, { id: "plan", label: "Plan only" }];
const AVATAR = <Tile icon={SparklesIcon} series={4} size="sm" />;

/* ------------------------------------------------------------------ panel */

function Gallery({ panel }: { panel: Extract<Panel, { kind: "gallery" }> }) {
  const [style, setStyle] = useState(panel.styles[0]!.name);
  const aspects = ["3:2", "2:3", "1:1", "2:3", "3:2", "1:1"] as const;
  return (
    <Tabs defaultSelectedKey="gallery" className="flex min-h-0 flex-1 flex-col gap-3">
      <TabList aria-label="Pictures and styles">
        <Tab id="gallery" count={panel.prompts.length}>Gallery</Tab>
        <Tab id="styles">Styles</Tab>
      </TabList>
      <TabPanel id="gallery" className="min-h-0 flex-1 animate-reveal overflow-y-auto outline-none">
        <ul className="columns-2 gap-2">
          {panel.prompts.map((prompt, i) => (
            <li key={prompt} className="mb-2 break-inside-avoid">
              <GeneratedImage prompt={`${prompt}, ${style}`} aspect={aspects[i % aspects.length]} />
              <span className="sr-only">{prompt}</span>
            </li>
          ))}
        </ul>
      </TabPanel>
      <TabPanel id="styles" className="min-h-0 flex-1 animate-reveal overflow-y-auto outline-none">
        <ul className="flex flex-col">
          {panel.styles.map((s, i) => (
            <li key={s.name} className={cx("flex items-center gap-3 border-line py-3", i > 0 && "border-t")}>
              <Picture name={s.name} className="size-12" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-body-sm-strong text-fg">{s.name}</span>
                <span className="truncate text-caption text-fg-tertiary">{s.note}</span>
              </span>
              {style === s.name ? <Chip variant="compact" color="blue">In use</Chip> : <Button variant="secondary" size="xs" aria-label={`Use the ${s.name} style`} onPress={() => { setStyle(s.name); toast.success(`Gallery redrawn in ${s.name}`); }}>Use</Button>}
            </li>
          ))}
        </ul>
      </TabPanel>
    </Tabs>
  );
}

function Side({ panel, onClose }: { panel: Panel; onClose?: () => void }) {
  if (panel.kind === "code") return <CodePanel files={panel.files} onClose={onClose} className="h-full min-h-0" />;
  return <Gallery panel={panel} />;
}

/* ------------------------------------------------------------------ thread */

function Shown({ widget, onAsk }: { widget: Widget; onAsk: (text: string) => void }) {
  if (widget.kind === "places") { const { kind: _kind, ...props } = widget; return <Places {...props} />; }
  if (widget.kind === "compare") return <Compare label={widget.label} items={widget.items} />;
  if (widget.kind === "single") return <Single detail={widget.detail} onOther={(p) => onAsk(`Tell me about ${p.name} instead`)} />;
  return (
    <figure className="flex max-w-xl flex-col gap-2">
      <figcaption className="flex items-center gap-2 text-body-sm-strong text-fg"><ImagesIcon aria-hidden className="size-4 text-icon-secondary" />Image generated</figcaption>
      <GeneratedImage prompt={widget.prompt} aspect="16:9" />
      <div className="flex items-center gap-1">
        <IconButton variant="ghost" size="sm" icon={ThumbUpIcon} aria-label="Good picture" tooltip="Good picture" onClick={() => toast.success("Thanks, noted")} />
        <IconButton variant="ghost" size="sm" icon={ThumbDownIcon} aria-label="Not what I wanted" tooltip="Not what I wanted" onClick={() => toast.success("Thanks, noted")} />
      </div>
    </figure>
  );
}

const say = (id: string, role: ChatMessageData["role"], content: string): ChatMessageData => ({ id, role, content });

function Thread({ title, spec }: { title: string; spec: ChatSpec | null }) {
  const start = spec ? [say("ask", "user", spec.ask), say("answer", "assistant", spec.answer)] : [];
  const { messages, status, send, stop } = useChatSession({ respond: canned(spec?.reply ?? NEW_REPLY), initialMessages: start });
  const wide = useWide("(min-width: 1280px)");
  const [open, setOpen] = useState(true);
  const [sheet, setSheet] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const grown = messages.length > start.length || status !== "idle";
  useEffect(() => {
    if (grown) end.current?.scrollIntoView({ block: "end", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [grown, messages, status]);

  const panel = spec?.panel;
  const PanelIcon = panel?.kind === "code" ? CodeIcon : ImagesIcon;
  const panelName = panel?.kind === "code" ? "code" : "gallery";
  const busy = status !== "idle";
  const empty = messages.length === 0 && !busy;
  const follow = spec?.follow ?? STARTERS;

  const chips = (
    <div className={cx("flex flex-wrap gap-2", empty && "justify-center")}>
      {follow.map((text) => <Button key={text} variant="secondary" size="sm" isDisabled={busy} onPress={() => send(text)}>{text}</Button>)}
    </div>
  );
  let body: ReactNode;
  if (empty) {
    body = (
      <div className="m-auto flex w-full max-w-2xl flex-col items-center gap-5 py-10 text-center">
        <Tile icon={SparklesIcon} series={4} />
        <div className="flex flex-col gap-1.5">
          <h2 className="text-title-lg-strong tracking-tight text-fg">What should we work on, {USER.first}?</h2>
          <p className="text-body-md text-pretty text-fg-secondary">Give the agent a job in your own words. It works with the projects, numbers and people in this workspace.</p>
        </div>
        {chips}
      </div>
    );
  } else {
    body = (
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 py-4">
        {messages.map((m, i) => (
          <div key={m.id} className="flex flex-col gap-4">
            <ChatMessage message={m} avatar={AVATAR} isStreaming={status === "streaming" && i === messages.length - 1 && m.role === "assistant"} onOpenCode={panel?.kind === "code" ? () => (wide ? setOpen(true) : setSheet(true)) : undefined} />
            {spec && m.id === "answer" && (spec.widget || spec.after) && (
              <div className="flex flex-col gap-4 sm:ps-11">
                {spec.widget && <Shown widget={spec.widget} onAsk={send} />}
                {spec.after && <p className="text-body-md text-pretty text-fg">{spec.after}</p>}
              </div>
            )}
            {m.role === "assistant" && !(busy && i === messages.length - 1) && (
              <div className="-mt-2 flex sm:ps-11"><CopyButton value={m.content} label="Copy reply" copiedLabel="Reply copied" iconOnly variant="ghost" /></div>
            )}
          </div>
        ))}
        {status === "thinking" && <div className="flex items-center gap-3">{AVATAR}<AgentThinking variant="wave" label="Thinking" /></div>}
        {!busy && <div className="sm:ps-11">{chips}</div>}
        <div ref={end} />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 gap-4">
      {panel && (
        <PageActions>
          <Button variant="secondary" size="sm" leadingIcon={PanelIcon} aria-pressed={wide ? open : sheet} onPress={() => (wide ? setOpen((o) => !o) : setSheet(true))}>{wide && open ? `Hide ${panelName}` : `Show ${panelName}`}</Button>
        </PageActions>
      )}
      <section aria-label={title} className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="scrollbar-thin -mx-2 flex min-h-0 flex-1 flex-col overflow-y-auto px-2" tabIndex={0} role="log" aria-label="Conversation">
          {body}
        </div>
        <div className={cx("mx-auto flex w-full flex-col gap-2", empty ? "max-w-2xl" : "max-w-4xl")}>
          <ComposerPanel modes={MODES} onSubmit={({ text }) => send(text)} isBusy={busy} onStop={stop} onAttach={(files) => toast.success(`${files.length === 1 ? files[0]!.name : `${files.length} files`} attached`, { description: "This is a sample, so nothing was uploaded." })} placeholder={spec ? "Ask a follow-up…" : "Describe the job…"} />
          <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-2 text-caption text-fg-tertiary">
            {panel?.kind === "code" && (
              <>
                <span className="flex items-center gap-1"><GitBranchIcon aria-hidden className="size-3.5" />{panel.branch}</span>
                <span className="tabular-nums">{panel.context}% of context used</span>
              </>
            )}
            <span>Sample chat. Replies are written in advance and every place and number is made up.</span>
          </p>
        </div>
      </section>
      {panel && wide && open && (
        <aside aria-label={panel.kind === "code" ? "Code" : "Gallery"} className="flex w-md shrink-0 animate-reveal flex-col pb-3 2xl:w-xl">
          <Side panel={panel} onClose={() => setOpen(false)} />
        </aside>
      )}
      {panel && (
        <Drawer placement="end" size="md" isOpen={sheet && !wide} onOpenChange={setSheet}>
          <Dialog title={panel.kind === "code" ? "Code" : "Gallery"} bodyClassName="flex min-h-0 flex-1 flex-col">
            <Side panel={panel} />
          </Dialog>
        </Drawer>
      )}
    </div>
  );
}

export function Chat({ view }: { view: ViewId; go: (id: ViewId) => void }) {
  return <Thread key={view} title={VIEWS[view].label} spec={CHATS[view] ?? null} />;
}
