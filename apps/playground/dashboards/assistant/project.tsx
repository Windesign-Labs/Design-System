import { useEffect, useRef, useState } from "react";
import {
  ArrowRightIcon, BookOpenIcon, BrainIcon, FileTextIcon, ImageIcon, LayersIcon, PlusIcon, SendIcon, TableIcon, UploadIcon,
  AgentThinking, AutoSize, Button, ChatMessage, Chip, ComposerPanel, IconButton, Input, Tab, TabList, TabPanel, Tabs, Textarea, toast,
} from "@agenticuix/react";
import type { ChatMessageData } from "@agenticuix/react";
import { MODELS, findProject } from "./data";
import type { Session } from "./data";
import { MODES } from "./home";
import { FileTile, Group, Row, Rows, Screen, Tile } from "./parts";
import { Mark, StepList } from "./session";
import type { View } from "./shell";

const CHAT: ChatMessageData[] = [
  { id: "c1", role: "user", content: "Customers say the pricing page is hard to compare. Their notes are attached. Can you fix it this week?" },
  { id: "c2", role: "assistant", content: "Yes. I started a session for it and I am reading the notes now. I will post a plan there before I change anything." },
  { id: "c3", role: "user", content: "Keep our colours, and show me light and dark before it goes live." },
  { id: "c4", role: "assistant", content: "Will do. You will get both themes and the phone layout to look at, and nothing ships until you say so." },
];

/** One session inside a project: what it did, where it is, and a way to nudge it. */
function SessionCard({ session, index, go }: { session: Session; index: number; go: (view: View) => void }) {
  const working = index === 0;
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  const send = () => {
    if (!note.trim()) return;
    setNote("");
    setSent(true);
    toast.success("Note sent to the session");
  };
  return (
    <Group
      title={session.title}
      action={working ? <Chip variant="compact" color="blue">Working</Chip> : <Chip variant="compact" color="lime">Done</Chip>}
      footer={
        <>
          <Chip variant="compact" color="gray"><span className="flex items-center gap-1"><LayersIcon aria-hidden className="size-3" />{working ? "2 artifacts" : "1 artifact"}</span></Chip>
          <Button variant="ghost" size="xs" trailingIcon={ArrowRightIcon} aria-label={`Open the session ${session.title}`} onPress={() => go(`s:${session.id}`)}>Open session</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4 p-4">
        <StepList plain steps={working ? ["Read the customer notes", "Rebuilt the plan cards on one grid", "Added a monthly and yearly switch"] : ["Read the brief", "Built it and checked it"]} title={working ? "3 of 5 steps done" : "All steps done"} time={working ? "12m" : "38m"} />
        <p className="text-body-md text-pretty text-fg">
          {working
            ? "The new layout is in place. Next is the phone layout, then a check in light and dark."
            : "Finished and waiting for your review. The link and a short summary are in the session."}
        </p>
        <div className="flex flex-wrap gap-2">
          <FileTile icon={ImageIcon} tone="purple" name={working ? "pricing-dark.png" : "final.png"} meta="Screenshot" />
          {working && <FileTile icon={FileTextIcon} tone="blue" name="Pricing plan" meta="Doc, 2 pages" />}
        </div>
        {working && <div key={String(sent)} className="animate-reveal"><AgentThinking label={sent ? "Working with your note" : "Working"} showTimer={false} /></div>}
        <form className="flex items-end gap-2" onSubmit={(event) => { event.preventDefault(); send(); }}>
          <Input label="Send it a note" aria-label={`Send a note to the session ${session.title}`} placeholder="For example: keep the old prices" value={note} onChange={setNote} className="min-w-0 flex-1" />
          <IconButton type="submit" variant="secondary" icon={SendIcon} aria-label={`Send the note to ${session.title}`} tooltip="Send note" disabled={!note.trim()} />
        </form>
      </div>
    </Group>
  );
}

/** A project: its chat on the left, the sessions doing the work on the right. */
export function ProjectView({ projectId, go }: { projectId: string; go: (view: View) => void }) {
  const project = findProject(projectId)!;
  const [messages, setMessages] = useState(CHAT);
  const [busy, setBusy] = useState(false);
  const [rules, setRules] = useState("Reply in short, plain sentences. Keep our colours. Ask before anything is published.");
  const timer = useRef(0);
  const composer = useRef<HTMLDivElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const say = (text: string) => {
    setMessages((list) => [...list, { id: `u${list.length}`, role: "user", content: text }]);
    setBusy(true);
    timer.current = window.setTimeout(() => {
      setMessages((list) => [...list, { id: `a${list.length}`, role: "assistant", content: "Noted. I passed that to the session that is working on it and will tell you when there is something to look at." }]);
      setBusy(false);
    }, 2200);
  };
  return (
    <Screen
      title={project.name}
      meta={<Chip variant="compact" color="gray" className="hidden sm:inline-flex">Project</Chip>}
      actions={<Button variant="secondary" size="sm" leadingIcon={PlusIcon} onPress={() => go("new")}>New session</Button>}
    >
      <div className="mx-auto grid w-full max-w-7xl gap-4 p-4 lg:grid-cols-2 lg:p-6">
        <Group
          title={<span className="flex items-center gap-2.5"><Tile icon={project.icon} tone={project.tone} size="sm" />Project chat</span>}
          className="self-start"
          panelClassName="flex flex-col"
        >
          <AutoSize axis="height">
            <div role="log" aria-label="Project chat" className="flex flex-col gap-5 p-4">
              {messages.map((message, i) => (
                <div key={message.id} className={i >= CHAT.length ? "animate-reveal" : undefined}>
                  <ChatMessage avatar={message.role === "assistant" ? <Mark /> : undefined} message={message} />
                  {message.id === "c1" && <div className="mt-2 flex justify-end"><FileTile icon={FileTextIcon} tone="rose" name="customer-notes.pdf" meta="PDF, 4 pages" /></div>}
                </div>
              ))}
              {busy && <div className="animate-reveal ps-10"><AgentThinking label="Thinking" showTimer={false} /></div>}
            </div>
          </AutoSize>
          <div ref={composer} className="border-t border-line p-3">
            <ComposerPanel models={MODELS} modes={MODES} isBusy={busy} onStop={() => { window.clearTimeout(timer.current); setBusy(false); requestAnimationFrame(() => composer.current?.querySelector("textarea")?.focus()); }} placeholder="Message the project" onSubmit={({ text }) => say(text)} className="shadow-none" />
          </div>
        </Group>

        <Tabs defaultSelectedKey="sessions" className="min-w-0">
          <TabList aria-label="Project">
            <Tab id="sessions" count={project.sessions.length}>Sessions</Tab>
            <Tab id="context">Context</Tab>
          </TabList>
          <TabPanel id="sessions" className="flex animate-reveal flex-col gap-4">
            {project.sessions.map((session, i) => <SessionCard key={session.id} session={session} index={i} go={go} />)}
          </TabPanel>
          <TabPanel id="context" className="flex animate-reveal flex-col gap-4">
            <Group title="Instructions" description="Followed by every session in this project">
              <div className="p-4"><Textarea aria-label="Project instructions" rows={4} value={rules} onChange={setRules} /></div>
            </Group>
            <Group title="Files" action={<Button variant="ghost" size="sm" leadingIcon={UploadIcon} onPress={() => toast.info("Uploads are not part of this demo")}>Add files</Button>}>
              <Rows>
                <Row icon={BookOpenIcon} label="Brand guide.pdf" description="Added 3 days ago" />
                <Row icon={TableIcon} label="Price list.csv" description="Added 3 days ago" />
                <Row icon={FileTextIcon} label="customer-notes.pdf" description="Added today" />
              </Rows>
            </Group>
            <Group title="Memory">
              <Rows>
                <Row icon={BrainIcon} label="What this project remembers" description="4 notes: the live address, how to publish, the review order and your writing style">
                  <Button variant="ghost" size="sm" aria-label="View what this project remembers" onPress={() => toast.info("Memory notes are not part of this demo")}>View</Button>
                </Row>
              </Rows>
            </Group>
          </TabPanel>
        </Tabs>
      </div>
    </Screen>
  );
}
