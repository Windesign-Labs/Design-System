import type { ReactElement } from "react";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  ActivityPill, AgentHierarchy, AgentSwimlanes, ApprovalRequest, AutomationList, MemoryList, ModelSelect, PlanEditor,
  ReplyActions, ReplyFeedback, RunConsole, RunInbox, ShellLog, SourceIndex, SourcePile, SpanWaterfall, SpendMeter,
  StepTimeline, StreamingReply, TaskCards, TextDiff, ThoughtLog, ToolAccess, VersionSwitcher,
} from "./index";
import * as S from "./samples";

describe("AI kit renders", () => {
  const cases: [string, () => ReactElement][] = [
    ["ReplyActions", () => <ReplyActions text="Hello" />],
    ["VersionSwitcher", () => <VersionSwitcher versions={["One", "Two"]} />],
    ["ReplyFeedback", () => <ReplyFeedback />],
    ["SourcePile", () => <SourcePile sources={S.SOURCES} />],
    ["StreamingReply", () => <StreamingReply text={S.REPLY_TEXT} sources={S.SOURCES} suggestions={S.SUGGESTIONS} />],
    ["ActivityPill", () => <ActivityPill activity="Reading files" />],
    ["ModelSelect", () => <ModelSelect />],
    ["ApprovalRequest", () => <ApprovalRequest action="Send an email" target="12 customers" scope={["Email"]} />],
    ["SpendMeter", () => <SpendMeter spent={3.2} cap={10} tokensIn={12000} tokensOut={3400} />],
    ["RunInbox", () => <RunInbox runs={S.INBOX} />],
    ["StepTimeline", () => <StepTimeline steps={S.TIMELINE} />],
    ["SpanWaterfall", () => <SpanWaterfall spans={S.SPANS} />],
    ["AgentHierarchy", () => <AgentHierarchy root={S.HIERARCHY} />],
    ["AgentSwimlanes", () => <AgentSwimlanes lanes={S.LANES} />],
    ["RunConsole", () => <RunConsole steps={S.CONSOLE_STEPS} log={S.CONSOLE_LOG} data={S.CONSOLE_DATA} />],
    ["ShellLog", () => <ShellLog commands={S.SHELL} stream={false} />],
    ["TextDiff", () => <TextDiff parts={S.DIFF} />],
    ["PlanEditor", () => <PlanEditor steps={S.PLAN} />],
    ["ThoughtLog", () => <ThoughtLog {...S.THOUGHT} />],
    ["TaskCards", () => <TaskCards cards={S.TASKS} />],
    ["MemoryList", () => <MemoryList memories={S.MEMORIES} />],
    ["SourceIndex", () => <SourceIndex sources={S.KNOWLEDGE} />],
    ["ToolAccess", () => <ToolAccess tools={S.TOOLS} />],
    ["AutomationList", () => <AutomationList automations={S.AUTOMATIONS} />],
  ];
  it.each(cases)("%s", (_, make) => {
    const { container } = render(make());
    expect(container.firstChild).toBeTruthy();
  });
});

describe("AI kit behaviour", () => {
  it("TextDiff accepts all changes and returns the final copy", async () => {
    const user = userEvent.setup();
    const onResolve = vi.fn();
    render(<TextDiff parts={S.DIFF} onResolve={onResolve} />);
    await user.click(screen.getByRole("button", { name: "Accept all" }));
    await user.click(screen.getByRole("button", { name: "Use this copy" }));
    expect(onResolve).toHaveBeenCalledWith(expect.stringContaining("unlimited projects and same-day support. Start free"));
  });

  it("TextDiff rejecting one change keeps the original words", async () => {
    const user = userEvent.setup();
    render(<TextDiff parts={["A ", { id: "x", before: "old", after: "new" }]} />);
    await user.click(screen.getByRole("button", { name: "Change: old to new" }));
    await user.click(screen.getByRole("button", { name: "Reject: new" }));
    expect(screen.getByText("old")).toBeInTheDocument();
    expect(screen.getByText("All reviewed")).toBeInTheDocument();
  });

  it("PlanEditor moves a step with the keyboard and runs the new order", async () => {
    const user = userEvent.setup();
    const onRun = vi.fn();
    render(<PlanEditor steps={S.PLAN} onRun={onRun} />);
    screen.getByRole("button", { name: /Move step 2/ }).focus();
    await user.keyboard("{ArrowUp}");
    await user.click(screen.getByRole("button", { name: "Skip step 4" }));
    await user.click(screen.getByRole("button", { name: "Approve and run" }));
    expect(onRun.mock.calls[0]![0].map((s: { id: string }) => s.id)).toEqual(["p2", "p1", "p3"]);
    expect(screen.getByText("Step 1 of 3")).toBeInTheDocument();
  });

  it("PlanEditor removes a step", async () => {
    const user = userEvent.setup();
    render(<PlanEditor steps={S.PLAN} />);
    await user.click(screen.getByRole("button", { name: "Remove step 1" }));
    expect(screen.queryByText(S.PLAN[0]!.text)).not.toBeInTheDocument();
  });

  it("ThoughtLog opens and switches tabs", async () => {
    const user = userEvent.setup();
    render(<ThoughtLog {...S.THOUGHT} summary="Thought for 14s" />);
    const toggle = screen.getByRole("button", { name: /Thought for 14s/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("radio", { name: /Edits/ }));
    expect(screen.getByText("report.md")).toBeInTheDocument();
  });

  it("TaskCards removes a card when its action is taken", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(<TaskCards cards={S.TASKS.slice(0, 1)} onAction={onAction} />);
    await user.click(screen.getByRole("button", { name: "Review draft" }));
    expect(onAction).toHaveBeenCalledWith("k1");
    expect(await screen.findByText("Nothing is waiting on you.")).toBeInTheDocument();
  });

  it("MemoryList forgets a memory and brings it back with Undo", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<MemoryList memories={S.MEMORIES} onChange={onChange} />);
    await user.click(screen.getAllByRole("button", { name: "Forget this" })[0]!);
    expect(onChange).toHaveBeenLastCalledWith(S.MEMORIES.slice(1));
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(onChange.mock.lastCall![0]).toHaveLength(3);
  });

  it("SourceIndex shows errors and progress", () => {
    render(<SourceIndex sources={S.KNOWLEDGE} />);
    expect(screen.getByText(/password protected/)).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: /help.northwind.dev/ })).toHaveAttribute("aria-valuenow", "62");
    expect(screen.getByText("2 of 4 ready")).toBeInTheDocument();
  });

  it("ToolAccess changes the access level", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ToolAccess tools={S.TOOLS} onChange={onChange} />);
    const group = screen.getByRole("radiogroup", { name: "CRM access" });
    await user.click(within(group).getByRole("radio", { name: "Write" }));
    expect(onChange.mock.lastCall![0].find((t: { id: string }) => t.id === "t2").access).toBe("write");
  });

  it("AutomationList calls Run now", async () => {
    const user = userEvent.setup();
    const onRunNow = vi.fn();
    render(<AutomationList automations={S.AUTOMATIONS} onRunNow={onRunNow} />);
    await user.click(screen.getAllByRole("button", { name: "Run now" })[0]!);
    expect(onRunNow).toHaveBeenCalledWith("u1");
  });

  it("ApprovalRequest reports the decision", async () => {
    const user = userEvent.setup();
    const onDecide = vi.fn();
    render(<ApprovalRequest action="Delete 3 files" onDecide={onDecide} />);
    await user.click(screen.getByRole("button", { name: /Allow once/ }));
    expect(onDecide).toHaveBeenCalledWith("once");
  });

  it("StreamingReply finishes the text", () => {
    vi.useFakeTimers();
    render(<StreamingReply text="Short answer." />);
    act(() => { vi.advanceTimersByTime(5000); });
    expect(screen.getByText(/Short answer\./)).toBeInTheDocument();
    vi.useRealTimers();
  });
});
