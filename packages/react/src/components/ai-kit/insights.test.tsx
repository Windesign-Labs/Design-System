import { CalendarDate } from "@internationalized/date";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HealthScore, MeetingCard, PaceChart, parseNaturalDate } from "./insights";
import { Schedule } from "../schedule/schedule";

// Wednesday 4 November 2026.
const WED = new CalendarDate(2026, 11, 4);

describe("parseNaturalDate", () => {
  it("reads relative words, weekdays and day-month dates", () => {
    expect(parseNaturalDate("tomorrow", WED)?.toString()).toBe("2026-11-05");
    expect(parseNaturalDate("in 2 weeks", WED)?.toString()).toBe("2026-11-18");
    expect(parseNaturalDate("next friday", WED)?.toString()).toBe("2026-11-06");
    expect(parseNaturalDate("wednesday", WED)?.toString()).toBe("2026-11-11");
    expect(parseNaturalDate("this wednesday", WED)?.toString()).toBe("2026-11-04");
    expect(parseNaturalDate("end of month", WED)?.toString()).toBe("2026-11-30");
    expect(parseNaturalDate("12 dec", WED)?.toString()).toBe("2026-12-12");
    expect(parseNaturalDate("not a date", WED)).toBeNull();
  });
});

describe("PaceChart", () => {
  it("reads the point at now, and the arrow keys step through the period", async () => {
    const user = userEvent.setup();
    render(<PaceChart title="Orders" current={[10, 20, 30]} previous={[12, 18, 25, 40, 30]} slots={5} />);
    const chart = screen.getByRole("img", { name: /Orders: 60 so far/ });
    expect(screen.getByText(/^2:00:/).parentElement).toHaveTextContent("2:00: 30, yesterday 25");
    chart.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByText(/^3:00:/).parentElement).toHaveTextContent("(projected)");
  });
});

describe("HealthScore", () => {
  it("runs the next move and opens a factor's detail", async () => {
    const user = userEvent.setup();
    let done!: () => void;
    const onApply = vi.fn(() => new Promise<void>((r) => { done = r; }));
    render(
      <HealthScore
        score={64}
        factors={[{ id: "a", label: "Weekly active seats", value: "82%", status: "good", detail: "Up from 74%." }]}
        nextMove={{ label: "Book a walkthrough", onApply }}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Book a walkthrough" }));
    expect(onApply).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Working on it" })).toBeDisabled();
    done();
    expect(await screen.findByRole("button", { name: "Book a walkthrough" })).toBeEnabled();
    const row = screen.getByRole("button", { name: /Weekly active seats/ });
    await user.click(row);
    expect(row).toHaveAttribute("aria-expanded", "true");
  });
});

describe("MeetingCard", () => {
  it("counts down, then lets people join while it runs", () => {
    const { rerender } = render(<MeetingCard title="Pricing review" start={600} end={630} now={580} />);
    expect(screen.getByText("In 20 min")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Join" })).toBeDisabled();
    rerender(<MeetingCard title="Pricing review" start={600} end={630} now={605} />);
    expect(screen.getByText("25 min left")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Join" })).toBeEnabled();
    rerender(<MeetingCard title="Pricing review" start={600} end={630} now={640} />);
    expect(screen.getByText("Ended")).toBeInTheDocument();
  });
});

describe("Schedule suggestions and moves", () => {
  it("offers a suggested slot and moves an event with Alt and the arrows", async () => {
    const user = userEvent.setup();
    const onSuggestion = vi.fn();
    const onEventMove = vi.fn();
    const at = (h: number, m = 0) => new Date(2026, 10, 4, h, m);
    render(
      <Schedule
        defaultDate={at(9)}
        events={[{ id: "a", title: "Design review", start: at(10), end: at(11) }]}
        suggestions={[{ id: "s", start: at(14), end: at(15), label: "Free for all" }]}
        onSuggestion={onSuggestion}
        onEventMove={onEventMove}
      />,
    );
    const slot = screen.getByRole("group", { name: /^Suggested: Free for all, 2:00/ });
    await user.click(within(slot).getByRole("button", { name: "Book" }));
    expect(onSuggestion).toHaveBeenCalledWith(expect.objectContaining({ id: "s" }), "book");
    screen.getByRole("button", { name: /^Design review/ }).focus();
    await user.keyboard("{Alt>}{ArrowDown}{/Alt}");
    expect((onEventMove.mock.calls[0]![1] as Date).getMinutes()).toBe(15);
  });
});
