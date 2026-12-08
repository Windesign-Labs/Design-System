import { useState } from "react";
import {
  BookOpenIcon, FolderIcon, FolderOpenIcon, GitBranchIcon,
  Button, ComposerPanel, Expand, RadioCard, RadioGroup, Select, SelectItem, StableLabel, toast,
} from "@agenticuix/react";
import { MODELS, USER } from "./data";
import { Group, Row, Rows, Screen, SwitchRow, Tile } from "./parts";
import type { Mode } from "./shell";

export const FOLDERS = [
  { id: "harbor-site", path: "~/work/harbor-site" },
  { id: "design-system", path: "~/work/design-system" },
  { id: "reel-creator", path: "~/work/reel-creator" },
];

export const MODES = [
  { id: "auto", label: "Auto" },
  { id: "ask", label: "Ask before changes" },
  { id: "plan", label: "Plan only" },
];

const IDEAS: Record<Mode, string[]> = {
  code: ["Fix the failing checkout test", "Explain how sign-in works here", "Add a dark theme to the settings page"],
  chat: ["Plan a launch week for a small studio", "Summarise this week's customer notes", "Draft a reply to a late invoice"],
};

/** Where every session starts: say what you want, and where it should happen. */
export function HomeView({ mode, onStart }: { mode: Mode; onStart: (text: string, folder: string) => void }) {
  const [folder, setFolder] = useState(FOLDERS[0]!.id);
  const [where, setWhere] = useState("local");
  const [copy, setCopy] = useState(true);
  const [added, setAdded] = useState(false);
  const start = (text: string) => onStart(text, FOLDERS.find((f) => f.id === folder)!.path);
  return (
    <Screen title="New session" heading={false}>
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 py-8 sm:py-12">
        <div key={mode} className="flex animate-reveal flex-col gap-1">
          <h1 className="text-title-lg-strong tracking-tight text-balance text-fg">{mode === "code" ? `What are we building, ${USER.first}?` : `What is on your mind, ${USER.first}?`}</h1>
          <p className="text-body-md text-pretty text-fg-secondary">
            {mode === "code" ? "Say what you want done, then pick the folder to do it in." : "Ask a question, or hand over a piece of work."}
          </p>
        </div>

        <ComposerPanel models={MODELS} modes={MODES} placeholder={mode === "code" ? "Describe a change, a bug or a question" : "Ask anything"} onSubmit={({ text }) => start(text)} />

        <ul key={`ideas-${mode}`} className="flex animate-reveal flex-wrap gap-2">
          {IDEAS[mode].map((idea) => (
            <li key={idea}><Button variant="secondary" size="sm" onPress={() => start(idea)}>{idea}</Button></li>
          ))}
        </ul>

        <Expand open={mode === "code"}>
          <Group
            title="Work in a folder"
            action={<Button variant="ghost" size="sm" leadingIcon={FolderOpenIcon} onPress={() => toast.info("The folder picker is not part of this demo")}>Choose another</Button>}
            panelClassName="flex flex-col"
          >
            <RadioGroup aria-label="Folder" value={folder} onChange={setFolder} className="flex flex-col gap-2 p-3">
              {FOLDERS.map((f) => (
                <RadioCard
                  key={f.id}
                  value={f.id}
                  title={<span className="flex items-center gap-3"><Tile icon={FolderIcon} tone="blue" size="sm" /><span className="flex min-w-0 flex-col"><span className="truncate" title={f.id}>{f.id}</span><span className="truncate font-mono text-caption font-normal text-fg-secondary" title={f.path}>{f.path}</span></span></span>}
                />
              ))}
            </RadioGroup>
            <div className="border-t border-line">
              <Rows>
                <Row label="Where it runs" description="On this computer, or in a private cloud sandbox">
                  <Select aria-label="Where it runs" size="sm" selectedKey={where} onSelectionChange={(key) => key !== null && setWhere(String(key))}>
                    <SelectItem id="local">This computer</SelectItem>
                    <SelectItem id="cloud">Cloud sandbox</SelectItem>
                  </Select>
                </Row>
                <SwitchRow icon={GitBranchIcon} label="Work on a separate copy" description="Keeps this session's changes off your main branch" isSelected={copy} onChange={setCopy} />
                <Row icon={BookOpenIcon} label="Instructions" description={<span key={String(added)} className="animate-reveal">{added ? "An instructions file was added to this folder" : "Standing instructions for this folder, saved as a file"}</span>}>
                  <Button variant="secondary" size="sm" isDisabled={added} onPress={() => { setAdded(true); toast.success("Instructions file added"); }}><StableLabel text={added ? "Added" : "Add"} options={["Add", "Added"]} /></Button>
                </Row>
              </Rows>
            </div>
          </Group>
        </Expand>
        <p className="text-caption text-fg-secondary">A design demo with sample data. Nothing here runs on your computer.</p>
      </div>
    </Screen>
  );
}
