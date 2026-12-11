import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RangeSlider, Slider } from "./slider";

describe("Slider", () => {
  it("shows the label and the value, and steps with the keyboard", async () => {
    render(<Slider label="Volume" defaultValue={30} step={10} />);
    const input = screen.getByRole("slider");
    expect(screen.getByText("Volume")).toBeInTheDocument();
    expect(screen.getByText("30")).toBeInTheDocument();
    await userEvent.tab();
    expect(input).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(input).toHaveValue("40");
    expect(screen.getByText("40")).toBeInTheDocument();
  });

  it("formats the output and the bare-number marks with formatOptions", () => {
    render(
      <Slider
        label="Opacity"
        defaultValue={0.6}
        minValue={0}
        maxValue={1}
        step={0.1}
        showSteps
        marks={[0, 0.5, 1]}
        formatOptions={{ style: "percent" }}
      />,
    );
    expect(screen.getByText("60%")).toBeInTheDocument();
    expect(screen.getByText("50%")).toBeInTheDocument();
    // Ten steps draw eleven dots inside the track.
    expect(document.querySelectorAll(".bui-slider-step")).toHaveLength(11);
  });

  it("hides the value when asked, and keeps the old showTooltip switch", () => {
    const { rerender } = render(<Slider aria-label="Year" defaultValue={3} showValue={false} />);
    expect(document.querySelector("output")).toBeNull();
    rerender(<Slider aria-label="Year" defaultValue={3} showTooltip={false} />);
    expect(document.querySelector("output")).toBeNull();
  });

  it("lays out vertically", () => {
    render(<Slider label="Bass" orientation="vertical" defaultValue={40} />);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-orientation", "vertical");
  });

  it("uses a custom output", () => {
    render(<Slider label="Storage" defaultValue={64} maxValue={256} renderValue={([v]) => `${v} GB`} />);
    expect(screen.getByText("64 GB")).toBeInTheDocument();
  });
});

describe("RangeSlider", () => {
  it("has two named thumbs and shows both values", () => {
    render(<RangeSlider label="Price" defaultValue={[25, 75]} marks={[{ value: 50, label: "Mid" }]} />);
    const thumbs = screen.getAllByRole("slider");
    expect(thumbs).toHaveLength(2);
    expect(thumbs[0]).toHaveValue("25");
    expect(thumbs[1]).toHaveValue("75");
    expect(screen.getByText("Mid")).toBeInTheDocument();
  });
});
