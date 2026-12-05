import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LiveAnswer } from "./conversation";
import { ReplyActions, VersionSwitcher, changedWords } from "./reply";
import { ModelSelect } from "./status";
import { Composer } from "../../blocks/composer/composer";
import { AttachmentTray } from "../../blocks/composer/attachment-tray";

const TURN = { id: "1", question: "What keeps users?", answer: "Goals help [1].", sources: [{ title: "Report", domain: "a.test" }], suggestions: ["Draft the email"] };

describe("LiveAnswer", () => {
  it("shows each state, and a follow-up asks a new turn", async () => {
    const user = userEvent.setup();
    const onFollowUp = vi.fn();
    const { rerender } = render(<LiveAnswer turns={[TURN]} state="waiting" onFollowUp={onFollowUp} />);
    expect(screen.getByText("Waiting for the agent")).toBeInTheDocument();
    rerender(<LiveAnswer turns={[TURN]} state="done" onFollowUp={onFollowUp} />);
    expect(screen.getByRole("toolbar", { name: "Reply actions" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Draft the email" }));
    expect(onFollowUp).toHaveBeenCalledWith("Draft the email");
  });
});

describe("ReplyActions", () => {
  it("pages versions and asks why on a thumbs down", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onFeedback = vi.fn();
    render(<ReplyActions text="Hi" version={{ index: 1, count: 3, onChange }} reasons={["Too long", "Wrong"]} onFeedback={onFeedback} />);
    expect(screen.getByText("2/3")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Next version" }));
    expect(onChange).toHaveBeenCalledWith(2);
    await user.click(screen.getByRole("button", { name: "Bad reply" }));
    const sheet = await screen.findByRole("dialog");
    await user.click(within(sheet).getByRole("row", { name: "Too long" }));
    await user.click(within(sheet).getByRole("button", { name: "Send" }));
    expect(onFeedback).toHaveBeenCalledWith({ reasons: ["Too long"], note: "" });
    expect(await screen.findByText("Thanks for telling us")).toBeInTheDocument();
  });

  it("marks the words a new version changed", () => {
    expect(changedWords("send on day eight", "send on day six now")).toEqual([false, false, false, true, true]);
  });
});

describe("VersionSwitcher", () => {
  it("holds the place with skeletons while a version is written", () => {
    render(<VersionSwitcher versions={[<p key="a">One</p>]} isGenerating copyText={() => "One"} />);
    expect(screen.getByRole("status", { name: "Writing a new version" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy this version" })).toBeInTheDocument();
  });
});

describe("ModelSelect", () => {
  it("says when a model can't take the request and offers another", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <ModelSelect
        onChange={onChange}
        models={[
          { id: "a", name: "Swift", speed: 5, quality: 3, cost: 1, unavailable: "It can't read images", fallback: "b" },
          { id: "b", name: "Balanced", speed: 4, quality: 4, cost: 2 },
        ]}
      />,
    );
    expect(screen.getByText(/Swift can't take this request/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Use Balanced" }));
    expect(onChange).toHaveBeenCalledWith("b");
  });
});

describe("Composer modes and targets", () => {
  it("sends the picked mode and what to work on", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <Composer
        onSubmit={onSubmit}
        modes={[{ id: "ask", label: "Ask" }, { id: "plan", label: "Plan" }]}
        targets={[{ id: "page", label: "Pricing page" }, { id: "hero", label: "Hero" }]}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Mode: Ask" }));
    await user.click(await screen.findByRole("menuitemradio", { name: "Plan" }));
    await user.type(screen.getByRole("textbox", { name: "Message" }), "Tidy the hero{Enter}");
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ text: "Tidy the hero", mode: "plan", target: "page" }));
  });
});

describe("AttachmentTray", () => {
  it("shows uploads, what was found, and the limits", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(
      <AttachmentTray
        maxFiles={2}
        onRemove={onRemove}
        files={[
          { id: "a", name: "deck.pdf", size: 2048, progress: 0.4 },
          { id: "b", name: "rows.csv", size: 1024, found: "2 sheets" },
        ]}
      />,
    );
    expect(screen.getByText("Uploading 40%")).toBeInTheDocument();
    expect(screen.getByText("2 sheets")).toBeInTheDocument();
    expect(screen.getByText("remove one to add more", { exact: false })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Remove rows.csv" }));
    expect(onRemove).toHaveBeenCalledWith("b");
  });
});
