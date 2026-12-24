# Changelog

All packages are versioned together: `@agenticuix/tokens`, `@agenticuix/styles`,
`@agenticuix/react`, `@agenticuix/mcp` and the `agenticuix` CLI (before 0.2.0:
`@windesign-ds/*` and `windesign-ds`).

## Unreleased

- **Four new accent presets.** Azure (`#0271E0`), Jade (`#03A665`), Magenta
  (`#EB10B7`) and Iris (`#8E54FF`) take the place of Sky, Emerald, Pink and
  Purple in the `AccentPicker`. Each has its own ramp in the tokens
  (`color.azure.*`, `color.jade.*`, `color.magenta.*`, `color.iris.*`) with the
  brand colour on 600 exactly. White button text is 4.7:1 on Azure and, because
  the colours are used as given, 3.2:1 on Jade, 4.0:1 on Magenta and 4.3:1 on
  Iris. The four old ids still resolve, so a stored choice or a
  `defaultAccent="emerald"` keeps its colour.
- `AccentPicker`: a hex code typed into the custom colour stays in the field.
  It used to show the colour before it, because `setAccent` forced a render in
  the middle of the field's own update; without a reveal origin it now joins
  that update. The warning about a pale colour eases in under the swatches
  instead of jumping the height.
- The site's accent button offers a custom colour as well as the presets.
- **The neutrals follow the primary, lightly.** The grey ramp (`color.paper.*`:
  the page, surfaces, borders and text greys) leaned blue whatever the
  primary was. It now carries a quarter of that tint and takes its hue from
  the primary: `--ds-color-paper-*` follow `--ds-color-accent-600`, so
  `defaultAccent` or `setAccent` re-tints the greys too, and a grey primary
  gives pure greys. The default Cobalt look is the same hue with less blue in
  it. Lightness is unchanged, so contrast is as before. Browsers without
  relative colours keep the Cobalt-hued greys.
- Hover stays light. The `ColorPicker` and `FillPicker` triggers are drawn as
  fields, so they take the theme's field hover (a light accent edge and wash)
  instead of an edge in the text colour. In dark a tertiary `Button` hovers
  with a wash of the accent that lifts the surface under it, not a solid deep
  accent block; light is unchanged.
- `npx agenticuix check` has a new check, `hover-ink`: it fails a control whose
  border, outline or ring turns the text colour on hover.
- Pro blocks for AI products: `WorkflowBuilder`, `PromptStudio`, `ModelArena`,
  `EvalSuite`, `AskData`, `DocumentExtract`, `RedactionPreview` and
  `CostCalculator`.
- `CodeBlock` with `wrap` now wraps. Long lines used to run off a narrow card.
- Pro screens: `CrmContacts`, `TeamDirectory`, `ProductCatalog`, `HelpCenter`,
  `TradingDesk`, `RoadmapPlanner` and `ApiDocs`, on one shared shell.
- `CandlestickChartCard`: the candles are drawn as candles again. The volume
  bars had taken over their shape, so prices showed as plain grey bars.
- `CodeBlock`, the code panel and code in chat messages show code in the code
  face. The browser default had put Inter back on it.

## 0.5.0 (2026-12-23)

Ten background effects move to Pro, ten new free components arrive, the
slider gets two looks, and the rules are where every agent reads them. A
minor bump, because the effects left `@agenticuix/react`. 0.4.1 was never
published.

- **Breaking:** now Pro, and no longer in `@agenticuix/react`:
  `AuroraBackground`, `BackgroundBeams`, `DitherBackground`,
  `FlickeringGrid`, `Hyperspeed`, `LightRays`, `LiquidBackground`, `Meteors`,
  `RetroGrid` and `ShootingStars`. They were listed as Pro, but 0.4.0 still
  shipped them. Add them with a licence:
  `npx agenticuix@latest add aurora-background`.
- Nine new free controls: `SplitButton`, `TagInput`, `ScrubField` (drag, type
  or do a sum), `RulerSlider`, `HistogramRange`, `ExpandableText`,
  `ReactionBar`, `ReorderList` (drag or arrow keys) and `ConfirmButton`.
- Pro charts: connected scatter, slope, ridgeline, beeswarm, horizon, small
  multiples, line replay and cohort retention.
- Pro blocks: `PlanPicker`, `TeamMembers`, `ApiKeys` and `SetupChecklist`.
- Pro screens: `SupportDesk` and `InvoiceEditor`.
- `QrCode`, a new free component: drawn in the browser, nothing is sent out.
- Pro account and billing blocks: `SecuritySettings`, `TwoFactorSetup`,
  `RolesMatrix`, `BillingOverview`, `Checkout`, `CancelFlow`, `DomainSetup`,
  `WebhookConsole`, `EnvVariables` and `UptimeStatus`.
- `InputOtp`: the boxes share the row on a narrow card, so they no longer run
  past its edge.
- `tools/height-check` also checks demos that are not on the replay stage.
- `Slider` and `RangeSlider` have a new default look: a soft, thick track
  with an inset knob, with steps, marks, three sizes and a vertical layout.
  The thin line of 0.4.0 stays for tight places. `variant="auto"` (default)
  picks the line under 12rem wide, or 8rem tall when vertical; set
  `variant="line"` in low rows, or everywhere you want the old look.
  `thumb="bar"` works on the line. The value now sits at the top right
  (`showValue`); `showTooltip` still works.
- `SideNavigation`: rows are a soft grey and a group's title is one step
  dimmer (`text-nav-item`, `text-nav-heading`); only the current row is
  full strength.
- Menus open below their trigger and the selected tick sits at the end of the
  row. `KanbanBoard` columns show on the canvas in light.
- CLI: `rules` prints every rule, `lint` is a free reuse gate, `init` writes
  the rules where each agent reads them, and `check` opens menus, hovers
  controls and flags a thick slider in a tight place (`slider-tight`).
- Rules: sliders, list titles, control heights, edges, uploads, previews and
  checking a changed component wherever it is used.
- `SideNavigation`: items take a `tag`, a small chip shown right after the
  label (the docs site uses it to mark Pro pages).
- Docs site: new plans (Starter free, 1 Year of Updates $79, Lifetime Access
  $119, Team $199, launch offer), a full plan breakdown with the agentic setup,
  a Pro tag on Pro pages only, and Get Pro and accent colour buttons in the
  header. Blog left the top navigation.

## 0.4.0 (2026-12-11)

A new split between the free tier and Agentic DS Pro (`tools/pro/tier.json`).

### Free and Pro

- Every core component (Actions, Forms, Selection, Navigation, Feedback,
  Overlays, Data display, Layout, Dates) is free.
- About 30% of the advanced groups is free: Agent UI 10 of 55, Effects 20 of
  65, Charts 10 of 59, Templates 3 of 11, Blocks 4 of 20.
- Now free, in `@agenticuix/react`: `AreaChartCard`, `ColumnChartCard`,
  `GaugeChartCard`, `RadarChartCard`, `ScatterChartCard`, the agent signals
  (`ThinkingIndicator`, `ThinkingSteps`, `StepLoader`, `ContextMeter`,
  `JobToast`), and `Marquee`, `ShimmerText`, `BorderBeam`, `AnimatedBeam`,
  `AnimatedList`, `RotatingText`, `ScrambleText`, `TextGenerate`, `Magnetic`,
  `TiltCard`, `SpotlightCard`, `ProgressiveBlur`, `ScrollProgress`,
  `OrbitingCircles`, `HoldButton`, `ConfettiButton`, `ClickSpark`,
  `CompareSlider` and `CurvedText`.
- **Breaking:** now Pro, and no longer in `@agenticuix/react`: `AuthCard`,
  `ComposerLoader`, `DataGrid`, `DataTableExample`, `MonthCalendar`,
  `NotificationCenter`, `StatCards`, `TableCard`, and the home dashboard and
  calendar templates. Add them with a licence:
  `npx agenticuix@latest add data-grid`.
- The "Pro" group of effects is now called "Effects".

### Docs site

- The sidebar is split into "Core components", "Advanced components" and
  "Patterns".
- A Pro component's page shows the licence step in place of the npm import,
  since Pro isn't in the npm package.

## 0.3.7 (2026-12-10)

All five packages are on one version again. The CLI registry and the MCP data
carry the new component source.

### Calendars

- `Schedule` can draw events as neutral cards: `appearance="card"` puts a
  surface card on a sunken grid, with a small dot for the kind of event in
  place of a coloured fill. The tinted blocks stay the default.
- `Schedule` outlines the open event with `selectedId`, and an empty slot can
  open a menu with `slotMenu` (the slot is held as a dashed block while the
  menu is open). New type: `ScheduleSlot`.
- `MonthCalendar` has a ruled look, `variant="grid"`: every day is ruled off
  and events are rows with a dot and a time. `showAgenda={false}` hides the
  list under the month, and a press on the selected day is reported again
  through `onSelectDate`, so a page can open that day in a drawer.

### Height never jumps

- New `SmoothHeight` and `useSmoothHeight`: a box eases to the height of its
  content, so a filter, a search or a page change no longer steps the card.
- New `rowPresence()`: rows that join or leave a list grow and shrink.
- `Expand` keeps its last children while it closes. `TreeView` rows animate
  height only, so a removed row does not jump at the end.

### Charts

- Hover lights one mark at a time: only the bar, slice or point under the
  pointer is lit and the rest fade, with no blink in the gaps between marks
  (`useMarkFocus`, and `useSeriesState` for whole lines and areas).
  `ChartTooltip` takes `focusKey` to show the hovered mark alone. The fade is
  200ms.

### Controls and type

- One height scale for every base control (40, 36, 24): `SegmentedControl`
  gains a `size` prop (md 40, sm 36), and `ToggleButtonGroup`, the
  `DatePicker` trigger, `PillTab` and a one-row `Textarea` now sit on it.
  `Pagination` arrows and page cells share one 40px height.
- Labels are Inter everywhere. `font-mono` now maps to Inter and `font-code`
  (JetBrains Mono) is the only monospace face, for code. `text-eyebrow` is
  semibold.

### Tokens

- Pop colours for decoration: pink, orange, yellow, lime, cyan and violet,
  each with a fill, its ink, a soft tint and its text (`bg-pop-*`,
  `text-on-pop-*`, `bg-pop-*-soft`, `text-pop-*-text`). The fill is the same in
  light and dark. No existing token changed.

## agenticuix 0.3.6 (2026-12-10)

- The setup questions are now a clear numbered list, the same in the terminal
  and in AI agents. The agent sends each question exactly as written, with
  numbered options (1, 2, 3, 4) in its message, and a reply of a number maps to
  exactly one answer; an unclear reply gets the same question again. The output
  lists what each number saves. No more pickers that disappear in Codex, and no
  "choose above".
- The brand colour, logo and font questions are numbered choices too (keep
  Cobalt, type a hex, share a brand book, later), with a follow-up for the
  detail. In the terminal, typing a number picks the option at once, and a
  re-run offers to keep each saved answer.

## agenticuix 0.3.5 (2026-12-10)

- Setup feels like a welcome now. An AI agent that runs `init` greets the
  person first ("Hey, thank you so much for installing Agentic DS!"), then asks
  the six questions one at a time, says what the options mean with each (with
  the corner examples link), and confirms every answer before the next one.
  If a picker answer never comes back, it asks that question again in chat.
  The same steps are in `AGENTS.md`. The terminal setup opens with a thank-you.

## agenticuix 0.3.4 (2026-12-10)

- AI agents now ask the setup questions as pick-an-option questions. When an
  agent runs `init`, the output ends with the six questions and their options
  and tells it to ask them right away in its multiple-choice tool (Claude Code
  `AskUserQuestion`, Codex `request_user_input`, Cursor `AskQuestion`), or as a
  numbered list in chat. The same steps are in `AGENTS.md`.
- `setup` takes the answers as flags, so the agent saves and applies them with
  one command: `--radius`, `--brand`, `--logo`, `--fonts`, `--themes`, `--agent`.
- `setup` now applies the brand colour and a light-only or dark-only choice on
  `<ThemeProvider>` in `src/main.tsx`, not only the corners.
- In a terminal, the choices are arrow-key lists.

## agenticuix 0.3.3 (2026-12-10)

- `init` no longer stops when `AGENTS.md` (or `CLAUDE.md`) is read-only, as in
  the Codex sandbox. It finishes the setup, saves the AI-agent steps in
  `.windesign/agents-block.md` and says how to add them. Only the CLI changed.

## agenticuix 0.3.2 (2026-12-10)

- `init` in a folder with no `package.json` now makes the new app even when the
  folder already holds other files (notes, a brand book, images, `.git`, as in
  a Codex or Cursor project folder). Those files are kept, and an existing
  `.gitignore` is extended. It stops only if `index.html`, `vite.config.*`,
  `tsconfig.json` or `src` already exist, since the new app would overwrite them.
  Only the CLI changed.

## agenticuix 0.3.1 (2026-12-09)

- One command for a new user: `npx agenticuix@latest init` in an empty folder
  makes a new app first (React 19, TypeScript, Vite, Tailwind CSS 4, with
  `@agenticuix/react` and the theme wired up), then asks the setup questions.
  In a Vite app without Tailwind it adds Tailwind CSS 4 for you. Only the CLI
  changed; the other packages stay at 0.3.0.

## 0.3.0 (2026-12-09)

### First-install setup questions

- Every install asks six numbered setup questions before anything is built,
  each answerable now or "later": corner radius (soft squircle, squircle or
  sharp, shown side by side at https://agenticds.dev/setup), brand colour or a
  brand book, logo, fonts, light and dark, and whether to connect the MCP
  server or set up the agent locally. `npx agenticuix init` asks them and
  writes the same steps into `AGENTS.md`, which Claude Code, Codex, Cursor,
  Copilot and Windsurf read; `npx agenticuix setup` asks them again. The MCP
  server serves them through `get_setup_questions`.
- New corner option: `data-radius="sharp"` next to `data-shape="cawar"`.

### Agentic DS

- The system is now called Agentic DS, with the agentic_DS logo; the site is
  https://agenticds.dev.
- One press everywhere: shared press tokens, a smooth accordion press and a
  plus-to-minus turn.


### New names, and Pro moves to a private repo

- The packages moved to a new npm account: the CLI is `agenticuix`
  (`npx agenticuix add …`, `npx agenticuix login <key>`), and the packages are
  `@agenticuix/react`, `@agenticuix/mcp`, `@agenticuix/styles` and
  `@agenticuix/tokens`. The licence file is now `~/.config/agenticuix/license.json`
  and the CI variable `AGENTICUIX_LICENSE_KEY`.
- Smart UI Pro source moved to the private repo Windesign-Labs/smart-ui-pro.
  `@agenticuix/react` on npm is the free components only; Pro comes from the
  licence server with a key.

### 54 healthcare icons

- Smart Icons grows from 1,320 to 1,374 icons with a healthcare pack in the
  Medical category: supplies (`VialIcon`, `BandageIcon`, `IvBagIcon`,
  `InhalerIcon`, `TestTubeIcon`), people (`DoctorIcon`, `NurseIcon`,
  `SurgeonIcon`), body (`ToothIcon`, `SpineIcon`, `RibsIcon`, `JointIcon`,
  `HeartOrganIcon`), equipment (`HospitalBedIcon`, `StretcherIcon`,
  `EcgMonitorIcon`, `MriIcon`, `BloodPressureIcon`) and places
  (`HospitalIcon`, `AmbulanceIcon`, `HospitalSignIcon`). Each comes in all four
  corner styles and four tones.

### Joined cards read as one shape

- `RunDrawer` takes `attached` for when it is docked under a canvas or editor:
  its top corners go square to meet the square bottom above, the shadow goes,
  and the shared edge is one divider line, with the resize grip showing on
  hover. Its Steps, Log and Data lists keep clear of the scrollbar.
- New rule for designers (`rules/team.md`, `rules/new-component.md`): where two
  surfaces meet edge to edge, every corner at the seam is square on both sides
  and the seam is one 1px line.
- `windesign-ds check` has a new **joined seams** check: it fails when two
  bordered boxes join with a round corner at the seam, or draw the shared edge
  twice. A survey of all 361 site pages found only the run drawer demo, now
  fixed.

### 39 new chart cards

Every kind of chart a full charting library is expected to have, in the chart
card style, each with sample data, a text summary and a page on the docs site:

- **Line and area:** `MultiLineChartCard` (labels, log scale, plot band),
  `TimeSeriesChartCard` (navigator zoom and range buttons), `RangeChartCard`
  (area range or column range), `StreamgraphChartCard`,
  `NegativeAreaChartCard`, `SparklineTableCard`.
- **Column and bar:** `ColumnChartCard` (grouped, stacked, 100%, columns or
  bars), `PopulationPyramidCard`, `DrilldownChartCard`, `VariwideChartCard`,
  `BarRaceChartCard`.
- **Pie, bubble and combinations:** `SemiDonutChartCard`,
  `VariablePieChartCard`, `ItemChartCard`, `PackedBubbleChartCard`,
  `MultiAxisChartCard`, `ParetoChartCard`.
- **Live and gauges:** `LiveChartCard`, `GaugeChartCard` (needle or solid),
  `BulletChartCard`.
- **Trees and networks:** `TreemapChartCard`, `SunburstChartCard`,
  `OrgChartCard`, `NetworkGraphCard`, `DependencyWheelCard`, `ArcDiagramCard`.
- **More types:** `BoxPlotChartCard` (with error bars), `WaterfallChartCard`,
  `PyramidChartCard`, `WordCloudCard`, `TimelineChartCard`, `GanttChartCard`,
  `VennChartCard`, `HistogramChartCard`, `DumbbellChartCard`,
  `LollipopChartCard`, `PolarChartCard` (wind rose), `ParallelCoordinatesCard`,
  `CandlestickChartCard` (candles, OHLC or line, with volume).

They share one behaviour, from `charts/shared/chart-kit.tsx`: series enter
once (lines draw, columns grow from the axis, slices sweep, nodes spring out),
hovering a series fades the others, `SeriesLegend` switches series on and off,
and nothing moves under reduced motion. `AnimatedArc` tweens ring segments by
angle so they never flip mid-sweep.

### Charts: quick hover highlight everywhere

- Hovering a part of any chart now highlights it at once: the rest fade back
  over the base duration (150ms) with the standard ease and no delay, even on
  charts whose entry is staggered. `CHART_HOVER` and `useChartMotion().hover`,
  `enterHover` and `moveHover` give the hover its own timing.
- Bar charts (recharts) dim the other bars when a column is hovered, and
  scatter points, radial bars, radar shapes, `BarListCard`, `StageBarsCard`
  and `BarRaceChartCard` rows get the same spotlight (CSS in `base.css`, with
  the `bui-chart-rows` class for row lists).
- Colour and opacity changes on chart SVG ease instead of switching suddenly,
  and stop under reduced motion.
- **Fix:** the `GaugeChartCard` needle now turns round the hub. `svgOrigin()`
  sets motion's `originX`/`originY` with `transformBox: "view-box"`; the same
  fix applies to variable pie, box plot, word cloud, Gantt and the agent
  creator's blink.

### Composer, calendar and sidebar polish

- **Composer:** one border, not two. `ComposerLoader` takes a CSS `radius`
  (e.g. `var(--radius-panel)`) so its light follows the theme's corner, and
  the composer draws a single field edge. The model button, the add, voice,
  send and stop buttons use the control radius instead of full pills.
- **MonthCalendar:** hovered and selected days are rounded tiles with the
  tile radius (the week rules stay on the cells), the day number and the
  month arrows use the system radius, and colour changes ease.
- **DashboardSidebar:** the current page's fill slides from row to row
  (300ms glide) instead of jumping.

### Agent UI: workspace pieces

A new "Agent UI" group in the catalog, the first batch of the agent-tool
interactions rebuilt on our own components (each page has a Replay demo).

- **ToolRail:** a vertical canvas tool rail. One accent tile slides between
  tools, every tool has a tooltip with its shortcut, and the letters pick a
  tool while the rail has focus.
- **ZoomBar:** undo, redo, zoom out, the level (click to reset to 100%,
  the number fades as it changes), zoom in and fit.
- **RunDrawer:** a workflow's run in a resizable drawer: state chip, time,
  tokens and cost, Stop, and Steps (a timeline with nested model and tool
  calls), Log and Data tabs. It folds, follows the live run, and stacks its
  head on narrow screens.
- **FileExplorer:** the project tree with M, A and D marks on files the
  agent changed, a dot on folders that hold changes, a filter box and an
  "Only changed" switch.
- **CommandMenu:** new `onAsk` and `askLabel`. With them, the last row hands
  whatever was typed to the agent.
- **MemoryList:** memories can carry a `kind` (filter by it in the shell),
  a `from` mark and `isNew`; a memory that arrives later shimmers in with a
  New tag. On phones, edit and forget sit in one menu.
- **ToolAccess:** set `permission` for the Off / Ask / Allow switch, with
  Test, Reconnect for a `failed` tool, and a Connect menu from `available`.
- **SourceIndex:** queued, indexing (with a count), ready (with last sync)
  and failed (with a `fix` button); Re-sync and Remove from a row menu.
- **AutomationList:** Run now shows the run and its result; a failed run
  says why with a `fix`; `allowCreate` adds New schedule (every day,
  Mondays or custom days, at a time).
- `Frame` takes a `toolbar` row for filters in the shell.
- `useSlideBox` and `SlideHighlight`: the shared sliding-selection helper
  the kit uses, and `.bui-toggle-slide` for toggle groups drawn by one tile.

### Icons and My account

- **New:** the Windesign icon set from `tools/icon-forge`: 1,320 icons, each
  as `XIcon`, `XDuotoneIcon`, `XTwotoneIcon` and `XSolidIcon`, exported from
  `@windesign-ds/react`.
- **Site:** an Icons page (pink in the top bar), laid out like the icon
  forge's own library under the site's top bar: categories (and Animated) on
  the left, every icon in the middle, and the chosen icon on the right with
  its variant, corner style (Rounded, Pillow, Standard, Sharp), colour,
  format (SVG, React, React Native, Vue, Svelte, Angular, Astro, Flutter,
  Swift), size and stroke, its code and how it is drawn. Select mode takes
  several icons at once as a ZIP. Animated icons are not released yet: the
  Animated view shows one "launching soon" teaser. A Guidelines
  view shows the grid, strokes, corners, tones and naming rules. The data is
  made from the forge at build time (`apps/playground/scripts/icon-data.mjs`).
  Without signing in, 10 different icons can be taken (the same icon again is
  free); past that it asks you to sign in.
- **Site:** a My account page: profile, plan, the icons you've taken,
  theme and icon-style preferences, and clearing your history. The account
  menu links to it.
- **Fix:** Terminal Stream (`ShellLog`) and the conversation no longer scroll
  the page while lines stream in: they scroll only their own box. The Terminal
  Stream demo opens on the finished run; Replay plays it line by line.

### Agent UI: forms and collab

- **New:** `BriefForm` (a form the agent can draft: it types its answer into
  each field, marks drafted labels, checks required fields and confirms),
  `AgentSearch` (a search box with recent searches, `@` scope chips, the
  agent's short answer above grouped results, all from the keyboard),
  `Banner` (an announcement in four tones whose line drawing draws itself),
  `SpendLimit` (a monthly cap with a hatched forecast, a draggable knob, a
  warning naming the day the cap is reached, and Pause at the cap),
  `PersonCard` (an avatar that opens who they are and what they are doing;
  an agent shows its step), `CommentThread` (Agree, an `@agent` reply that
  streams in with actions, Resolve), `AgentInbox` (All, Agent and Mentions
  tabs with counts, drop-in items, mark read or unread) and `ProfileMenu`
  (account, workspaces, theme, shortcuts and sign out in one menu).
- **SegmentedControl:** items take `icon` and `tooltip`; an icon-only item
  uses its tooltip as its name.

### Agent UI: review and sources

- **New:** `DecisionPrompt` (the agent's multiple-choice questions one at a
  time, with Other, a summary to change any answer, and a getting-going
  line), `CitationCard` (a citation chip that opens the site, title and exact
  passage with key words highlighted, on hover, focus or tap) and
  `PointerPreview` (a mini screen where a pointer glides to a button and
  presses it).
- **PlanEditor:** skip a step, Approve and run, then the plan runs through
  in place (`current` or `stepMs`); on phones the step actions sit in a menu.
- **ApprovalRequest:** `scopes` to tick, `durations`, `onAllow`, `onDecline`
  and `onRevoke`: a permission gate whose folded line can revoke it.
- **TaskCards:** `pointer` previews, `layout="row"` (one scrolling row that
  moves on), and done cards fade out before the grid closes up.
- **TextDiff:** click (or Enter) a change to open its accept and reject
  toolbar; `unsure` edits are marked in amber and say why.
- **ShellLog:** `cwd`, a Running, Done or Failed state, Stop (`onStop`),
  Copy, a check for exit 0, and output longer than `foldAfter` folds to its
  last 4 lines behind "Show N more lines".
- **SourcePile:** sources take `kind` (the open list filters by it) and
  `contribution` (a bar and percent per source); `StreamingReply` citations
  open a `CitationCard` when the source has a passage.
- **HoverCard:** `openOnTap`, so touch can open it.

### Agent UI: conversation

- **New:** `LiveAnswer` (a question answered live: waiting, thinking with
  stepping status lines, then the reply streams in word by word with numbered
  citations; once done, the sources, reply actions and follow-up chips fade
  in, and a chip asks a new turn), `ReplyText` (shows what a new version
  changed and lights each word while it is read aloud), `changedWords`, and
  `AttachmentTray` (drop zone, kind badges, a progress ring and a wash that
  fills the row while a file uploads, what was found, the limits; variants
  default, composer and context budget). `ATTACHMENT_KINDS` is now exported.
- **Composer:** `modes` (Ask, Edit, Plan), `targets` (a "Work on" menu) and
  `frames` (attach canvas frames from the + menu); the message carries
  `mode`, `target` and `frames` when they are used.
- **ReplyActions:** a version pager (`version`), `reasons` and `onFeedback`
  (a thumbs down opens a small sheet asking what missed), and a controlled
  `speaking`.
- **VersionSwitcher:** `isGenerating` holds the place with skeleton lines,
  and `copyText` adds a copy button.
- **StreamingReply:** `unit="word"`, `onDone` and `bare`.
- **ModelSelect:** `figures` behind each rating on hover, `unavailable` and
  `fallback` (says why the model can't take the request and offers another),
  and `variant="menu"` for a composer.

### Agent UI: charts and dates

- **New:** `PaceChart` (today so far against yesterday, with a dotted
  projection for the rest of the period, a Now ring, legend keys that hide a
  series, and a readout that follows the pointer or the arrow keys),
  `HealthScore` (a counting ring, a verdict chip, a suggested next move that
  runs with a spinner, and factor rows that open their detail), `PeriodStats`
  (stat cards under one period switch, laid out by container width),
  `MeetingCard` (a countdown chip, the morning's track with a now line, the
  people coming and Join, live only while the meeting runs),
  `SmartDatePicker` (type "next friday" or "in 2 weeks", quick picks and a
  calendar) and `parseNaturalDate`.
- **Schedule:** `workWeek`, drag or Alt+arrow to move an event (snaps to 15
  minutes, `onEventMove`), dashed suggested slots with Book and Other
  (`suggestions`, `onSuggestion`), a `headerActions` slot, and short events
  on one line with the full name and time as a tooltip.
- **Button:** the label can now shrink, so a capped button (`max-w-full`)
  ends a long label in an ellipsis instead of pushing its icon out.

### Agent UI: agent status

- **New:** `ContextMeter` (ring and percent; opens a stacked breakdown by
  files, tool output, conversation and instructions, with Compact),
  `StepLoader` with `LoaderMark` (Radar, Dots, Ring, Bars),
  `ThinkingIndicator` with `ThinkingMark` (Orbit, Morph, Scan, Stream,
  Matrix, Stack), `ThinkingSteps` (a line that turns green step by step,
  amber while a step retries, then folds), `JobToast` (a background job
  that works, hits a problem with a fix, then closes on a draining
  countdown) and `ParallelAgents` (agents on a relay line; a hand-off light
  runs between them and the crossed stretch stays lit; Crew variant).
- **ActivityPill:** eases to the width of each new line, takes an `action`
  button, and has a `bar` variant with a live line along the bottom.
- **SpendMeter:** `toolCalls`, and a "Pause runs at the cap" switch.
- **RunInbox:** `layout="groups"` stacks Needs you, Running and Done with
  Approve, Retry and live clocks; rows glide to their new group.
- **StepTimeline:** a live `now` playhead (bars grow, the active step
  shimmers), an App kind, and retries.
- **SpanWaterfall:** span kinds with counts in the shell, tree guides, a
  `now` playhead, `slowMs` to mark slow tool spans amber, and a details row
  on click.
- **AgentHierarchy:** an accent band that slides to the running agent,
  spend in the head, and `variant` "cost" (a bar per row) or "map" (nested
  blocks sized by spend).
- **WebSearch:** results and time per search, re-asked empty searches,
  pages marked read, skimmed or skipped with reasons, a site stack in the
  head, and `lit` rows for the page an answer cites.
- **ThoughtLog:** `startedAt` and `finishedAt` give a running "Reasoning"
  clock, then "Reasoned for Ns".
- `useFlip` glides rows to their new place; new keyframes `animate-morph`,
  `animate-stream`, `animate-blink`, `animate-stack` and `animate-sweep`.

### One theme: the Smooth design theme

- The Moon and Glass brands are gone: their tokens, primitives, CSS, the 10 Moon
  blocks and the 27 Glass blocks, their tests and their docs pages.
- The Windesign brand is now the only look, called the **Smooth design theme**.
  Its CSS moved from `styles/src/brands/windesign.css` to
  `styles/src/theme-smooth.css` and no longer checks `data-brand`.
- `ThemeProvider` has no brand any more: `brand`, `setBrand`, `Brand`,
  `BRANDS`, `DEFAULT_BRAND`, `applyBrand`, `defaultBrand`, `brandStorageKey`,
  `onBrandChange` and `ThemeScope`'s `brand` prop are removed.
- Tokens build only `light` and `dark` (no `brand-*.css`).
- The docs site lost its brand switch; the landing page shows light and dark
  instead.

## 0.2.0

### The Windesign brand is now Tonal teal

The default look changes. If you use the Windesign brand (no `data-brand`), your
app will restyle when you upgrade. Moon and Glass keep their colours and
shapes, and move to Inter like every brand.

- **Neutrals:** cool, faintly teal greys replace warm paper. `paper-950` is still
  the ink in light mode and the page in dark mode.
- **Accent:** a new muted teal ramp, `lagoon`, is the default accent. Terracotta
  stays available as an accent preset, so a stored `"terracotta"` choice still
  resolves.
- **Primary button (light):** lagoon 700 with white text, instead of ink.
- **Type:** every brand now sets display and interface text in Inter (Moon
  was DM Sans; Glass was the system font). Code stays in JetBrains Mono.
  `@windesign-ds/styles/fonts.css` now loads just Inter and JetBrains Mono;
  Fraunces, Instrument Sans and DM Sans are no longer included.
- **Corners:** softer: 8–10px controls, 16px cards and overlays, round chips.
- **Effects:** the effect palette becomes a tonal family (teal, cyan, emerald,
  sky, amber).
- **Glass:** ruled panels in the Glass brand now blur what's behind them, so
  they read as frosted glass.

All contrast pairings are re-checked in light and dark (1,692 token tests).

### Fixes

- **Marquee:** its repeated copies are now `inert`, so their links and controls
  are reached once by keyboard, not twice.
- **`@windesign-ds/react`:** dependency ranges match the versions it is built
  against (from 0.1.1).

### Upgrading

```sh
npm install @windesign-ds/react@^0.2.0 @windesign-ds/styles@^0.2.0
```

If you import `@windesign-ds/styles/fonts.css`, nothing else changes. If you load
fonts yourself, load Inter (`@fontsource-variable/inter`) for every brand.

To keep the old terracotta accent on the new neutrals, pass
`defaultAccent="terracotta"` to `ThemeProvider`.

## 0.1.1

- `@windesign-ds/react`: dependency ranges raised to the versions it's built
  against (`react-aria-components ^1.22.1` and three others).

## 0.1.0

- First public release: tokens, styles, React components, the `windesign-ds`
  CLI and the `@windesign-ds/mcp` server.
