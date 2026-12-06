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

  it("RunDrawer docks square under another surface when attached", () => {
    const { rerender } = render(<RunDrawer title="Run #2" state="done" elapsed={900} steps={STEPS} />);
    const drawer = screen.getByRole("region", { name: /Run #2/ });
    expect(drawer.className).toContain("rounded-t-panel");
    rerender(<RunDrawer attached title="Run #2" state="done" elapsed={900} steps={STEPS} />);
    expect(drawer.className).toContain("rounded-none");
    expect(drawer.className).not.toContain("rounded-t-panel");
    expect(drawer.className).not.toContain("shadow-raised");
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

describe("Agent status", () => {
  it("StepLoader shows the step, the count and opens its list", async () => {
    const { StepLoader } = await import("./signals");
    const user = userEvent.setup();
    render(<StepLoader steps={["Read", "Search", "Write"]} current={1} />);
    expect(screen.getAllByText("Search")[0]).toBeInTheDocument();
    expect(screen.getByText("2/3")).toBeInTheDocument();
    const head = screen.getByRole("button", { expanded: false });
    await user.click(head);
    expect(head).toHaveAttribute("aria-expanded", "true");
  });

  it("ThinkingSteps sums up when every step is done", async () => {
    const { ThinkingSteps } = await import("./signals");
    render(<ThinkingSteps summary="All done" steps={[{ id: "a", label: "Read", status: "done" }, { id: "b", label: "Write", status: "done" }]} />);
    expect(screen.getByText("All done")).toBeInTheDocument();
  });

  it("JobToast offers the fix when there is a problem", async () => {
    const { JobToast } = await import("./signals");
    const user = userEvent.setup();
    const onFix = vi.fn();
    render(<JobToast state="problem" title="Export" detail="Two charts are empty" fix={{ label: "Leave them out", onFix }} />);
    await user.click(screen.getByRole("button", { name: "Leave them out" }));
    expect(onFix).toHaveBeenCalled();
  });

  it("ParallelAgents says who handed what to whom", async () => {
    const { ParallelAgents } = await import("./crew");
    render(
      <ParallelAgents
        agents={[{ id: "a", name: "Researcher", doing: "Reading", steps: 2, done: 2, status: "done" }, { id: "b", name: "Writer", doing: "Drafting", steps: 2, done: 0, status: "running" }]}
        handoffs={[{ from: "a", to: "b", what: "the notes" }]}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Researcher handed the notes to Writer");
  });

  it("RunInbox groups runs and approves one", async () => {
    const { RunInbox } = await import("./runs");
    const user = userEvent.setup();
    const onApprove = vi.fn();
    render(<RunInbox layout="groups" onApprove={onApprove} runs={[{ id: "1", title: "Send offer", agent: "Outreach", status: "needs-you", when: "2m" }, { id: "2", title: "Tag tickets", agent: "Support", status: "done", when: "5m" }]} />);
    expect(screen.getByRole("region", { name: "Needs you" })).toHaveTextContent("Send offer");
    expect(screen.getByRole("region", { name: "Done" })).toHaveTextContent("Tag tickets");
    await user.click(screen.getByRole("button", { name: "Approve" }));
    expect(onApprove).toHaveBeenCalledWith("1");
  });

  it("SpanWaterfall marks a slow tool span", async () => {
    const { SpanWaterfall } = await import("./runs");
    render(<SpanWaterfall slowMs={500} spans={[{ id: "r", name: "root", start: 0, duration: 2000, kind: "agent" }, { id: "t", parent: "r", name: "crm.lookup", start: 0, duration: 1500, kind: "tool" }]} />);
    expect(screen.getByText("slow")).toBeInTheDocument();
  });
});
