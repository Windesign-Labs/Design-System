import { useState } from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfirmButton } from "./confirm-button/confirm-button";
import { countInRange, HistogramRange } from "./histogram-range/histogram-range";
import { ReactionBar } from "./reaction-bar/reaction-bar";
import { ReorderList } from "./reorder-list/reorder-list";
import { RulerSlider } from "./ruler-slider/ruler-slider";
import { evaluateSum, ScrubField } from "./scrub-field/scrub-field";
import { SplitButton } from "./split-button/split-button";
import { TagInput } from "./tag-input/tag-input";

describe("SplitButton", () => {
  it("changes what the button does without running it", async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    render(<SplitButton menuLabel="Merge options" onPress={onPress} options={[{ id: "merge", label: "Merge" }, { id: "squash", label: "Squash and merge" }]} />);
    await user.click(screen.getByRole("button", { name: "Merge options" }));
    await user.click(await screen.findByRole("menuitemradio", { name: "Squash and merge" }));
    expect(onPress).not.toHaveBeenCalled();
    await user.click(await screen.findByRole("button", { name: "Squash and merge" }));
    expect(onPress).toHaveBeenCalledWith("squash");
  });
});

describe("TagInput", () => {
  it("adds on Enter and comma, and keeps one of each", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TagInput label="Keywords" defaultValue={["motion"]} onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "Keywords" });
    await user.type(input, "tokens{Enter}type,Motion{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(["motion", "tokens", "type"]);
    expect(screen.getByText("motion is already added")).toBeInTheDocument();
  });

  it("splits a pasted list and keeps what was rejected in the field", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TagInput label="Emails" onChange={onChange} validate={(t) => (t.includes("@") ? null : "Not an address")} />);
    const input = screen.getByRole("textbox", { name: "Emails" });
    await user.click(input);
    await user.paste("a@x.co\nb@x.co\nnope");
    expect(onChange).toHaveBeenLastCalledWith(["a@x.co", "b@x.co"]);
    expect(input).toHaveValue("nope");
    expect(screen.getByText("Not an address")).toBeInTheDocument();
  });

  it("needs two presses of Backspace to remove", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<TagInput label="Keywords" defaultValue={["one", "two"]} onChange={onChange} />);
    await user.click(screen.getByRole("textbox", { name: "Keywords" }));
    await user.keyboard("{Backspace}");
    expect(onChange).not.toHaveBeenCalled();
    await user.keyboard("{Backspace}");
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(["one"]));
  });
});

describe("ScrubField", () => {
  it("works out sums and nothing else", () => {
    expect(evaluateSum("240 / 3")).toBe(80);
    expect(evaluateSum("2 + 3 * (4 - 1)")).toBe(11);
    expect(evaluateSum("+= 8", 20)).toBe(28);
    expect(evaluateSum("-5")).toBe(-5);
    expect(evaluateSum("1 / 0")).toBeNull();
    expect(evaluateSum("alert(1)")).toBeNull();
    expect(evaluateSum("")).toBeNull();
  });

  it("clamps typed values and steps with the arrows", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ScrubField label="Width" defaultValue={50} maxValue={100} onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "Width" });
    await user.click(input);
    await user.keyboard("{ArrowUp}");
    expect(onChange).toHaveBeenLastCalledWith(51);
    await user.clear(input);
    await user.type(input, "90 * 2{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(100);
    await user.clear(input);
    await user.type(input, "abc{Enter}");
    expect(input).toHaveValue("100");
  });
});

describe("RulerSlider", () => {
  it("steps, jumps a numbered tick and stops at the ends", async () => {
    const user = userEvent.setup();
    render(<RulerSlider label="Weight" defaultValue={60} minValue={40} maxValue={140} formatValue={(v) => `${v} kg`} />);
    const slider = screen.getByRole("slider", { name: "Weight" });
    slider.focus();
    await user.keyboard("{ArrowRight}");
    expect(slider).toHaveAttribute("aria-valuetext", "61 kg");
    await user.keyboard("{PageUp}");
    expect(slider).toHaveAttribute("aria-valuenow", "71");
    await user.keyboard("{End}{ArrowRight}");
    expect(slider).toHaveAttribute("aria-valuenow", "140");
  });
});

describe("HistogramRange", () => {
  it("counts the part of a bar that is inside", () => {
    expect(countInRange([10, 20, 30, 40], 0, 1)).toBe(100);
    expect(countInRange([10, 20, 30, 40], 0.25, 0.5)).toBe(20);
    expect(countInRange([10, 20], 0.25, 0.5)).toBe(5);
  });
  it("names both thumbs", () => {
    render(<HistogramRange label="Price" counts={[1, 2, 3]} minValue={0} maxValue={30} />);
    expect(screen.getAllByRole("slider")).toHaveLength(2);
  });
});

describe("ReactionBar", () => {
  it("takes back your own and drops an empty reaction", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ReactionBar aria-label="Reactions" onChange={onChange} defaultReactions={[{ emoji: "🎉", label: "Celebrate", count: 1, mine: true }, { emoji: "👀", label: "Looking", count: 2 }]} />);
    await user.click(screen.getByRole("button", { name: "Looking, 2" }));
    expect(screen.getByRole("button", { name: "Looking, 3" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Celebrate, 1" }));
    await waitFor(() => expect(screen.queryByRole("button", { name: /Celebrate/ })).not.toBeInTheDocument());
  });
});

describe("ReorderList", () => {
  function List() {
    const [items, setItems] = useState([{ id: "a" }, { id: "b" }, { id: "c" }]);
    return (
      <ReorderList aria-label="Queue" items={items} onChange={setItems} getLabel={(i) => i.id.toUpperCase()}>
        {(i) => i.id}
      </ReorderList>
    );
  }
  it("moves a row with the arrow keys, keeps focus and says where it went", async () => {
    const user = userEvent.setup();
    render(<List />);
    act(() => screen.getByRole("button", { name: "Move A, 1" }).focus());
    await user.keyboard("{ArrowDown}");
    expect(within(screen.getByRole("list")).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["b", "a", "c"]);
    expect(screen.getByText("A moved to 2 of 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Move A, 2" })).toHaveFocus();
    await user.keyboard("{End}");
    expect(screen.getByText("A moved to 3 of 3")).toBeInTheDocument();
  });
});

describe("ConfirmButton", () => {
  it("ignores a double press, then runs, fails and tries again", async () => {
    const now = vi.spyOn(performance, "now").mockReturnValue(1000);
    const onConfirm = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(undefined);
    const user = userEvent.setup();
    render(
      <ConfirmButton question="Delete it?" doneLabel="Deleted" failedLabel="No connection" onConfirm={onConfirm}>
        Delete
      </ConfirmButton>,
    );
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).not.toHaveBeenCalled();
    now.mockReturnValue(2000);
    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.click(await screen.findByRole("button", { name: "Try again" }));
    expect(await screen.findAllByText("Deleted")).not.toHaveLength(0);
    expect(onConfirm).toHaveBeenCalledTimes(2);
    now.mockRestore();
  });

  it("Escape goes back to the button", async () => {
    const onConfirm = vi.fn();
    render(
      <ConfirmButton question="Delete it?" onConfirm={onConfirm}>
        Delete
      </ConfirmButton>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.keyDown(screen.getByRole("button", { name: "Cancel" }), { key: "Escape" });
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
