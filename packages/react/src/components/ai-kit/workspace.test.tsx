import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FileExplorer, RunDrawer, ToolRail, ZoomBar, type FileNode, type RunDrawerStep } from "./workspace";

const FILES: FileNode[] = [
  {
    id: "src",
    name: "src",
    children: [
      { id: "a", name: "card.tsx", change: "modified" },
      { id: "b", name: "button.tsx" },
      { id: "c", name: "toggle.tsx", change: "added" },
    ],
  },
];

const STEPS: RunDrawerStep[] = [
  { id: "1", label: "Read the form", start: 0, duration: 300, status: "ok", input: { email: "sam@example.com" }, output: { ok: "yes" } },
  { id: "2", label: "Score the lead", start: 300, status: "running", calls: [{ id: "2a", label: "Model call", start: 320, duration: 400 }] },
];

describe("Workspace kit", () => {
  it("ToolRail picks a tool by click and by shortcut letter", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ToolRail defaultValue="select" onChange={onChange} />);
    await user.click(screen.getByRole("radio", { name: /pen/i }));
    expect(onChange).toHaveBeenLastCalledWith("pen");
    await user.keyboard("t");
    expect(onChange).toHaveBeenLastCalledWith("text");
  });

  it("ZoomBar steps the zoom and resets to 100%", async () => {
    const user = userEvent.setup();
    const onZoom = vi.fn();
    render(<ZoomBar defaultZoom={1} onZoomChange={onZoom} />);
    await user.click(screen.getByRole("button", { name: /zoom in/i }));
    expect(onZoom).toHaveBeenLastCalledWith(expect.any(Number));
    expect(onZoom.mock.lastCall?.[0]).toBeGreaterThan(1);
    await user.click(screen.getByRole("button", { name: /reset|100%|\d+%/i }));
    expect(onZoom).toHaveBeenLastCalledWith(1);
  });

  it("RunDrawer shows the run, its log and stops", async () => {
    const user = userEvent.setup();
    const onStop = vi.fn();
    render(<RunDrawer title="Run #1" state="running" elapsed={900} steps={STEPS} log={[{ at: 0, level: "info", text: "Started" }]} onStop={onStop} />);
    expect(screen.getByText("Read the form")).toBeInTheDocument();
    expect(screen.getByText("Model call")).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: /log/i }));
    expect(screen.getByText("Started")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /stop/i }));
    expect(onStop).toHaveBeenCalled();
  });

  it("FileExplorer filters to changed files", async () => {
    const user = userEvent.setup();
    render(<FileExplorer files={FILES} />);
    expect(screen.getByText("button.tsx")).toBeInTheDocument();
    const toggle = screen.getByRole("switch", { name: /only changed/i });
    await user.click(toggle);
    expect(toggle).toBeChecked();
    await waitFor(() => expect(screen.queryByText("button.tsx")).not.toBeInTheDocument());
    expect(screen.getByText("card.tsx")).toBeInTheDocument();
  });
});

describe("Agent operations", () => {
  it("MemoryList filters by kind", async () => {
    const { MemoryList } = await import("./knowledge");
    const user = userEvent.setup();
    render(<MemoryList memories={[{ id: "1", text: "Reports on Monday", kind: "process" }, { id: "2", text: "Prices in euros", kind: "fact" }]} />);
    await user.click(screen.getByRole("radio", { name: "Fact" }));
    expect(screen.queryByText("Reports on Monday")).not.toBeInTheDocument();
    expect(screen.getByText("Prices in euros")).toBeInTheDocument();
  });

  it("ToolAccess switches permission and reconnects a failed tool", async () => {
    const { ToolAccess } = await import("./knowledge");
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ToolAccess onChange={onChange} tools={[{ id: "m", name: "Mail", connected: true, access: "read", permission: "ask" }, { id: "c", name: "CRM", connected: true, access: "read", permission: "allow", failed: true }]} />);
    await user.click(screen.getAllByRole("radio", { name: "Allow" })[0]!);
    expect(onChange.mock.lastCall?.[0][0].permission).toBe("allow");
    await user.click(screen.getByRole("button", { name: /reconnect/i }));
    expect(onChange.mock.lastCall?.[0][1].failed).toBe(false);
  });

  it("SourceIndex shows a failed source's fix", async () => {
    const { SourceIndex } = await import("./knowledge");
    const user = userEvent.setup();
    const onFix = vi.fn();
    render(<SourceIndex onFix={onFix} sources={[{ id: "s", name: "Scans.pdf", kind: "file", indexed: 0, error: "No text", fix: "Turn on OCR" }, { id: "q", name: "Contracts", kind: "folder", indexed: 0, status: "queued" }]} />);
    expect(screen.getByText("Queued")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Turn on OCR" }));
    expect(onFix).toHaveBeenCalledWith("s");
  });

  it("AutomationList runs a job now and shows the result", async () => {
    const { AutomationList } = await import("./knowledge");
    const user = userEvent.setup();
    let done!: (v: boolean) => void;
    render(<AutomationList onRunNow={() => new Promise<boolean>((r) => { done = r; })} automations={[{ id: "a", name: "Summary", schedule: "Every day at 9:00", enabled: true }]} />);
    await user.click(screen.getByRole("button", { name: "Run now" }));
    expect(screen.getByText("Running")).toBeInTheDocument();
    await act(async () => done(true));
    expect(await screen.findByText("Succeeded")).toBeInTheDocument();
  });
});
