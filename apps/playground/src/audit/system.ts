import type { SystemIssue } from "./types";

const o = (label: string, detail: string) => ({ label, detail });

/* Issues that show up in many components. Decided once here; each component
   that shows the issue links back. */
export const SYSTEM: SystemIssue[] = [
  {
    id: "accent-theme",
    title: "The accent is a different blue in light and dark",
    rules: ["C9"],
    severity: "high",
    problem:
      "Primary buttons and other accent fills use one blue in light and a lighter blue in dark. Your direction is one base colour for the whole app, with only the neutral tones changing.",
    evidence: "Measured fill: light rgb(39, 69, 245) (accent-600), dark rgb(56, 97, 255) (accent-500).",
    options: [
      o("One accent value in both themes", "Pick the step that passes contrast with white text on both surfaces and use it everywhere. The analytics redesign PR already moves this way, so this records the decision for every component."),
      o("Keep two steps", "Leave it as it is and reword rule C9 to allow a lighter accent in dark."),
    ],
    recommended: 0,
  },
  {
    id: "two-accents",
    title: "Two accent blues inside the light theme",
    rules: ["C3", "C9"],
    severity: "medium",
    problem:
      "In light, Button fills with the darker blue while Checkbox, Radio, Switch, Slider and Stepper fill with the lighter blue. Side by side (a form with a Save button, a drawer with radios) the two blues are visible.",
    evidence: "Light theme: Button rgb(39, 69, 245), Radio and Stepper rgb(56, 97, 255).",
    options: [
      o("Selection controls use the Button blue", "Checkbox, Radio, Switch, Slider and Stepper move to the darker blue of the primary Button. Checked: that darker blue is only 2.8:1 against the dark surface, so it cannot also be the one value for both themes."),
      o("Everything moves to the lighter blue", "Only the Button changes. Checked: white text on the lighter blue is 4.86:1, and it is the step that also works in dark, so it fits the one-accent decision above."),
    ],
    recommended: 1,
  },
  {
    id: "accent-text-dark",
    title: "Accent text and icons: three different answers in dark",
    rules: ["C8", "C9"],
    severity: "high",
    problem:
      "Accent-coloured text on a dark surface fails contrast, and components solve it three ways. Links keep the accent and fail. Tabs and tertiary buttons switch to a pale lavender. Alert and Tour actions, the copy icon and the Schedule arrows drop the accent and go white or grey. So the same kind of element looks different from one component to the next, and some are hard to read.",
    evidence: "Link, Link Button, Hover Card mention and the Stepper number measure 3.44:1 in dark (4.5:1 needed).",
    options: [
      o("One text-accent token", "The same hue, one lighter step in dark, used only for text and icons (links, tertiary buttons, selected tab, copy icon). Fills stay identical in both themes. This bends rule C9 for text only, because one value cannot pass on both white and dark."),
      o("Neutral text, accent underline", "Links and tertiary actions use the normal text colour in both themes and show the accent as an underline or icon. Fully consistent, but links are quieter."),
      o("Leave it", "Accept the 3.44:1 links in dark."),
    ],
    recommended: 0,
  },
  {
    id: "status-theme",
    title: "Status colours change between light and dark",
    rules: ["C9", "C6"],
    severity: "medium",
    problem:
      "Warning is dark orange in light and yellow in dark. Danger, success and info also shift. Chips go from pale tint with dark text to deep tint with bright text. The status reads as a different colour in each theme.",
    evidence: "Meter and Timeline warning: light rgb(187, 77, 0), dark rgb(255, 185, 0). Danger: light rgb(231, 0, 11), dark rgb(251, 44, 54).",
    options: [
      o("Same value for icons, dots and bars", "One mid-tone per status that passes 3:1 on both surfaces, like the new chart palette. Chip text keeps a theme-specific step, because text on a tint cannot use one value in both themes and still pass 4.5:1."),
      o("Keep per-theme values", "Reword rule C9 to say the hue stays and the lightness may shift for contrast."),
    ],
    recommended: 0,
  },
  {
    id: "selected-states",
    title: "Selected looks different in almost every component",
    rules: ["C3", "K7", "C9"],
    severity: "medium",
    problem:
      "The same state, selected, has many looks. Segmented Control, Toggle Button and Side Navigation use a bordered tile. Tabs use accent text with an underline. Pill Tabs and Calendar use a pale wash in light and a deep solid block in dark. Tag Group uses solid accent. Pagination uses a wash that is almost invisible. Button Group offers four looks.",
    options: [
      o("Two patterns only", "Bordered tile for switchers and pickers (segmented, pills, pagination, tags, button group). Accent underline for page-level tabs. Solid accent only for a single strong choice, such as the chosen day in a calendar."),
      o("Solid accent everywhere", "Every selected item is a solid accent fill. Simple, but it puts many accent marks on a screen, against rule C3."),
      o("Leave it", "Each component keeps its own look."),
    ],
    recommended: 0,
  },
  {
    id: "small-targets",
    title: "Small click targets on close, remove and link elements",
    rules: ["S3"],
    severity: "medium",
    problem: "Close and remove buttons are 20×20 and text links are 20px tall. The rule is at least 24×24, and 44 on touch.",
    evidence: "Close Button xs 20×20, tag remove 20×20, Tree View chevron 20×20, Citation marker 16×16, links 20px tall.",
    options: [
      o("Keep the look, grow the hit area", "An invisible 24×24 hit area around each small control (44 on touch). Nothing moves visually."),
      o("Raise the visual minimum to 24", "The xs sizes become 24px. Slightly larger chips and notification headers."),
    ],
    recommended: 0,
  },
  {
    id: "tiny-text",
    title: "Text smaller than 12px",
    rules: ["T1", "C8"],
    severity: "low",
    problem: "A few components set 9 or 10px text. The type scale has one 10px style, text-micro-emphasis, and 9px is outside the scale. At these sizes initials, badges and day numbers are hard to read.",
    evidence: "Avatar initials 9 and 10px on xs and sm, Bottom Navigation badge 10px, Progress Circle label 10px.",
    options: [
      o("Minimum 12px", "Raise these to the caption step, 12px. On the xs avatar show an icon instead of initials."),
      o("Keep 10px, drop 9px", "The 10px micro style stays for the smallest marks. Only the 9px sizes go."),
    ],
    recommended: 0,
  },
  {
    id: "disabled-accent",
    title: "Disabled accent controls stay blue in light",
    rules: ["C3", "C9"],
    severity: "low",
    problem: "A disabled primary or tertiary action is a pale blue in light but neutral grey in dark. In light it still reads as an accent mark and can look clickable.",
    evidence: "Button (disabled primary), Countdown (Reset), Feedback Sheet (Send feedback).",
    options: [
      o("Neutral disabled in both themes", "Muted fill and muted text, no accent hue."),
      o("Keep the accent hue in both", "Make dark match light with a dimmed accent."),
    ],
    recommended: 0,
  },
  {
    id: "required-mark",
    title: "Required fields use a red asterisk",
    rules: ["K3"],
    severity: "low",
    problem: "Required fields are marked with a red asterisk. The rule from the books is the opposite: most fields are required, so mark the optional ones. The asterisk is also a colour-only cue.",
    evidence: "Form, Checkbox Group, Date Field.",
    options: [
      o("Mark optional instead", "Labels show (optional) where it applies. No asterisk."),
      o("Keep the asterisk", "Add a one-line legend to forms and reword rule K3."),
    ],
    recommended: 0,
  },
  {
    id: "neutral-tint",
    title: "Neutrals carry a blue tint",
    rules: ["C2"],
    severity: "low",
    problem:
      "The neutral scale is a cool blue-grey by design. In light, sunken panels and borders look bluish. In dark, the surfaces read as navy more than grey. This does not break a rule as written, so it is your call as the designer.",
    options: [
      o("Keep the cool tint", "It is part of the look. No change."),
      o("Halve the tint", "Lower the chroma of the neutral scale so surfaces read as grey with a slight cool cast."),
      o("Pure grey", "Remove the tint fully."),
    ],
    recommended: 0,
  },
  {
    id: "subtle-text-dark",
    title: "The quietest text is too faint on raised strips in dark",
    rules: ["C8", "C7"],
    severity: "medium",
    problem:
      "In dark, the third text level on the raised header strip of a framed card is below the contrast minimum. It carries real information: step counts, question numbers, helper lines. The same text passes in light.",
    evidence: "Plan Review, 4 steps, edit before it runs: 3.72:1 at 12px in dark (4.5:1 needed), 5.41:1 in light. The scan found the same value in 23 Agent UI components.",
    options: [
      o("Lighten the third text level in dark", "Raise the token one step so it reaches 4.5:1 on the raised strip as well as on the surface. One token change fixes every component."),
      o("Use the second text level on raised strips", "Keep the token and change the header helper lines to the secondary colour."),
    ],
    recommended: 0,
  },
  {
    id: "image-text",
    title: "Captions sit straight on images",
    rules: ["C8"],
    severity: "medium",
    problem:
      "White captions are placed directly on photos and bright gradients. On a light or saturated part of the picture the caption falls below the contrast minimum, and the result changes with every image.",
    evidence: "On the demo artwork: Swipe Deck title 3.7 to 4.2:1 at 20px, Coverflow captions 3.3 to 4.2:1 at 14px.",
    options: [
      o("Built-in scrim behind the caption", "A dark gradient under the caption area, part of the component, so any image works."),
      o("Caption strip under the image", "Move the caption off the image onto the surface, as Focus Cards does."),
    ],
    recommended: 0,
  },
  {
    id: "bg-text",
    title: "Animated and textured backgrounds leave no quiet zone for text",
    rules: ["C8", "L4"],
    severity: "medium",
    problem:
      "The background effects draw their pattern right behind the title and subtitle. Lines, dots and bright blobs cross the letters, so the small subtitle is hard to read.",
    evidence: "Dither Background subtitle is hard to read in both themes. Retro Grid lines cross the subtitle. Liquid Background subtitle sits on a bright blob in dark.",
    options: [
      o("Content scrim built into the background", "A soft fade to the surface colour behind the content slot. The pattern stays strong at the edges and calm behind the text."),
      o("Lower the pattern strength everywhere", "Simpler, but the effect loses its character."),
      o("Leave it to the page", "Document that text needs its own card on top."),
    ],
    recommended: 0,
  },
  {
    id: "ambient-motion",
    title: "Decorative effects move forever",
    rules: ["M2", "M1"],
    severity: "low",
    problem:
      "18 Pro effects keep moving while the page is at rest: rotating and curved text, marquees, beams, orbiting icons and the animated backgrounds. All of them stop when reduced motion is on, which is correct. With normal settings nothing ever comes to rest, and two of them on one screen compete for the eye.",
    evidence: "Measured over 0.7s at rest: Tilted Marquee 10.5% of pixels change, Liquid Background 9.4%, Aurora 8.1%, Marquee 3.7%, Rotating Text 1.3%. Under reduced motion all measure 0.",
    options: [
      o("Rest by default", "Loops run only while in view and pause on hover and focus. Text effects (Rotating Text, Curved Text, Slide to Confirm shimmer) stop after a few cycles. Add a usage rule: one ambient effect per screen."),
      o("Usage rule only", "No code change. The rules file says one ambient effect per screen and never next to text people must read."),
      o("Leave it", "They are opt-in marketing effects."),
    ],
    recommended: 0,
  },
  {
    id: "chart-palette",
    title: "Chart colours change with the theme on main",
    rules: ["C5", "C9"],
    severity: "high",
    problem:
      "On main today every chart series has one colour in light and another in dark: a dark step in light and a pale step in dark. The same series is a different colour when the theme changes, which goes against one base colour in both themes. PR 15 replaces this with one bright set of nine that stays the same in both themes. It is open and not merged.",
    evidence:
      "Main, light: teal-600, terracotta-600, yellow-700, sky-700, purple-600, emerald-700, rose-600, lime-800, indigo-600. Main, dark: the 400 step of each. PR 15, both themes: teal-600, orange-600, violet-500, amber-600, sky-600, pink-500, green-600, fuchsia-500, red-500. Every PR 15 colour measures at least 3:1 against both the white and the dark surface.",
    options: [
      o("Merge PR 15", "One bright set of nine in both themes. The three issues below are then decided on top of it."),
      o("Keep two sets", "Leave main as it is and reword rule C9 to leave charts out."),
    ],
    recommended: 0,
  },
  {
    id: "chart-oranges",
    title: "Two oranges sit next to each other in the PR 15 chart colours",
    rules: ["C5"],
    severity: "medium",
    problem:
      "In the PR 15 set, colour 2 is orange and colour 4 is amber. They are close in hue and almost equal in lightness, so in any chart with four or more series two of them look like the same colour.",
    evidence:
      "Orange-600 is oklch(64.6% 0.222 41) and amber-600 is oklch(66.6% 0.179 58): 17 degrees apart in hue, 2 points apart in lightness. Seen in Donut, Semi Donut, Drilldown, Sunburst, Treemap, Column, Multi Line, Streamgraph, Item, Variwide, Bar Race, Packed Bubble, Polar, Pyramid, Network Graph, Timeline, Multi Axis and Activity Rings.",
    options: [
      o("Move amber to slot 7", "The order becomes teal, orange, violet, sky, pink, green, amber, fuchsia, red. The first six are then at least 36 degrees apart in hue, so a chart with up to six series never shows two close colours. No colour value changes."),
      o("Swap amber for dark yellow", "Slot 4 becomes yellow-700. It is darker than orange, so the two also differ in grayscale. Checked: 4.92:1 on white, 3.69:1 on the dark surface."),
      o("Keep the order", "Leave it as it is and accept that orange and amber look alike."),
    ],
    recommended: 0,
  },
  {
    id: "chart-status-hues",
    title: "Red and green series that are not a status",
    rules: ["C5", "C6"],
    severity: "medium",
    problem:
      "The PR 15 set has red in slot 9 and green in slot 7, and a few charts are wired to those slots. So good news is drawn in red (Orders up 20%, a Good sleep score) and a neutral line is drawn in green. Red and green already mean danger and success in the system, so here they say something the data does not.",
    evidence:
      "Orders Chart uses chart-9 for This year. Sleep Score uses seriesColor(9) for the ring and all four bars. Pareto and Histogram draw the line with slot 7. On main today slot 9 is indigo and slot 7 is rose, so the red and green only appear with PR 15.",
    options: [
      o("One measure uses slot 1", "A chart that shows one measure takes teal, slot 1, by default. Red and green are used only when the data means bad or good, as Gauge and Waterfall already do."),
      o("Take red and green out", "The set becomes seven colours, and red and green stay with the status tokens only."),
      o("Keep as is", "Leave it and accept red for good news."),
    ],
    recommended: 0,
  },
  {
    id: "chart-mark-labels",
    title: "White labels on chart colours are below the contrast minimum",
    rules: ["C8"],
    severity: "medium",
    problem:
      "Several charts write a white label inside a coloured bar, tile, bubble or avatar. The chart colours are mid-tones, picked so they show on both surfaces, so white text on them falls below 4.5:1.",
    evidence:
      "White on the nine PR 15 colours measures 3.19:1 to 4.40:1. Dark ink on the same colours measures about 4.4:1 to 6.0:1. Measured in place: Bar Race labels 3.42 to 4.20:1, Treemap labels 2.77 to 3.50:1, Stage Bars 3.57:1 in dark.",
    options: [
      o("Label outside, ink inside", "Where there is room the label sits outside the mark in normal text colour. Where it must sit inside, it is dark ink in both themes."),
      o("Darker fills under labels", "Marks that carry a label use the active step of the colour, which is darker, and keep white text. Checked: white on the nine active steps measures 4.54:1 to 5.88:1. But those darker steps are only 3.1:1 to 3.6:1 against the dark surface."),
    ],
    recommended: 0,
  },
];
