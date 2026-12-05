import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AgentSearch, Banner, BriefForm, SpendLimit } from "./forms";
import { AgentInbox, CommentThread, ProfileMenu, type Person } from "./collab";

const LEE: Person = { name: "Lee Park", initials: "LP" };
const SAM: Person = { name: "Sam Rivera", initials: "SR" };
const AGENT: Person = { name: "Design agent", initials: "DA", agent: true, step: "Reading the tokens" };

describe("BriefForm", () => {
  it("checks required fields, takes the agent's draft and sends", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <BriefForm
        fields={[
          { id: "name", label: "Project name", required: true },
          { id: "goal", label: "Goal", kind: "textarea" },
        ]}
        onDraft={() => ({ name: "Spring launch", goal: "Lift trials" })}
        onSubmit={onSubmit}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Send brief" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Draft with agent" }));
    expect(await screen.findByDisplayValue("Spring launch", {}, { timeout: 3000 })).toBeInTheDocument();
    expect(await screen.findByDisplayValue("Lift trials", {}, { timeout: 3000 })).toBeInTheDocument();
    await screen.findByRole("button", { name: "Draft with agent" }, { timeout: 3000 });
    await user.click(screen.getByRole("button", { name: "Send brief" }));
    expect(onSubmit).toHaveBeenCalledWith({ name: "Spring launch", goal: "Lift trials" });
    expect(screen.getByRole("status")).toHaveTextContent("Brief sent");
  });
});

describe("AgentSearch", () => {
  it("adds an @ scope chip, answers and picks a result from the keyboard", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const search = vi.fn((q: string, scopes: string[]) => ({
      answer: `Found ${q}`,
      groups: [{ title: "Docs", items: [{ id: "p", title: `Pricing in ${scopes.join(",") || "all"}` }] }],
    }));
    render(<AgentSearch scopes={[{ id: "docs", label: "Docs" }]} recents={["churn"]} search={search} onSelect={onSelect} />);
    const box = screen.getByRole("combobox", { name: "Search" });
    await user.click(box);
    await user.type(box, "@do");
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Remove Docs" })).toBeInTheDocument();
    await user.type(box, "pricing");
    expect(await screen.findByText("Found pricing")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /Pricing in docs/ })).toBeInTheDocument();
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith({ id: "p", title: "Pricing in docs" });
  });
});

describe("Banner and SpendLimit", () => {
  it("dismisses a banner", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    render(<Banner title="Plan mode" onDismiss={onDismiss}>Review each step.</Banner>);
    expect(screen.getByRole("region", { name: "Plan mode" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalled();
  });

  it("warns when the forecast passes the cap and steps the knob with arrows", () => {
    const onCapChange = vi.fn();
    render(<SpendLimit spent={200} cap={300} day={10} daysInMonth={30} onCapChange={onCapChange} />);
    expect(screen.getByRole("status")).toHaveTextContent("day 15");
    const knob = screen.getByRole("slider", { name: "Monthly cap" });
    fireEvent.keyDown(knob, { key: "ArrowRight" });
    expect(onCapChange).toHaveBeenLastCalledWith(310);
    expect(screen.getByRole("switch", { name: "Pause runs at the cap" })).toBeChecked();
  });
});

describe("CommentThread", () => {
  it("agrees, gets the agent's reply on @agent and resolves", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onResolve = vi.fn();
    render(
      <CommentThread
        title="Hero headline"
        comments={[{ id: "c1", author: LEE, body: "Too long on phones.", time: "10:12" }]}
        me={SAM}
        agent={{ person: AGENT, reply: () => ({ body: "Try a shorter one.", actions: ["Apply"] }) }}
        onResolve={onResolve}
      />,
    );
    await user.click(screen.getByRole("button", { name: /Agree/ }));
    expect(screen.getByRole("button", { name: /Agree/ })).toHaveAttribute("aria-pressed", "true");
    await user.type(screen.getByRole("textbox", { name: "Reply" }), "@agent ideas?{Enter}");
    expect(screen.getByText("@agent ideas?")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/thinking/i);
    await act(async () => { vi.advanceTimersByTime(1400); });
    expect(await screen.findByText(/Design agent/, { selector: "span" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Resolve" }));
    expect(onResolve).toHaveBeenCalledWith(true);
    expect(screen.getByText("Resolved")).toBeInTheDocument();
    vi.useRealTimers();
  });
});

describe("AgentInbox and ProfileMenu", () => {
  it("counts unread, filters by tab and marks all read", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(
      <AgentInbox
        onOpen={onOpen}
        items={[
          { id: "a", kind: "agent", from: AGENT, title: "finished the check", time: "now", unread: true },
          { id: "b", kind: "mention", from: LEE, title: "mentioned you", time: "1m", unread: true },
        ]}
      />,
    );
    expect(screen.getByLabelText("2 unread")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^Lee Park mentioned you/ }));
    expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ id: "b" }));
    expect(screen.getByLabelText("1 unread")).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: /Mentions/ }));
    expect(screen.queryByText("finished the check")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Mark all read" }));
    expect(screen.queryByLabelText(/unread/)).not.toBeInTheDocument();
  });

  it("switches the theme from the profile menu", async () => {
    const user = userEvent.setup();
    const onThemeChange = vi.fn();
    render(<ProfileMenu user={{ name: "Sam Rivera", email: "sam@example.test", initials: "SR" }} onThemeChange={onThemeChange} />);
    await user.click(screen.getByRole("button", { name: "Account: Sam Rivera" }));
    await user.click(await screen.findByRole("menuitemradio", { name: /Dark/ }));
    expect(onThemeChange).toHaveBeenCalledWith("dark");
  });
});
