import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MotionGlobalConfig } from "motion/react";
import type { ComponentType } from "react";
import { MultiLineChartCard } from "./multi-line-chart/multi-line-chart-card";
import { TimeSeriesChartCard } from "./time-series-chart/time-series-chart-card";
import { RangeChartCard } from "./range-chart/range-chart-card";
import { StreamgraphChartCard } from "./streamgraph-chart/streamgraph-chart-card";
import { NegativeAreaChartCard } from "./negative-area-chart/negative-area-chart-card";
import { SparklineTableCard } from "./sparkline-table/sparkline-table-card";
import { ColumnChartCard } from "./column-chart/column-chart-card";
import { PopulationPyramidCard } from "./population-pyramid/population-pyramid-card";
import { DrilldownChartCard } from "./drilldown-chart/drilldown-chart-card";
import { VariwideChartCard } from "./variwide-chart/variwide-chart-card";
import { BarRaceChartCard } from "./bar-race-chart/bar-race-chart-card";
import { SemiDonutChartCard } from "./semi-donut-chart/semi-donut-chart-card";
import { VariablePieChartCard } from "./variable-pie-chart/variable-pie-chart-card";
import { ItemChartCard } from "./item-chart/item-chart-card";
import { PackedBubbleChartCard } from "./packed-bubble-chart/packed-bubble-chart-card";
import { MultiAxisChartCard } from "./multi-axis-chart/multi-axis-chart-card";
import { ParetoChartCard } from "./pareto-chart/pareto-chart-card";
import { LiveChartCard } from "./live-chart/live-chart-card";
import { GaugeChartCard } from "./gauge-chart/gauge-chart-card";
import { BulletChartCard } from "./bullet-chart/bullet-chart-card";
import { TreemapChartCard } from "./treemap-chart/treemap-chart-card";
import { SunburstChartCard } from "./sunburst-chart/sunburst-chart-card";
import { OrgChartCard } from "./org-chart/org-chart-card";
import { NetworkGraphCard } from "./network-graph/network-graph-card";
import { DependencyWheelCard } from "./dependency-wheel/dependency-wheel-card";
import { ArcDiagramCard } from "./arc-diagram/arc-diagram-card";
import { BoxPlotChartCard } from "./box-plot-chart/box-plot-chart-card";
import { WaterfallChartCard } from "./waterfall-chart/waterfall-chart-card";
import { PyramidChartCard } from "./pyramid-chart/pyramid-chart-card";
import { WordCloudCard } from "./word-cloud/word-cloud-card";
import { TimelineChartCard } from "./timeline-chart/timeline-chart-card";
import { GanttChartCard } from "./gantt-chart/gantt-chart-card";
import { VennChartCard } from "./venn-chart/venn-chart-card";
import { HistogramChartCard } from "./histogram-chart/histogram-chart-card";
import { DumbbellChartCard } from "./dumbbell-chart/dumbbell-chart-card";
import { LollipopChartCard } from "./lollipop-chart/lollipop-chart-card";
import { PolarChartCard } from "./polar-chart/polar-chart-card";
import { ParallelCoordinatesCard } from "./parallel-coordinates/parallel-coordinates-card";
import { CandlestickChartCard } from "./candlestick-chart/candlestick-chart-card";
import { arcPath, niceTicks, polar } from "./shared/chart-kit";

beforeAll(() => {
  MotionGlobalConfig.skipAnimations = true;
});
afterAll(() => {
  MotionGlobalConfig.skipAnimations = false;
});

// One card per kind of chart a full charting library is expected to have.
const CARDS: [string, ComponentType, string][] = [
  ["MultiLineChartCard", MultiLineChartCard, "Installs by platform"],
  ["TimeSeriesChartCard", TimeSeriesChartCard, "Exchange rate"],
  ["RangeChartCard", RangeChartCard, "Temperature range"],
  ["StreamgraphChartCard", StreamgraphChartCard, "Page views by section"],
  ["NegativeAreaChartCard", NegativeAreaChartCard, "Net cash flow"],
  ["SparklineTableCard", SparklineTableCard, "Active accounts by plan"],
  ["ColumnChartCard", ColumnChartCard, "Sales by region"],
  ["PopulationPyramidCard", PopulationPyramidCard, "Population by age"],
  ["DrilldownChartCard", DrilldownChartCard, "Browser share"],
  ["VariwideChartCard", VariwideChartCard, "Revenue per person by team"],
  ["BarRaceChartCard", BarRaceChartCard, "Monthly active teams"],
  ["SemiDonutChartCard", SemiDonutChartCard, "Payment methods"],
  ["VariablePieChartCard", VariablePieChartCard, "Area and density by region"],
  ["ItemChartCard", ItemChartCard, "Seats by party"],
  ["PackedBubbleChartCard", PackedBubbleChartCard, "Emissions by country"],
  ["MultiAxisChartCard", MultiAxisChartCard, "Weather by month"],
  ["ParetoChartCard", ParetoChartCard, "Tickets by reason"],
  ["LiveChartCard", LiveChartCard, "Requests per second"],
  ["GaugeChartCard", GaugeChartCard, "Server load"],
  ["BulletChartCard", BulletChartCard, "Quarter against target"],
  ["TreemapChartCard", TreemapChartCard, "Cloud spend"],
  ["SunburstChartCard", SunburstChartCard, "Headcount"],
  ["OrgChartCard", OrgChartCard, "Leadership team"],
  ["NetworkGraphCard", NetworkGraphCard, "Service map"],
  ["DependencyWheelCard", DependencyWheelCard, "Paths between sections"],
  ["ArcDiagramCard", ArcDiagramCard, "Weekly services"],
  ["BoxPlotChartCard", BoxPlotChartCard, "Page load by region"],
  ["WaterfallChartCard", WaterfallChartCard, "Recurring revenue bridge"],
  ["PyramidChartCard", PyramidChartCard, "Sales pipeline"],
  ["WordCloudCard", WordCloudCard, "What customers mention"],
  ["TimelineChartCard", TimelineChartCard, "Company milestones"],
  ["GanttChartCard", GanttChartCard, "Launch plan"],
  ["VennChartCard", VennChartCard, "Users by product surface"],
  ["HistogramChartCard", HistogramChartCard, "Response time spread"],
  ["DumbbellChartCard", DumbbellChartCard, "First response time"],
  ["LollipopChartCard", LollipopChartCard, "Active users by city"],
  ["PolarChartCard", PolarChartCard, "Wind by direction"],
  ["ParallelCoordinatesCard", ParallelCoordinatesCard, "Plans compared"],
  ["CandlestickChartCard", CandlestickChartCard, "Share price"],
];

describe.each(CARDS)("%s", (_, Card, title) => {
  it("is a figure named by its title and described in words", () => {
    render(<Card />);
    const figure = screen.getByRole("figure", { name: new RegExp(title) });
    const summary = document.getElementById(figure.getAttribute("aria-describedby")!)!;
    expect(summary.textContent!.length).toBeGreaterThan(title.length + 10);
  });
});

describe("series legend", () => {
  it("hides a series when its item is pressed, and never hides the last one", async () => {
    const user = userEvent.setup();
    render(<MultiLineChartCard />);
    const web = screen.getByRole("button", { name: "Web" });
    expect(web).toHaveAttribute("aria-pressed", "true");
    await user.click(web);
    expect(web).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText(/3 of 4 platforms/)).toBeInTheDocument();
    for (const name of ["iOS", "Android"]) await user.click(screen.getByRole("button", { name }));
    const desktop = screen.getByRole("button", { name: "Desktop" });
    await user.click(desktop);
    expect(desktop).toHaveAttribute("aria-pressed", "true");
  });
});

describe("chart controls", () => {
  it("bar race scrubs to another year", async () => {
    const user = userEvent.setup();
    render(<BarRaceChartCard />);
    expect(screen.getByText("2026")).toBeInTheDocument();
    screen.getByRole("slider", { name: /Year/ }).focus();
    await user.keyboard("{Home}");
    expect(screen.getByText("2019")).toBeInTheDocument();
  });

  it("live chart pauses and resumes", async () => {
    const user = userEvent.setup();
    render(<LiveChartCard />);
    await user.click(screen.getByRole("button", { name: "Pause stream" }));
    expect(screen.getByRole("button", { name: "Resume stream" })).toBeInTheDocument();
  });

  it("box plot switches to error bars", async () => {
    const user = userEvent.setup();
    render(<BoxPlotChartCard />);
    await user.click(screen.getByRole("radio", { name: "Error bars" }));
    expect(screen.getByRole("radio", { name: "Error bars" })).toBeChecked();
  });
});

describe("chart geometry", () => {
  it("nice ticks cover the maximum in round steps", () => {
    expect(niceTicks(87)).toEqual([0, 25, 50, 75, 100]);
    expect(niceTicks(1840).at(-1)).toBeGreaterThanOrEqual(1840);
  });

  it("polar starts at 12 o'clock and goes clockwise", () => {
    const top = polar(0, 0, 10, 0);
    const right = polar(0, 0, 10, 90);
    expect(top.x).toBeCloseTo(0);
    expect(top.y).toBeCloseTo(-10);
    expect(right.x).toBeCloseTo(10);
  });

  it("arcs use whole-number flags, so a path never animates through an invalid one", () => {
    expect(arcPath(50, 50, 20, 40, 0, 200)).toMatch(/A40,40 0 1 1/);
    expect(arcPath(50, 50, 0, 40, 0, 90)).toMatch(/^M50,50 L/);
  });
});
