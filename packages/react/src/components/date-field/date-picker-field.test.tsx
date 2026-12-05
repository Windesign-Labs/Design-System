import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CalendarDate } from "@internationalized/date";
import { DatePickerField, MonthField } from "./date-picker-field";

describe("DatePickerField", () => {
  it("labels the field and opens a calendar from its button", async () => {
    const user = userEvent.setup();
    render(<DatePickerField label="Joining date" defaultValue={new CalendarDate(2026, 4, 12)} />);
    expect(screen.getByText("Joining date")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /open calendar/i }));
    expect(await screen.findByRole("grid")).toBeInTheDocument();
  });
});

describe("MonthField", () => {
  it("shows the month and picks a new one", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<MonthField label="Payroll month" defaultValue={new CalendarDate(2026, 3, 1)} onChange={onChange} />);
    const trigger = screen.getByRole("button", { name: "Payroll month" });
    expect(trigger).toHaveTextContent(/March 2026/);
    await user.click(trigger);
    await user.click(await screen.findByRole("button", { name: /July 2026/ }));
    expect(onChange).toHaveBeenCalledWith(new CalendarDate(2026, 7, 1));
    expect(trigger).toHaveTextContent(/July 2026/);
  });

  it("steps between years", async () => {
    const user = userEvent.setup();
    render(<MonthField aria-label="Month" defaultValue={new CalendarDate(2026, 1, 1)} />);
    await user.click(screen.getByRole("button", { name: "Month" }));
    await user.click(await screen.findByRole("button", { name: "Next year" }));
    expect(screen.getByText("2027")).toBeInTheDocument();
  });
});
