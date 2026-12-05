import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DecisionPrompt } from "./review";
import { ApprovalRequest } from "./status";
import { ShellLog } from "./runs";
import { SourcePile } from "./reply";
import { TextDiff } from "./work";
import { CitationCard } from "../citation/citation";

describe("DecisionPrompt", () => {
  it("asks one question at a time, sums up, then hands the answers over", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    render(
      <DecisionPrompt
        onComplete={onComplete}
        questions={[
          { id: "who", question: "Who is it for?", options: [{ id: "a", label: "New visitors" }, { id: "b", label: "Customers" }] },
          { id: "tone", question: "What tone?", options: [{ id: "p", label: "Plain" }], allowOther: true },
        ]}
      />,
    );
    expect(screen.getByText("Question 1 of 2")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: /Customers/ }));
    expect(await screen.findByText("What tone?")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: /Other/ }));
    await user.type(screen.getByRole("textbox", { name: "Your answer" }), "Cheeky{Enter}");
    expect(await screen.findByText("Check your answers")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Start" }));
    expect(onComplete).toHaveBeenCalledWith({ who: "Customers", tone: "Cheeky" });
    expect(screen.getByText("Getting going with these answers")).toBeInTheDocument();
  });
});

describe("ApprovalRequest as a permission gate", () => {
  it("allows the ticked scopes for a while, then revokes", async () => {
    const user = userEvent.setup();
    const onAllow = vi.fn();
    const onRevoke = vi.fn();
    render(
      <ApprovalRequest
        action="use your calendar"
        scopes={[{ id: "read", label: "See events", required: true }, { id: "invite", label: "Invite people" }]}
        durations={[{ id: "once", label: "Just this once" }, { id: "hour", label: "For 1 hour" }]}
        onAllow={onAllow}
        onRevoke={onRevoke}
      />,
    );
    await user.click(screen.getByRole("checkbox", { name: "Invite people" }));
    await user.click(screen.getByRole("button", { name: "Allow" }));
    expect(onAllow).toHaveBeenCalledWith({ scopes: ["read", "invite"], duration: "once" });
    expect(screen.getByRole("status")).toHaveTextContent("Allowed: use your calendar · 2 of 2 scopes · just this once");
    await user.click(screen.getByRole("button", { name: "Revoke" }));
    expect(onRevoke).toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("Revoked");
  });
});

describe("ShellLog", () => {
  it("folds long output to its last 4 lines and shows the state", async () => {
    const user = userEvent.setup();
    render(<ShellLog stream={false} cwd="~/site" commands={[{ command: "npm test", output: ["1", "2", "3", "4", "5", "6", "7"], exitCode: 1, duration: 900 }]} />);
    expect(screen.getByText("Failed")).toBeInTheDocument();
    expect(screen.queryByText("3")).not.toBeInTheDocument();
    expect(screen.getByText("exit 1")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Show 3 more lines" }));
    expect(screen.getByText("3")).toBeInTheDocument();
  });
});

describe("SourcePile", () => {
  it("filters by kind and shows what each source gave", async () => {
    const user = userEvent.setup();
    render(
      <SourcePile
        defaultOpen
        sources={[
          { title: "Report", domain: "a.test", kind: "Docs", contribution: 0.6 },
          { title: "Blog", domain: "b.test", kind: "Web", contribution: 0.4 },
        ]}
      />,
    );
    const list = screen.getByRole("list", { name: "Sources" });
    expect(within(list).getByText("60%")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "Web" }));
    expect(within(list).queryByText("Report")).not.toBeInTheDocument();
    expect(within(list).getByText("Blog")).toBeInTheDocument();
  });
});

describe("TextDiff", () => {
  it("marks an unsure edit and says why when it is picked", async () => {
    const user = userEvent.setup();
    render(<TextDiff parts={["It costs ", { id: "a", before: "$12", after: "$10", reason: "the price list says $10", unsure: true }]} />);
    await user.click(screen.getByRole("button", { name: "Unsure change: $12 to $10" }));
    expect(screen.getByText("Unsure: the price list says $10")).toBeInTheDocument();
  });
});

describe("CitationCard", () => {
  it("opens the passage with its key words marked on focus", async () => {
    const user = userEvent.setup();
    render(<p>Goals help<CitationCard n={1} source={{ site: "a.test", title: "Report", passage: "Teams with a weekly goal kept more users.", highlight: ["weekly goal"] }} /></p>);
    await user.tab();
    const mark = await screen.findByText("weekly goal");
    expect(mark.tagName).toBe("MARK");
  });
});
