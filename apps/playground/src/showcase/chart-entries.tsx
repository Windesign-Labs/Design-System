import { ConnectedScatterCard, SlopeChartCard, RidgelineChartCard, BeeswarmChartCard, HorizonChartCard, SmallMultiplesCard, LineReplayCard, CohortRetentionCard, ArcDiagramCard, BarRaceChartCard, BoxPlotChartCard, BulletChartCard, CandlestickChartCard, ColumnChartCard, DependencyWheelCard, DrilldownChartCard, DumbbellChartCard, GanttChartCard, GaugeChartCard, HistogramChartCard, ItemChartCard, LiveChartCard, LollipopChartCard, MultiAxisChartCard, MultiLineChartCard, NegativeAreaChartCard, NetworkGraphCard, OrgChartCard, PackedBubbleChartCard, ParallelCoordinatesCard, ParetoChartCard, PolarChartCard, PopulationPyramidCard, PyramidChartCard, RangeChartCard, SemiDonutChartCard, SparklineTableCard, StreamgraphChartCard, SunburstChartCard, TimeSeriesChartCard, TimelineChartCard, TreemapChartCard, VariablePieChartCard, VariwideChartCard, VennChartCard, WaterfallChartCard, WordCloudCard } from "@agenticuix/react";
import { Fit } from "./blocks-demos";
import type { CatalogEntry } from "./catalog";

/**
 * The second set of charts: one card for each kind of chart people expect
 * from a full charting library (line and area variants, column and bar
 * layouts, pies, bubbles, combinations, live data, gauges, trees, networks
 * and the specialist types). Each page shows the card at full width.
 */

export const MORE_CHART_ENTRIES: CatalogEntry[] = [
  {
    slug: "connected-scatter-chart",
    isNew: true,
    name: "Connected Scatter",
    group: "Charts",
    summary: "Two measures joined in time order, with guide curves for equal totals; drag or play the months and the path morphs between series.",
    imports: ["ConnectedScatterCard"],
    aliases: ["Connected scatterplot", "Price volume", "Trajectory"],
    preview: () => (
      <Fit width={640} center>
        <ConnectedScatterCard />
      </Fit>
    ),
    demo: () => <ConnectedScatterCard className="w-full max-w-3xl" />,
  },
  {
    slug: "slope-chart",
    isNew: true,
    name: "Slope Chart",
    group: "Charts",
    summary: "Before and after for a short list; the biggest climb is lit, and labels never overlap.",
    imports: ["SlopeChartCard"],
    aliases: ["Before and after chart", "Slopegraph", "Rank change"],
    preview: () => (
      <Fit width={640} center>
        <SlopeChartCard />
      </Fit>
    ),
    demo: () => <SlopeChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "ridgeline-chart",
    isNew: true,
    name: "Ridgeline Chart",
    group: "Charts",
    summary: "How a measure is spread in each group, one ridge per row, with the median and middle half on hover.",
    imports: ["RidgelineChartCard"],
    aliases: ["Joyplot", "Density chart", "Distribution"],
    preview: () => (
      <Fit width={640} center>
        <RidgelineChartCard />
      </Fit>
    ),
    demo: () => <RidgelineChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "beeswarm-chart",
    isNew: true,
    name: "Beeswarm Chart",
    group: "Charts",
    summary: "Every record as a dot, packed without overlap; dots fly when the measure changes or the groups split.",
    imports: ["BeeswarmChartCard"],
    aliases: ["Dot plot", "Strip plot", "Distribution"],
    preview: () => (
      <Fit width={640} center>
        <BeeswarmChartCard />
      </Fit>
    ),
    demo: () => <BeeswarmChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "horizon-chart",
    isNew: true,
    name: "Horizon Chart",
    group: "Charts",
    summary: "Many series in little height: areas folded into bands, one pointer reading every row at once.",
    imports: ["HorizonChartCard"],
    aliases: ["Folded area", "Dense time series"],
    preview: () => (
      <Fit width={640} center>
        <HorizonChartCard />
      </Fit>
    ),
    demo: () => <HorizonChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "small-multiples",
    isNew: true,
    name: "Small Multiples",
    group: "Charts",
    summary: "One small chart per item with the average behind it, a shared crosshair, and a same or own scale.",
    imports: ["SmallMultiplesCard"],
    aliases: ["Trellis chart", "Facet grid", "Panel chart"],
    preview: () => (
      <Fit width={640} center>
        <SmallMultiplesCard />
      </Fit>
    ),
    demo: () => <SmallMultiplesCard className="w-full max-w-3xl" />,
  },
  {
    slug: "line-replay",
    isNew: true,
    name: "Line Replay",
    group: "Charts",
    summary: "A day that plays back: the line draws to the playhead and each moment appears as it passes.",
    imports: ["LineReplayCard"],
    aliases: ["Time replay", "Animated line chart", "Timeline playback"],
    preview: () => (
      <Fit width={640} center>
        <LineReplayCard />
      </Fit>
    ),
    demo: () => <LineReplayCard className="w-full max-w-3xl" />,
  },
  {
    slug: "cohort-retention",
    isNew: true,
    name: "Cohort Retention",
    group: "Charts",
    summary: "Who stays, month by month, as a shaded table or as curves.",
    imports: ["CohortRetentionCard"],
    aliases: ["Retention table", "Cohort analysis", "Retention curve"],
    preview: () => (
      <Fit width={640} center>
        <CohortRetentionCard />
      </Fit>
    ),
    demo: () => <CohortRetentionCard className="w-full max-w-3xl" />,
  },
  {
    slug: "multi-line-chart",
    isNew: true,
    name: "Multi-line Chart",
    group: "Charts",
    summary: "Several lines over time with point labels, a log scale and a shaded band; the legend switches series.",
    imports: ["MultiLineChartCard"],
    aliases: ["Line chart", "Spline", "Logarithmic axis", "Data labels", "Plot band"],
    preview: () => (
      <Fit width={640} center>
        <MultiLineChartCard />
      </Fit>
    ),
    demo: () => <MultiLineChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "time-series-chart",
    isNew: true,
    name: "Time Series",
    group: "Charts",
    summary: "A long daily series with a navigator to drag and zoom, and range buttons.",
    imports: ["TimeSeriesChartCard"],
    aliases: ["Zoomable chart", "Navigator", "Range selector", "Stock chart"],
    preview: () => (
      <Fit width={640} center>
        <TimeSeriesChartCard />
      </Fit>
    ),
    demo: () => <TimeSeriesChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "range-chart",
    isNew: true,
    name: "Range Chart",
    group: "Charts",
    summary: "Low to high per period with the average through it, as a band or floating columns.",
    imports: ["RangeChartCard"],
    aliases: ["Area range", "Column range", "Min max"],
    preview: () => (
      <Fit width={600} center>
        <RangeChartCard />
      </Fit>
    ),
    demo: () => <RangeChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "streamgraph-chart",
    isNew: true,
    name: "Streamgraph",
    group: "Charts",
    summary: "Many series flowing around a centre line, or as a plain stack.",
    imports: ["StreamgraphChartCard"],
    aliases: ["Stream graph", "Stacked area"],
    preview: () => (
      <Fit width={640} center>
        <StreamgraphChartCard />
      </Fit>
    ),
    demo: () => <StreamgraphChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "negative-area-chart",
    isNew: true,
    name: "Negative Area",
    group: "Charts",
    summary: "A value above and below zero, green over the line and red under it.",
    imports: ["NegativeAreaChartCard"],
    aliases: ["Area negative", "Profit and loss", "Positive negative"],
    preview: () => (
      <Fit width={600} center>
        <NegativeAreaChartCard />
      </Fit>
    ),
    demo: () => <NegativeAreaChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "sparkline-table",
    isNew: true,
    name: "Sparkline Table",
    group: "Charts",
    summary: "A table where each row carries its own tiny trend line.",
    imports: ["SparklineTableCard"],
    aliases: ["Sparkline", "Inline chart"],
    preview: () => (
      <Fit width={600} center>
        <SparklineTableCard />
      </Fit>
    ),
    demo: () => <SparklineTableCard className="w-full max-w-3xl" />,
  },
  {
    slug: "column-chart",
    isNew: true,
    name: "Column Chart",
    group: "Charts",
    summary: "Grouped, stacked or 100% columns, and on its side as bars, with labels.",
    imports: ["ColumnChartCard"],
    aliases: ["Bar chart", "Stacked column", "Stacked bar", "Percent column", "Grouped bar"],
    preview: () => (
      <Fit width={640} center>
        <ColumnChartCard />
      </Fit>
    ),
    demo: () => <ColumnChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "population-pyramid",
    isNew: true,
    name: "Population Pyramid",
    group: "Charts",
    summary: "Two groups band by band either side of a centre line.",
    imports: ["PopulationPyramidCard"],
    aliases: ["Bar with negative stack", "Diverging bar", "Butterfly chart"],
    preview: () => (
      <Fit width={560} center>
        <PopulationPyramidCard />
      </Fit>
    ),
    demo: () => <PopulationPyramidCard className="w-full max-w-3xl" />,
  },
  {
    slug: "drilldown-chart",
    isNew: true,
    name: "Drilldown Chart",
    group: "Charts",
    summary: "Click a column or slice to open its breakdown, Back to return.",
    imports: ["DrilldownChartCard"],
    aliases: ["Drill down", "Column drilldown", "Pie drilldown"],
    preview: () => (
      <Fit width={600} center>
        <DrilldownChartCard />
      </Fit>
    ),
    demo: () => <DrilldownChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "variwide-chart",
    isNew: true,
    name: "Variwide Chart",
    group: "Charts",
    summary: "Columns with height for one measure and width for another.",
    imports: ["VariwideChartCard"],
    aliases: ["Variable width column", "Marimekko"],
    preview: () => (
      <Fit width={600} center>
        <VariwideChartCard />
      </Fit>
    ),
    demo: () => <VariwideChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "bar-race-chart",
    isNew: true,
    name: "Bar Race",
    group: "Charts",
    summary: "A ranking that plays year by year as bars grow and swap places.",
    imports: ["BarRaceChartCard"],
    aliases: ["Race chart", "Bar chart race", "Animated ranking"],
    preview: () => (
      <Fit width={560} center>
        <BarRaceChartCard />
      </Fit>
    ),
    demo: () => <BarRaceChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "semi-donut-chart",
    isNew: true,
    name: "Semi-circle Donut",
    group: "Charts",
    summary: "Shares on a half ring with the total under the arc.",
    imports: ["SemiDonutChartCard"],
    aliases: ["Half donut", "Semi circle pie"],
    preview: () => (
      <Fit width={520} center>
        <SemiDonutChartCard />
      </Fit>
    ),
    demo: () => <SemiDonutChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "variable-pie-chart",
    isNew: true,
    name: "Variable Pie",
    group: "Charts",
    summary: "Slice angle for one measure, slice reach for another.",
    imports: ["VariablePieChartCard"],
    aliases: ["Variable radius pie", "Rose chart"],
    preview: () => (
      <Fit width={520} center>
        <VariablePieChartCard />
      </Fit>
    ),
    demo: () => <VariablePieChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "item-chart",
    isNew: true,
    name: "Item Chart",
    group: "Charts",
    summary: "One dot per unit in a half circle, like the seats of a chamber.",
    imports: ["ItemChartCard"],
    aliases: ["Parliament chart", "Waffle", "Dot chart"],
    preview: () => (
      <Fit width={560} center>
        <ItemChartCard />
      </Fit>
    ),
    demo: () => <ItemChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "packed-bubble-chart",
    isNew: true,
    name: "Packed Bubble",
    group: "Charts",
    summary: "Circles packed tight by value, or split into a cluster per group.",
    imports: ["PackedBubbleChartCard"],
    aliases: ["Bubble chart", "Split packed bubble", "Circle packing"],
    preview: () => (
      <Fit width={600} center>
        <PackedBubbleChartCard />
      </Fit>
    ),
    demo: () => <PackedBubbleChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "multi-axis-chart",
    isNew: true,
    name: "Multiple Axes",
    group: "Charts",
    summary: "Three measures, three units, three axes on one time scale.",
    imports: ["MultiAxisChartCard"],
    aliases: ["Dual axes", "Multi axis", "Combination chart"],
    preview: () => (
      <Fit width={640} center>
        <MultiAxisChartCard />
      </Fit>
    ),
    demo: () => <MultiAxisChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "pareto-chart",
    isNew: true,
    name: "Pareto Chart",
    group: "Charts",
    summary: "Causes from most to least with the running share and an 80% line.",
    imports: ["ParetoChartCard"],
    aliases: ["80/20", "Pareto"],
    preview: () => (
      <Fit width={600} center>
        <ParetoChartCard />
      </Fit>
    ),
    demo: () => <ParetoChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "live-chart",
    isNew: true,
    name: "Live Chart",
    group: "Charts",
    summary: "A stream that scrolls as readings arrive, with pause.",
    imports: ["LiveChartCard"],
    aliases: ["Real-time chart", "Dynamic chart", "Streaming"],
    preview: () => (
      <Fit width={600} center>
        <LiveChartCard />
      </Fit>
    ),
    demo: () => <LiveChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "gauge-chart",
    isNew: true,
    name: "Gauge",
    group: "Charts",
    summary: "A dial with good, watch and bad bands and a needle that swings in; or a solid arc.",
    imports: ["GaugeChartCard"],
    aliases: ["Speedometer", "Solid gauge", "Dial"],
    preview: () => (
      <Fit width={460} center>
        <GaugeChartCard />
      </Fit>
    ),
    demo: () => <GaugeChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "bullet-chart",
    isNew: true,
    name: "Bullet Chart",
    group: "Charts",
    summary: "Each measure against its target over poor, fair and good bands.",
    imports: ["BulletChartCard"],
    aliases: ["Bullet graph", "Target bar"],
    preview: () => (
      <Fit width={560} center>
        <BulletChartCard />
      </Fit>
    ),
    demo: () => <BulletChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "treemap-chart",
    isNew: true,
    name: "Treemap",
    group: "Charts",
    summary: "Nested rectangles by value; click a group to zoom in.",
    imports: ["TreemapChartCard"],
    aliases: ["Tree map", "Treemap with levels"],
    preview: () => (
      <Fit width={600} center>
        <TreemapChartCard />
      </Fit>
    ),
    demo: () => <TreemapChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "sunburst-chart",
    isNew: true,
    name: "Sunburst",
    group: "Charts",
    summary: "A hierarchy as rings; click a slice to make it the centre.",
    imports: ["SunburstChartCard"],
    aliases: ["Sun burst", "Multi-level pie"],
    preview: () => (
      <Fit width={520} center>
        <SunburstChartCard />
      </Fit>
    ),
    demo: () => <SunburstChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "org-chart",
    isNew: true,
    name: "Organization Chart",
    group: "Charts",
    summary: "People in a tree with elbow lines; hover traces a reporting line.",
    imports: ["OrgChartCard"],
    aliases: ["Org chart", "Hierarchy", "Tree graph"],
    preview: () => (
      <Fit width={680} center>
        <OrgChartCard />
      </Fit>
    ),
    demo: () => <OrgChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "network-graph",
    isNew: true,
    name: "Network Graph",
    group: "Charts",
    summary: "Nodes and links laid out by force; hover lights up neighbours.",
    imports: ["NetworkGraphCard"],
    aliases: ["Force directed graph", "Node link"],
    preview: () => (
      <Fit width={600} center>
        <NetworkGraphCard />
      </Fit>
    ),
    demo: () => <NetworkGraphCard className="w-full max-w-3xl" />,
  },
  {
    slug: "dependency-wheel",
    isNew: true,
    name: "Dependency Wheel",
    group: "Charts",
    summary: "Flows between parties around a circle as ribbons.",
    imports: ["DependencyWheelCard"],
    aliases: ["Chord diagram"],
    preview: () => (
      <Fit width={520} center>
        <DependencyWheelCard />
      </Fit>
    ),
    demo: () => <DependencyWheelCard className="w-full max-w-3xl" />,
  },
  {
    slug: "arc-diagram",
    isNew: true,
    name: "Arc Diagram",
    group: "Charts",
    summary: "Places on a line with an arc for each link, as thick as its volume.",
    imports: ["ArcDiagramCard"],
    aliases: ["Arc chart"],
    preview: () => (
      <Fit width={600} center>
        <ArcDiagramCard />
      </Fit>
    ),
    demo: () => <ArcDiagramCard className="w-full max-w-3xl" />,
  },
  {
    slug: "box-plot-chart",
    isNew: true,
    name: "Box Plot",
    group: "Charts",
    summary: "Spread per group as boxes and whiskers with outliers, or as error bars.",
    imports: ["BoxPlotChartCard"],
    aliases: ["Box and whisker", "Error bar"],
    preview: () => (
      <Fit width={600} center>
        <BoxPlotChartCard />
      </Fit>
    ),
    demo: () => <BoxPlotChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "waterfall-chart",
    isNew: true,
    name: "Waterfall",
    group: "Charts",
    summary: "How a start figure becomes an end figure, step by step, with totals.",
    imports: ["WaterfallChartCard"],
    aliases: ["Bridge chart", "Waterfall chart"],
    preview: () => (
      <Fit width={640} center>
        <WaterfallChartCard />
      </Fit>
    ),
    demo: () => <WaterfallChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "pyramid-chart",
    isNew: true,
    name: "Pyramid",
    group: "Charts",
    summary: "Ordered stages stacked as a funnel with a neck, or a pyramid.",
    imports: ["PyramidChartCard"],
    aliases: ["Funnel", "Sales funnel", "Pyramid chart"],
    preview: () => (
      <Fit width={560} center>
        <PyramidChartCard />
      </Fit>
    ),
    demo: () => <PyramidChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "word-cloud",
    isNew: true,
    name: "Word Cloud",
    group: "Charts",
    summary: "Words sized by how often they come up, packed on a spiral.",
    imports: ["WordCloudCard"],
    aliases: ["Tag cloud", "Wordcloud"],
    preview: () => (
      <Fit width={560} center>
        <WordCloudCard />
      </Fit>
    ),
    demo: () => <WordCloudCard className="w-full max-w-3xl" />,
  },
  {
    slug: "timeline-chart",
    isNew: true,
    name: "Timeline",
    group: "Charts",
    summary: "Events along a line with labels alternating above and below.",
    imports: ["TimelineChartCard"],
    aliases: ["Timeline chart", "Milestones"],
    preview: () => (
      <Fit width={640} center>
        <TimelineChartCard />
      </Fit>
    ),
    demo: () => <TimelineChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "gantt-chart",
    isNew: true,
    name: "Gantt Chart",
    group: "Charts",
    summary: "Tasks across a calendar with progress, milestones and a today line.",
    imports: ["GanttChartCard"],
    aliases: ["Gantt", "X-range", "Project plan"],
    preview: () => (
      <Fit width={680} center>
        <GanttChartCard />
      </Fit>
    ),
    demo: () => <GanttChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "venn-chart",
    isNew: true,
    name: "Venn Diagram",
    group: "Charts",
    summary: "Three overlapping sets and the count in each region.",
    imports: ["VennChartCard"],
    aliases: ["Venn", "Euler", "Overlap"],
    preview: () => (
      <Fit width={520} center>
        <VennChartCard />
      </Fit>
    ),
    demo: () => <VennChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "histogram-chart",
    isNew: true,
    name: "Histogram",
    group: "Charts",
    summary: "Measurements counted into bins, with the bell curve to compare.",
    imports: ["HistogramChartCard"],
    aliases: ["Histogram", "Bell curve", "Distribution"],
    preview: () => (
      <Fit width={600} center>
        <HistogramChartCard />
      </Fit>
    ),
    demo: () => <HistogramChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "dumbbell-chart",
    isNew: true,
    name: "Dumbbell Chart",
    group: "Charts",
    summary: "A before and an after per row joined by a bar.",
    imports: ["DumbbellChartCard"],
    aliases: ["Dumbbell", "Connected dot plot", "Barbell"],
    preview: () => (
      <Fit width={560} center>
        <DumbbellChartCard />
      </Fit>
    ),
    demo: () => <DumbbellChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "lollipop-chart",
    isNew: true,
    name: "Lollipop Chart",
    group: "Charts",
    summary: "A light column chart: a thin stem with a dot on top.",
    imports: ["LollipopChartCard"],
    aliases: ["Lollipop"],
    preview: () => (
      <Fit width={600} center>
        <LollipopChartCard />
      </Fit>
    ),
    demo: () => <LollipopChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "polar-chart",
    isNew: true,
    name: "Polar Chart",
    group: "Charts",
    summary: "Values around a circle as a stacked wind rose or polar columns.",
    imports: ["PolarChartCard"],
    aliases: ["Wind rose", "Polar column", "Radial column"],
    preview: () => (
      <Fit width={520} center>
        <PolarChartCard />
      </Fit>
    ),
    demo: () => <PolarChartCard className="w-full max-w-3xl" />,
  },
  {
    slug: "parallel-coordinates",
    isNew: true,
    name: "Parallel Coordinates",
    group: "Charts",
    summary: "Records across several axes at once, one line each.",
    imports: ["ParallelCoordinatesCard"],
    aliases: ["Parallel axes"],
    preview: () => (
      <Fit width={640} center>
        <ParallelCoordinatesCard />
      </Fit>
    ),
    demo: () => <ParallelCoordinatesCard className="w-full max-w-3xl" />,
  },
  {
    slug: "candlestick-chart",
    isNew: true,
    name: "Candlestick",
    group: "Charts",
    summary: "Open, high, low and close per day as candles, OHLC or a line, with volume.",
    imports: ["CandlestickChartCard"],
    aliases: ["OHLC", "Stock chart", "Financial chart"],
    preview: () => (
      <Fit width={640} center>
        <CandlestickChartCard />
      </Fit>
    ),
    demo: () => <CandlestickChartCard className="w-full max-w-3xl" />,
  },
];
