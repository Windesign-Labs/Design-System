import { F, S, type Audit } from "./types";

/* Findings per component, keyed by catalog slug. A component is listed here
   only after it was looked at in light and dark. Nothing here changes a
   component: it is the problem statement and the options for each. */

const clean = (good: string, unchecked?: string): Audit => ({ findings: [], good, unchecked });

export const AUDIT: Record<string, Audit> = {
  // ─── Actions ──────────────────────────────────────────────────────────────
  button: {
    good: "Primary, secondary, tertiary and danger read as four clear levels. Labels are verbs.",
    findings: [
      S("accent-theme", "The primary fill is a different blue in light and dark."),
      S("disabled-accent", "The disabled primary is a pale blue block in light and still reads as an accent mark."),
      S("accent-text-dark", "The tertiary label is accent blue in light and a pale lavender in dark."),
    ],
  },
  "icon-button": clean("Three sizes, all 32px or larger, and the scan found no button without a name."),
  "link-button": {
    good: "Reads as a link, with an underline on hover.",
    findings: [
      S("accent-text-dark", "The label measures 3.44:1 on the dark surface."),
      S("small-targets", "The clickable area is 20px tall."),
    ],
  },
  "close-button": {
    good: "Clear cross in every size.",
    findings: [S("small-targets", "The xs size is 20×20.")],
  },
  "button-group": {
    good: "Joined corners and dividers are tidy.",
    findings: [
      F(
        "four-looks",
        "C3 K7 C8",
        "medium",
        "One component shows four different selected looks: grey tile, accent wash, solid accent and underline. A person cannot learn one meaning for selected. The accent-wash label is also below contrast in light.",
        "The label Week on the accent wash measures 4.13:1 in light (4.5:1 needed).",
        [
          ["Keep two looks", "Neutral tile as the default and solid accent for one strong choice. Remove the wash and the underline variants."],
          ["Keep all four", "Fix the wash contrast and write down when each variant is allowed."],
        ],
      ),
      S("selected-states", "Four selected looks inside one component."),
    ],
  },
  "social-button": {
    good: "Brand marks and labels follow each provider's wording.",
    findings: [
      F(
        "crash",
        "K4",
        "high",
        "The demo crashes with an error instead of showing a button. When the Google provider is missing, the whole component fails. A missing setup should give a working fallback or a clear state, not a crash.",
        "Console: useGoogleAuth must be used inside GoogleAuthProvider.",
        [
          ["Work without the provider", "Render the plain button and call onPress. The Google flow starts only when the provider is present."],
          ["Keep the requirement", "Wrap the demo in the provider and say so in the docs. The crash stays for anyone who forgets."],
        ],
      ),
    ],
  },
  "toggle-button": clean("Selected is a bordered tile, the same look as Segmented Control."),
  toolbar: {
    good: "Groups are separated by dividers and every tool has a name.",
    findings: [
      F(
        "link-accent",
        "C3",
        "low",
        "The Link tool is accent blue while every other tool is neutral, although it is not selected. The accent then stops meaning selected.",
        "",
        [
          ["Neutral like the others", "The accent appears only on the tool that is active."],
          ["Keep it", "Link stays blue as a link-style action."],
        ],
      ),
    ],
  },
  "copy-button": {
    good: "The tick after copying is clear feedback.",
    findings: [S("accent-text-dark", "The copy icon is accent blue in light and neutral grey in dark.")],
  },
  "floating-action-button": clean("One per screen, with a verb label in the extended size."),

  // ─── Forms ────────────────────────────────────────────────────────────────
  input: clean("Visible label, format-only placeholder, hint below."),
  textarea: clean("Visible label and it grows with the text."),
  "input-otp": {
    good: "Six clear cells with a strong focus ring.",
    findings: [
      F(
        "no-label",
        "K3",
        "medium",
        "The demo shows six empty boxes and nothing else. No label says what code to type or where it was sent, and there is no place for an error message.",
        "",
        [
          ["Add label, hint and error slots", "For example: Enter the 6-digit code, with a hint line saying where it was sent, and the error under the cells."],
          ["Keep it bare", "Require aria-label and fix only the demo."],
        ],
      ),
    ],
  },
  "file-upload": clean("Drop zone, file rows with progress, and a failed row with a retry."),
  "number-field": clean("Steppers are large enough and the unit sits inside the field."),
  "search-field": clean("Icon, clear button and shortcut hint are in the usual places."),
  "password-field": clean("Show and hide toggle, and the strength meter uses words with its bars."),
  form: {
    good: "One primary action at the end, Reset as secondary, errors inline with an icon.",
    findings: [S("required-mark", "Required fields carry a red asterisk.")],
  },
  "editable-text": {
    good: "Saves on Enter and cancels on Escape.",
    findings: [
      F(
        "no-affordance",
        "K7",
        "medium",
        "At rest the editable text looks like plain text. Nothing shows that it can be edited until the pointer is over it.",
        "",
        [
          ["Pencil on hover and focus, dotted underline at rest", "A quiet cue that is always there, and a clear one when you reach it."],
          ["Pencil always visible", "A small pencil icon after the text at all times."],
        ],
      ),
    ],
  },
  "phone-field": clean("Country picker and number format work together."),
  "mentions-input": {
    good: "The suggestion list follows the caret and mentions are easy to tell apart.",
    findings: [
      F(
        "resize-grip",
        "K7",
        "low",
        "The browser's resize grip shows in the corner. Textarea hides the grip and grows by itself, so the two text areas behave differently.",
        "",
        [
          ["Match Textarea", "Hide the grip and grow with the text."],
          ["Show the grip on both", "Textarea gets the grip too."],
        ],
      ),
    ],
  },

  // ─── Selection ────────────────────────────────────────────────────────────
  select: {
    good: "The chosen row has a tick and a soft fill.",
    findings: [
      F(
        "list-width",
        "L5",
        "low",
        "The open list is narrower than the field, so the right edges do not line up and the list looks like it belongs to something else.",
        "List about 260px under a field about 320px.",
        [
          ["List at least as wide as the field", "The minimum width of the list is the width of the trigger."],
          ["Leave it", "The list keeps its content width."],
        ],
      ),
    ],
  },
  checkbox: {
    good: "Box, tick and label are aligned; the label is clickable.",
    findings: [S("two-accents", "The checked fill is the lighter blue, not the Button blue.")],
  },
  "checkbox-card": {
    good: "The whole card is the target.",
    findings: [
      F(
        "cut-description",
        "K4",
        "medium",
        "The description is cut after one line with three dots, although the card has room to wrap. The cut part is the text that explains the choice.",
        "Demo shows: One summary every morni…",
        [
          ["Wrap to two lines, then clamp", "Most descriptions fit. Very long ones still end with three dots."],
          ["Keep one line", "Show the full text in a tooltip on hover and focus."],
        ],
      ),
    ],
  },
  radio: {
    good: "Dot and label are aligned; arrow keys move the choice.",
    findings: [S("two-accents", "The selected dot is the lighter blue, not the Button blue.")],
  },
  "radio-card": {
    good: "Selected card has an accent border and a filled dot.",
    findings: [
      F(
        "faint-border",
        "C8",
        "low",
        "In dark, the border of an unselected card is very faint against the surface. The border is the edge of the control and should reach 3:1.",
        "",
        [
          ["Stronger border in dark", "Unselected cards use the stronger line token."],
          ["Fill the card", "Give cards a sunken fill so they do not depend on the border."],
        ],
      ),
      F(
        "cut-description",
        "K4",
        "low",
        "Title and description are limited to one line each, the same as Checkbox Card.",
        "",
        [
          ["Wrap to two lines, then clamp", "Same fix as Checkbox Card."],
          ["Keep one line", "Tooltip for the full text."],
        ],
      ),
    ],
  },
  switch: {
    good: "On and off differ by position as well as colour.",
    findings: [
      F(
        "off-tint",
        "C2 K4",
        "low",
        "In light, the off track is a pale blue, so off looks like a weaker on.",
        "",
        [
          ["Neutral grey off track", "Blue then only means on."],
          ["Keep the tint", "Add an outline to the off track."],
        ],
      ),
      S("two-accents", "The on track is the lighter blue, not the Button blue."),
    ],
  },
  "switch-card": {
    good: "The whole card is the target.",
    findings: [
      F(
        "cut-description",
        "K4",
        "medium",
        "The description is cut after one line with three dots, the same as Checkbox Card.",
        "Demo shows: Save drafts while you …",
        [
          ["Wrap to two lines, then clamp", "Same fix as Checkbox Card."],
          ["Keep one line", "Tooltip for the full text."],
        ],
      ),
    ],
  },
  "segmented-control": clean("This is the reference look for selected: a bordered tile on a sunken track."),
  slider: {
    good: "Value label and range ends are visible.",
    findings: [
      F(
        "thin-track",
        "S3 C8",
        "medium",
        "The thumb and track give a hit area 16px tall, and the unfilled part of the track is a 1px hairline that is hard to see.",
        "",
        [
          ["24px hit area and a 4px track", "The unfilled track becomes a muted bar. Nothing else moves."],
          ["Only grow the hit area", "The hairline stays."],
        ],
      ),
      S("two-accents", "The filled track is the lighter blue, not the Button blue."),
    ],
  },
  combobox: clean("Filters as you type and groups have headings."),
  "multi-select": {
    good: "Chosen people are removable tags inside the field.",
    findings: [
      F(
        "chevron-outside",
        "L5 K7",
        "high",
        "The chevron button sits outside the field, well to the right of its border, in both themes. It looks detached from the control.",
        "Seen in light and dark at 1280px wide.",
        [
          ["Chevron inside the field, at the end", "Same place as Select and Combobox."],
          ["Remove the chevron", "Typing opens the list."],
        ],
      ),
      S("small-targets", "The remove buttons on tags are 20×20."),
    ],
  },
  "tag-group": {
    good: "Tags wrap well and removal is one click.",
    findings: [
      F(
        "solid-selected",
        "C3",
        "medium",
        "Selected tags are solid accent blocks. A few selected tags put several loud accent marks in one row, and the look differs from the bordered tile used elsewhere.",
        "",
        [
          ["Tile with accent border and a tick", "Quieter, and the tick means the state is not colour-only."],
          ["Keep solid", "Use it only where one tag can be selected."],
        ],
      ),
      S("selected-states", "Selected is a solid accent block."),
      S("small-targets", "The remove buttons are 20×20."),
    ],
  },
  "checkbox-group": {
    good: "Group label, hint, and an error with icon and text.",
    findings: [S("required-mark", "The group label carries a red asterisk.")],
  },
  "color-picker": {
    good: "Area, hue strip, hex field and swatches cover the usual ways to pick.",
    findings: [
      F(
        "unnamed-swatches",
        "K6 S3",
        "medium",
        "The swatches are 22×22 buttons with no name. A screen reader says only button, and they are under the 24px minimum.",
        "",
        [
          ["Name and size", "Each swatch gets an aria-label with the colour name or hex, and a 24px hit area."],
          ["Name only", "Keep 22px and add the label."],
        ],
      ),
      F(
        "many-radii",
        "S1",
        "low",
        "Eight different corner radii appear inside one picker, from 3 to 24px.",
        "",
        [
          ["Three nested radii", "Panel, control and swatch, each one step smaller."],
          ["Leave it", "No change."],
        ],
      ),
    ],
  },
  rating: clean("Stars are large enough and the read-only size is clearly smaller."),
  "tree-select": clean("The path of the chosen item is shown in a quieter tone."),

  // ─── Navigation ───────────────────────────────────────────────────────────
  tabs: {
    good: "Selected is accent text with an underline; counts sit in quiet badges.",
    findings: [S("accent-text-dark", "The selected tab label turns pale lavender in dark.")],
  },
  "pill-tabs": {
    good: "Pills are easy targets.",
    findings: [
      F(
        "theme-look",
        "C9 C3",
        "medium",
        "The selected pill is a pale accent wash in light and a deep solid accent block in dark. One state has two different looks.",
        "",
        [
          ["Bordered tile in both themes", "The same look as Segmented Control."],
          ["Solid accent in both themes", "Stronger, and one more accent block per tab row."],
        ],
      ),
      S("selected-states", "Pale wash in light, deep solid in dark."),
    ],
  },
  breadcrumb: {
    good: "The current page is plain text and the rest are links.",
    findings: [S("small-targets", "Each link is 20px tall.")],
  },
  pagination: {
    good: "Previous and Next are named and disabled at the ends.",
    findings: [
      F(
        "faint-current",
        "L7 C8",
        "medium",
        "The current page is a very faint wash in light. It is hard to see which page you are on. There is also a wide gap between the arrows and the page numbers.",
        "",
        [
          ["Bordered tile for the current page", "The same look as Segmented Control, and the arrows sit next to the numbers."],
          ["Solid accent for the current page", "Loud but unmistakable."],
        ],
      ),
      S("selected-states", "Current page is an almost invisible wash."),
    ],
  },
  "tree-view": {
    good: "Indent guides and icons make the levels clear.",
    findings: [S("small-targets", "The expand chevron is 20×20 and faint.")],
  },
  menubar: clean("Menus open in place with shortcuts aligned at the end."),
  "navigation-menu": clean("Panels show an icon, a title and one line for each link."),
  stepper: {
    good: "Step titles and descriptions are easy to read.",
    findings: [
      F(
        "many-accents",
        "C3",
        "medium",
        "Completed steps are solid accent tiles joined by accent lines. The scan counted 11 accent marks in one stepper, and the rule is 3 to 5 for a whole screen. The current step, which matters most, is the quieter outlined one.",
        "",
        [
          ["Only the current step is accent", "Completed steps become neutral tiles with a tick and the lines go neutral."],
          ["Keep accent on completed steps", "Make only the connecting lines neutral."],
        ],
      ),
      S("two-accents", "Step tiles use the lighter blue next to a Button in the darker blue."),
      S("accent-text-dark", "The current step number measures 3.44:1 in dark."),
    ],
  },
  link: {
    good: "Underlined, with an icon for links that leave the page.",
    findings: [
      S("accent-text-dark", "Inline links measure 3.44:1 on the dark surface."),
      S("small-targets", "The clickable area is 20px tall."),
    ],
  },
  "bottom-navigation": {
    good: "The active item has a top line, a filled icon and a bold label, so it does not depend on colour.",
    findings: [S("tiny-text", "The badge count is 10px.")],
  },
  "skip-link": clean("Appears on the first Tab press and jumps to the content."),
  "side-navigation": clean("The current item is a bordered tile with an accent bar; groups open and close."),
  "table-of-contents": clean("The outline follows the section you are reading."),

  // ─── Feedback ─────────────────────────────────────────────────────────────
  notification: {
    good: "Status icon, title, time and message in a calm neutral card.",
    findings: [S("small-targets", "The close button is 20×20.")],
  },
  announcement: {
    good: "One clear action and a way to dismiss.",
    findings: [S("small-targets", "The close button is 20×20.")],
  },
  "status-dot": clean("Every dot has a word next to it."),
  citation: {
    good: "The marker sits inline without breaking the line height.",
    findings: [
      F(
        "tiny-marker",
        "S3 T1 C8",
        "medium",
        "The marker is a 16×16 target with a 10px number. In dark the chip almost disappears into the surface.",
        "",
        [
          ["Larger hit area, 11px number, stronger chip in dark", "The marker looks nearly the same, and can be hit and read."],
          ["Fix only the dark fill", "Size stays."],
        ],
      ),
    ],
  },
  "progress-bar": clean("Label, percent and a line of detail; the fill is a quiet neutral."),
  meter: {
    good: "Each level has a word (Nearly full, Critical) as well as a colour.",
    findings: [S("status-theme", "Warning is dark orange in light and yellow in dark.")],
  },
  spinner: {
    good: "Sizes match the control sizes.",
    findings: [
      F(
        "faint-small",
        "C8",
        "low",
        "The two smallest spinners are faint on the dark surface.",
        "",
        [
          ["Thicker stroke on the small sizes", "The arc stays visible at 12 and 16px."],
          ["Leave it", "No change."],
        ],
      ),
    ],
  },
  skeleton: clean("Shapes match the content they stand for."),
  "empty-state": clean("Says what is missing and offers one next step."),
  alert: {
    good: "All alerts share one calm surface and differ by icon, so status is not colour-only.",
    findings: [
      S("status-theme", "The status icons change colour between themes."),
      S("accent-text-dark", "Remind me later is accent blue in light and white in dark."),
    ],
  },
  "progress-circle": {
    good: "The value is in the middle of the ring.",
    findings: [S("tiny-text", "The label inside the small ring is 10px.")],
  },

  // ─── Overlays ─────────────────────────────────────────────────────────────
  tooltip: clean("The trigger is a normal button with hover and focus states.", "The scan could not catch the tooltip open. Please hover it once on the demo."),
  dropdown: {
    good: "The menu opens under the trigger with clear rows.",
    findings: [
      F(
        "bare-trigger",
        "K7",
        "medium",
        "The trigger in the demo is bare text: no border, no chevron and no hover change. It does not look clickable.",
        "",
        [
          ["Default trigger is a secondary Button with a chevron", "Anyone using Dropdown gets a trigger that looks pressable."],
          ["Fix the demo only", "The component keeps accepting any trigger."],
        ],
      ),
    ],
  },
  dialog: clean("Header, body and action strip are separated; Cancel and Save are in the usual order."),
  "alert-dialog": clean("Says what will be lost, focuses Cancel first, and the danger button is the same red in both themes."),
  drawer: {
    good: "Title, scrolling body and a fixed action strip.",
    findings: [
      F(
        "native-radios",
        "S3",
        "low",
        "The demo uses the browser's own 13×13 radio inputs instead of the system Radio.",
        "",
        [
          ["Use Radio in the demo", "A demo-only change."],
          ["Leave it", "No change."],
        ],
      ),
    ],
  },
  popover: clean("Small form with a label, one switch and one action."),
  "hover-card": {
    good: "The card repeats who the person is and adds two facts.",
    findings: [
      S("accent-text-dark", "The mention link measures 3.44:1 in dark."),
      S("small-targets", "The mention is 20px tall."),
    ],
  },
  "context-menu": clean("The hint says how to open it with mouse, touch and keyboard."),
  menu: {
    good: "Sections, shortcuts, a submenu arrow, and Delete in red with an icon.",
    findings: [
      F(
        "disabled-dark",
        "C8",
        "low",
        "The disabled item (Redo) is almost invisible in dark.",
        "",
        [
          ["Disabled text one step brighter in dark", "Still clearly off, but readable."],
          ["Leave it", "No change."],
        ],
      ),
    ],
  },
  tour: {
    good: "Step count, title, one short paragraph, Skip and Next.",
    findings: [S("accent-text-dark", "Skip tour is accent blue in light and white in dark.")],
  },
  "bottom-sheet": clean("Handle, title, close button and a fixed action strip."),

  // ─── Data display ─────────────────────────────────────────────────────────
  avatar: {
    good: "Photo and initials share the same sizes.",
    findings: [
      S("tiny-text", "Initials are 9 and 10px on the two smallest sizes."),
      F(
        "mixed-fallback",
        "C5",
        "low",
        "Some initials get a pastel colour and others a neutral grey, with no visible rule.",
        "",
        [
          ["Always a pastel picked from the name", "The same person always gets the same colour."],
          ["Always neutral", "Colour is kept for photos."],
        ],
      ),
    ],
  },
  badge: clean("Short labels in two clear levels."),
  chip: {
    good: "Every status chip has a word.",
    findings: [S("status-theme", "Pale tint with dark text in light; deep tint with bright text in dark.")],
  },
  kbd: clean("Keys look like keys and stay readable in both themes."),
  divider: clean("Plain, labelled and strong variants."),
  table: clean("Quiet header, even rows, numbers aligned to the end."),
  carousel: clean("Arrows, a position ruler and a count; the first arrow is disabled at the start."),
  list: clean("Selected row has a soft fill as well as the tick."),
  "description-list": clean("Label and value columns line up."),
  timeline: {
    good: "Each event has an icon or dot, a title and a time.",
    findings: [S("status-theme", "The warning dot is dark orange in light and yellow in dark.")],
  },
  image: clean("A failed load keeps its frame and shows the alt text."),
  "avatar-group": {
    good: "The overflow count is the same size as the avatars.",
    findings: [
      F(
        "cut-initials",
        "T1",
        "medium",
        "Each avatar covers part of the one before it, so the initials are cut: SP reads as SI and AL reads as AI. In light there is no ring between avatars, so they merge into one shape.",
        "",
        [
          ["Smaller overlap and a ring in the surface colour", "Initials stay whole and each avatar has an edge in both themes."],
          ["One letter when stacked", "Keep the overlap and show only the first initial."],
        ],
      ),
    ],
  },
  "code-block": {
    good: "File name, language tag, line numbers and a highlighted line.",
    findings: [S("accent-text-dark", "The copy icon is accent blue in light and neutral grey in dark.")],
  },
  text: {
    good: "The scale steps are clearly different from each other.",
    findings: [S("status-theme", "Published, Draft and Failed change colour between themes.")],
  },
  prose: {
    good: "Comfortable line length and spacing.",
    findings: [S("accent-text-dark", "Links inside prose use the accent that measures 3.44:1 in dark.")],
  },
  truncate: clean("One-line and two-line cuts, with the full text on hover or focus."),
  format: clean("Relative time and numbers follow the locale."),
  "virtual-list": clean("Rows keep one height, so scrolling does not jump."),
  countdown: {
    good: "Digits are tabular, so the layout does not shake as they change.",
    findings: [S("disabled-accent", "The disabled Reset is pale blue in light and grey in dark.")],
  },

  // ─── Layout ───────────────────────────────────────────────────────────────
  card: clean("Header, body and footer areas are separated by tone. The surface order is being changed in the analytics redesign PR, so it is not judged here."),
  accordion: clean("Plus and minus show the state and the whole row is the target."),
  resizable: {
    good: "Panels keep their minimum sizes.",
    findings: [
      F(
        "faint-handle",
        "K7",
        "low",
        "The drag handles are a 1px line with a small pale grip. It is easy to miss that the panels can be resized.",
        "",
        [
          ["Stronger grip on hover and focus", "The line thickens and takes the accent while the pointer is over it, with the resize cursor."],
          ["Leave it", "No change."],
        ],
      ),
    ],
  },
  "scroll-area": clean("Thin scrollbars that appear only when needed."),
  stack: clean("Layout helper; nothing to judge visually."),
  grid: clean("Layout helper; nothing to judge visually."),
  container: clean("Layout helper; nothing to judge visually."),

  // ─── Dates ────────────────────────────────────────────────────────────────
  "date-range-picker": {
    good: "Presets on the side and two months next to each other.",
    findings: [S("selected-states", "The chosen range uses the Range Calendar look: pale in light, deep solid in dark.")],
  },
  "date-picker": {
    good: "The typed date, Cancel and Apply sit under the calendar.",
    findings: [S("selected-states", "The chosen day is a pale wash in light and a deep solid block in dark.")],
  },
  "meeting-scheduler": clean("One trigger that names the action.", "The scan did not open the scheduler panel."),
  "date-field": {
    good: "Segments for day, month and year, and an error with icon, text and a red border.",
    findings: [S("required-mark", "Deadline carries a red asterisk.")],
  },
  "time-field": clean("Covers 12 and 24 hour clocks, seconds, limits, disabled and right-to-left."),
  calendar: {
    good: "Month and year can be jumped from the title.",
    findings: [
      F(
        "selected-day",
        "C9 L7",
        "medium",
        "The chosen day is a pale blue tile with dark text in light, and a deep solid blue tile in dark. One state has two looks, and the light one is weak.",
        "",
        [
          ["Solid accent with white text in both themes", "A single chosen day is one strong choice, so the solid look fits."],
          ["Bordered tile in both themes", "The same look as Segmented Control."],
        ],
      ),
      F(
        "unavailable",
        "K4",
        "low",
        "Days that cannot be picked (weekends in the demo) are only slightly lighter than the others.",
        "",
        [
          ["Clearer disabled days", "The disabled text tone, no hover, and an optional strike."],
          ["Leave it", "No change."],
        ],
      ),
      S("selected-states", "Pale wash in light, deep solid in dark."),
    ],
  },
  "range-calendar": {
    good: "Start, end and the days between read as one band.",
    findings: [S("selected-states", "The range band is pale in light and deep solid in dark.")],
  },
  "time-picker": clean("Type a time or pick a slot."),
  "date-time-picker": {
    good: "Date and time are set in one panel.",
    findings: [
      F(
        "cut-popover",
        "K4",
        "high",
        "When there is not enough room above the field, the panel is cut at the bottom. The Time row and the Done button are half hidden and hard to reach.",
        "Seen at a window 1100×760 in both themes.",
        [
          ["Flip or scroll", "Open below when there is more room there. If neither side fits, the calendar scrolls and the Time row and Done stay fixed at the bottom."],
          ["Centred dialog on short windows", "Under a set height the picker opens as a dialog."],
        ],
      ),
    ],
  },
  schedule: {
    good: "Today is marked and Day and Week switch with a segmented control.",
    findings: [
      F(
        "short-events",
        "S3 T1",
        "medium",
        "A 15-minute event is a strip 10px tall and its title is cut to Stan…. It is hard to read and hard to click.",
        "Target measured 108×10.",
        [
          ["Minimum event height of 20px", "Short events show the title only, and the time moves to the tooltip."],
          ["Keep true height", "Full details in a tooltip on hover and focus."],
        ],
      ),
      S("status-theme", "Event colours are pale tints in light and deep tints in dark."),
      S("accent-text-dark", "The week arrows are accent blue in light and neutral in dark."),
    ],
  },
};
