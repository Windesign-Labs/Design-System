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
        "The label Week on the accent wash measures 4.13:1 in light (4.5:1 needed). The QA hover check also reports that hovering the selected item changes almost nothing.",
        [
          ["Keep two looks", "Neutral tile as the default and solid accent for one strong choice. Remove the wash and the underline variants."],
          ["Keep all four", "Fix the wash contrast and write down when each variant is allowed."],
        ],
      ),
      S("selected-states", "Four selected looks inside one component."),
    ],
  },
  "social-button": {
    good: "The provider name, logo and label come from one prop, so a sign-in stack stays consistent.",
    findings: [
      F(
        "brand-fills",
        "C3 K1",
        "low",
        "By default each button is filled with a solid colour: blue for Google, black for GitHub. A sign-in stack then has several loud buttons, and the blue one looks like the primary action of the page. Auth Card shows the same providers as quiet outlined buttons.",
        "The Google fill is the system accent: rgb(39, 69, 245) in light, rgb(56, 97, 255) in dark.",
        [
          ["Outlined by default", "The white appearance, with each provider's own colour mark, becomes the default. The solid fills stay as an option."],
          ["Keep the fills", "Document that a page with its own primary button should use the outlined look."],
        ],
      ),
      S("accent-theme", "The Google fill is a different blue in light and dark."),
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
      F("today-not-marked", "L7", "medium", "Today is not marked. It looks like every other day, so it is hard to see where you are in the month.", "Checked on 7 December 2026: the cell is tagged as today but has no style of its own.", [["Ring around today", "A thin neutral ring, kept when another day is selected."], ["Dot under the number", "A small accent dot under today."]]),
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

  // ─── Pro ───────────────────────────────────────────────────
  "command-palette": clean("Groups, shortcut hints and footer hints are all in place when open."),
  "toast": clean("Icon, title and one action. Status has a word, not only a colour."),
  "step-wizard": {
    good: "Only the current step is accent, which is the look recommended for Stepper.",
    findings: [
      F(
        "position-three-ways",
        "L6",
        "low",
        "The position is shown three ways on one card: the numbered circles, the line Step 1 of 3, and 1 / 3 in the footer.",
        "",
        [
          ["Remove the footer counter", "The circles and the Step 1 of 3 line stay. The footer keeps only Back and Continue."],
          ["Circles only", "Remove both counters. On a phone the step names are short, so the line helps there."],
        ],
      ),
    ],
  },
  "stat-card": {
    good: "The change chip has an arrow, a sign and a colour, so it does not depend on colour alone.",
    findings: [
      F(
        "accent-sparkline",
        "C5 C3",
        "medium",
        "The sparklines are drawn in the accent blue. The accent is for actions and selection, so a row of three cards adds three large accent marks that are not clickable.",
        "",
        [
          ["Use the first chart colour", "Sparklines take the chart palette, the same as every other chart."],
          ["Neutral ink line", "A grey line. The change chip already carries good or bad."],
        ],
      ),
    ],
  },
  "animated-number": clean("Digits roll once and stop. Stops under reduced motion."),
  "text-generate": clean("Text appears once and rests."),
  "shimmer-text": clean("Used for loading text only. Stops under reduced motion."),
  "scramble-text": clean("Scrambles once and settles on the real text."),
  "rotating-text": { good: "The changing word is the only accent mark.", findings: [S("ambient-motion", "The word keeps rotating for as long as the page is open."), S("accent-text-dark", "The rotating word is accent text.")] },
  "split-flap": clean("Reads as a departure board; digits are large and clear.", "Under reduced motion the scan still saw a small change (0.11% of pixels). It may be the value updating, not an animation. Needs a manual look."),
  "text-highlighter": {
    findings: [
      F(
        "pale-wash",
        "C8",
        "low",
        "In light, the highlight wash is so pale that the marked words barely stand out from the rest of the paragraph. The highlight is the whole point of the component.",
        "",
        [
          ["Stronger wash in light", "About double the tint, still behind dark text that passes contrast."],
          ["Leave it", "Keep the quiet look."],
        ],
      ),
    ],
  },
  "variable-font-hover": clean("Text is readable at rest.", "Pointer-driven effect: the scan looked at the resting state only."),
  "curved-text": { good: "Text on the curve is readable.", findings: [S("ambient-motion", "The ring of text rotates forever.")] },
  "stateful-button": clean("Idle, loading and done are three clear states with words.", "Pointer-driven effect: the scan looked at the resting state only."),
  "hold-button": {
    findings: [
      F(
        "no-danger-cue",
        "K1 K4",
        "medium",
        "Hold to delete project looks exactly like Hold to deploy at rest. The destructive action shows red only while it is being held, so nothing warns before the press.",
        "",
        [
          ["Danger look at rest", "The destructive variant uses the danger text and border colour before it is pressed. The red fill while holding stays."],
          ["Danger icon only", "Add a bin icon and keep the neutral colours."],
        ],
      ),
      F(
        "no-hover-dark",
        "K4",
        "low",
        "In dark, moving the pointer over the button changes almost nothing, so it does not feel pressable before the hold starts.",
        "Reported by the QA hover check on the dark theme at 1440px. Light passes.",
        [
          ["A visible hover fill", "The muted tone on hover, in both themes."],
          ["Leave it", "The hold fill is the feedback."],
        ],
      ),
    ],
    unchecked: "The hold animation itself was not judged.",
  },
  "slide-to-confirm": { good: "The label says what sliding will do.", findings: [S("ambient-motion", "The label shimmers forever at rest.")], unchecked: "Pointer-driven effect: the scan looked at the resting state only." },
  "magnetic": clean("Buttons look normal at rest.", "Pointer-driven effect: the scan looked at the resting state only."),
  "click-spark": clean("Nothing shows until a click.", "Pointer-driven effect: the scan looked at the resting state only."),
  "confetti": clean("Fires once on a real success and does nothing under reduced motion, so pair it with a message.", "Pointer-driven effect: the scan looked at the resting state only."),
  "squish-switch": {
    findings: [
      F(
        "second-switch",
        "L6 K7",
        "low",
        "This is a second switch component next to Switch, with its own look. Two switches in one system means two looks for one job.",
        "",
        [
          ["Make it an option of Switch", "The squish motion becomes a prop on Switch, so there is one component and one look."],
          ["Keep both", "Mark Squish Switch as a showcase effect in the docs."],
        ],
      ),
      S("two-accents", "On is the lighter blue."),
    ],
  },
  "border-beam": {
    findings: [
      F(
        "faint-beam",
        "C8 C9",
        "low",
        "In light the moving beam is almost invisible. In dark it is clear. The effect only works in one theme.",
        "",
        [
          ["Stronger beam in light", "Use the accent at full strength on the light surface."],
          ["Leave it", "Accept a quieter effect in light."],
        ],
      ),
      S("ambient-motion", "The beam travels around the card forever."),
    ],
  },
  "spotlight-card": clean("Cards read well without the effect.", "Pointer-driven effect: the scan looked at the resting state only."),
  "tilt-card": clean("Card content is readable at rest.", "Pointer-driven effect: the scan looked at the resting state only."),
  "expandable-cards": clean("Cards are clear at rest.", "Hover feedback and the open state were not checked."),
  "swipe-deck": { good: "Two labelled buttons give a way to act without swiping.", findings: [S("image-text", "The title sits straight on the artwork.")], unchecked: "Pointer-driven effect: the scan looked at the resting state only." },
  "focus-cards": clean("Captions sit on their own strip, not on the image.", "Pointer-driven effect: the scan looked at the resting state only."),
  "dynamic-island": clean("Compact and expanded states both have a clear title.", "Pointer-driven effect: the scan looked at the resting state only."),
  "scroll-navbar": clean("Links and the action are readable at the top of the page.", "Scroll-driven effect: the scan looked at the first screen only."),
  "flowing-menu": clean("Large, readable items.", "Pointer-driven effect: the scan looked at the resting state only."),
  "follow-tooltip": {
    findings: [
      F(
        "cut-initials",
        "C8 K6",
        "medium",
        "The avatars overlap so much that the initials are cut, the same problem as Avatar Group.",
        "",
        [
          ["Smaller overlap and a ring", "Same fix as Avatar Group: initials stay whole and each avatar has an edge."],
          ["Leave it", "The tooltip names each person on hover."],
        ],
      ),
    ],
    unchecked: "Pointer-driven effect: the scan looked at the resting state only.",
  },
  "link-preview": { findings: [S("accent-text-dark", "The link is accent text and measures 3.44:1 in dark.")], unchecked: "The preview card on hover was not checked." },
  "fan-menu": { findings: [S("two-accents", "The trigger is the lighter blue in light.")], unchecked: "Pointer-driven effect: the scan looked at the resting state only." },
  "mega-menu": clean("Triggers are clear at rest.", "The open panels were not checked."),
  "vanish-input": {
    findings: [
      F(
        "placeholder-label",
        "K3",
        "low",
        "The placeholder is the only label. Once you type, nothing says what the field is for.",
        "",
        [
          ["Visible label above", "A short label over the field. The placeholder becomes an example."],
          ["Keep it bare", "Require an aria-label and document that it is for chat-style inputs only."],
        ],
      ),
      S("disabled-accent", "The disabled send button is a pale accent."),
    ],
  },
  "halo-input": clean("The glow follows focus and the field keeps its border."),
  "multi-step-loader": clean("Each step has words and a state.", "Under reduced motion the scan still saw change, which is expected because the steps advance. Not judged further."),
  "scan-loader": {
    findings: [
      F(
        "label-on-pixels",
        "C8",
        "low",
        "The label and the percent sit on top of the moving pixels, so the text is busy to read.",
        "",
        [
          ["Solid strip for the label", "A surface-coloured strip at the bottom holds the label and percent."],
          ["Leave it", "Accept it for a short loading state."],
        ],
      ),
    ],
  },
  terminal: { good: "Window chrome is quiet and the output is easy to scan.", findings: [S("accent-text-dark", "The prompt sign is accent text and measures 3.73:1 in dark."), S("status-theme", "The status colours change between themes.")] },
  "animated-list": clean("New rows slide in one at a time. Stops under reduced motion."),
  marquee: { good: "Stops under reduced motion.", findings: [S("ambient-motion", "The row scrolls forever.")] },
  coverflow: { good: "Arrows and a caption under the deck name the current card.", findings: [S("image-text", "The small captions sit straight on the artwork.")] },
  "compare-slider": clean("Handle and both labels are clear.", "Pointer-driven effect: the scan looked at the resting state only."),
  "image-trail": clean("Nothing shows at rest.", "Pointer-driven effect: the scan looked at the resting state only."),
  lens: { findings: [S("subtle-text-dark", "The hint line is 3.72:1 in dark.")], unchecked: "Pointer-driven effect: the scan looked at the resting state only." },
  "app-folder": clean("Icons have names under them.", "Pointer-driven effect: the scan looked at the resting state only."),
  "tracing-beam": clean("Text column keeps a readable width.", "Scroll-driven effect: the scan looked at the first screen only."),
  "scroll-progress": clean("A thin bar that does not cover content.", "Scroll-driven effect: the scan looked at the first screen only."),
  "sticky-scroll-reveal": {
    findings: [
      F(
        "duplicate-keys",
        "K5",
        "medium",
        "The demo logs a console error about duplicate React keys. Duplicate keys can make the wrong panel show while scrolling.",
        "Console: Encountered two children with the same key.",
        [
          ["Give each item a unique key", "A code fix in the component or its demo. Nothing changes visually."],
          ["Leave it", "Not recommended: it is an error."],
        ],
      ),
    ],
    unchecked: "Scroll-driven effect: the scan looked at the first screen only.",
  },
  "scroll-text-reveal": clean("Words are readable before and after the reveal.", "Scroll-driven effect: the scan looked at the first screen only."),
  "progressive-blur": clean("The blur fades content without hiding the first lines.", "Scroll-driven effect: the scan looked at the first screen only."),
  "page-transition": clean("Both pages have a clear title.", "The transition itself was not judged."),
  "aurora-background": { good: "Title and subtitle stay readable. Stops under reduced motion.", findings: [S("ambient-motion", "The glow drifts forever.")] },
  "flickering-grid": { good: "The grid is faint enough behind the text.", findings: [S("ambient-motion", "Cells flicker forever.")] },
  "retro-grid": { findings: [S("bg-text", "Grid lines run through the subtitle."), S("ambient-motion", "The grid scrolls forever.")] },
  meteors: { good: "Sparse streaks; the text stays readable.", findings: [S("ambient-motion", "Meteors fall forever.")] },
  "background-beams": { findings: [S("bg-text", "Beams pass behind the title."), S("ambient-motion", "Beams travel forever.")] },
  "light-rays": { good: "Rays stay soft behind the text.", findings: [S("ambient-motion", "The rays shift forever.")] },
  "dither-background": { findings: [S("bg-text", "The dot pattern runs behind the subtitle. This is the hardest one to read, in both themes."), S("ambient-motion", "The pattern moves forever.")] },
  "liquid-background": { findings: [S("bg-text", "In dark the subtitle sits on a bright blob."), S("ambient-motion", "The colours flow forever.")] },
  hyperspeed: { good: "The centre stays dark, so the title is readable.", findings: [S("ambient-motion", "The road moves forever.")] },
  "shooting-stars": clean("Very sparse; the text stays readable."),
  "smooth-cursor": clean("Nothing shows at rest.", "Pointer-driven effect: the scan looked at the resting state only."),
  "target-cursor": clean("Nothing shows at rest.", "Pointer-driven effect: the scan looked at the resting state only."),
  "splash-cursor": clean("Nothing shows at rest.", "Pointer-driven effect: the scan looked at the resting state only."),
  "pixel-trail": clean("Nothing shows at rest.", "Pointer-driven effect: the scan looked at the resting state only."),
  globe: { good: "Stops under reduced motion.", findings: [S("ambient-motion", "The globe turns forever.")] },
  "world-map": clean("Labels are 11px and readable."),
  "icon-cloud": { good: "Stops under reduced motion.", findings: [S("ambient-motion", "The cloud turns forever.")] },
  "orbiting-circles": { findings: [S("ambient-motion", "The icons orbit forever."), S("two-accents", "The centre uses the lighter blue.")] },
  "tilted-marquee": { good: "Stops under reduced motion.", findings: [S("ambient-motion", "The largest moving area in the system: 10.5% of pixels change at rest.")] },
  "animated-beam": clean("Beams show a real connection between two things. Stops under reduced motion."),
  "gravity-box": { findings: [S("status-theme", "The chips are pale tints in light and deep tints in dark.")], unchecked: "Pointer-driven effect: the scan looked at the resting state only." },
  "falling-text": { findings: [S("accent-text-dark", "The accent words measure 3.44:1 in dark.")], unchecked: "Pointer-driven effect: the scan looked at the resting state only." },
  "ballpit": clean("Purely decorative. Stops under reduced motion.", "Pointer-driven effect: the scan looked at the resting state only."),
  "lanyard": clean("The badge text is readable at rest.", "Pointer-driven effect: the scan looked at the resting state only."),

  // ─── Agent UI ──────────────────────────────────────────────
  "live-answer": clean("The answer streams in with a quiet caret, and the status line says what the agent is doing."),
  "agent-composer": { good: "One field, clear mode pickers, and the context meter sits outside the field.", findings: [S("disabled-accent", "The send button is a pale accent while it is disabled.")] },
  "answer-action-bar": clean("Five quiet icon actions under the answer.", "Icon names (tooltips) were not opened."),
  "response-versions": clean("A skeleton holds the place while a new version loads, and the pager says 1 of 2."),
  "model-picker": { good: "Speed, quality and cost are compared in one view, and the warning offers a way out.", findings: [S("status-theme", "The cost meter and the warning are dark orange in light and yellow in dark."), S("subtle-text-dark", "The helper line in the header strip is 3.72:1 in dark.")] },
  "attachment-tray": { good: "Each file shows size, progress and a remove button.", findings: [S("accent-text-dark", "The browse link is accent text.")] },
  "feedback-sheet": { good: "Asks one question and offers two clear answers.", findings: [S("disabled-accent", "Send feedback is a pale accent until a choice is made.")] },
  "plan-review": { good: "One primary action, Approve and run, and the steps can be reordered before it runs.", findings: [S("subtle-text-dark", "The helper line in the header strip is 3.72:1 in dark.")] },
  "permission-gate": { good: "Says who is asking, for what, and how risky it is. Decline and Allow are two clear levels.", findings: [S("disabled-accent", "The needed permission is a pale blue disabled checkbox.")] },
  "decision-prompt": { findings: [F("faint-progress", "K7 C8", "low", "In light, the three progress segments at the top are almost invisible, and the current question is not marked.", "", [["Mark done and current segments", "Done and current segments use the ink colour, the rest stay muted."], ["Remove the segments", "The line Question 1 of 3 already says it."]]), S("disabled-accent", "Back is a pale accent while disabled."), S("subtle-text-dark", "The helper line in the header strip is 3.72:1 in dark.")] },
  "action-cards": { good: "Each card has one primary action and a Dismiss.", findings: [S("subtle-text-dark", "The reason line under each title is 3.72:1 in dark.")], unchecked: "The row scrolls sideways; only the first cards were looked at." },
  "inline-text-diff": { findings: [F("diff-text-contrast", "C8", "medium", "Removed and added words are coloured text on a tint. In light the removed text is below the contrast minimum and the added text only just reaches it.", "Light, 14px: removed 3.91:1, added 4.50:1 (4.5:1 needed).", [["Ink text on the tint", "Words keep the normal text colour. The tint, the strike-through and the underline carry the meaning, so it does not depend on colour."], ["Darker red and green text", "Keep coloured text and move both one step darker."]]), S("subtle-text-dark", "The helper line in the header strip is 3.72:1 in dark.")] },
  "terminal-stream": { good: "Each command folds, and shows its exit state and time.", findings: [F("failed-text", "C8", "low", "In light, the red failed lines are a little under the contrast minimum at 12px.", "Failed 4.23:1, the failed test line 4.44:1 (4.5:1 needed).", [["Danger text one step darker in light", "The same token Alert uses for danger text."], ["Leave it", "Accept it for log output."]]), S("subtle-text-dark", "The path in the header strip is 3.72:1 in dark.")] },
  "citation-card": { findings: [F("tiny-marker", "S3 T1", "medium", "The citation markers are the same 16px chip with a 10px number as Citation.", "", [["Same fix as Citation", "Larger hit area, 11px number, stronger chip in dark."], ["Leave it", "Keep the small marker."]])] },
  "source-stack": { good: "Sources are ranked, with the share each one gave.", findings: [F("unlabelled-number", "K6", "low", "The first row shows 46% and then 66 with no label. Nothing says what 66 is.", "", [["Label it or remove it", "A column heading, or a unit next to the number."], ["Show it on every row", "With a heading, so it reads as a column."]]), S("tiny-text", "The letters in the source marks are 9px.")] },
  "agent-brief-form": { good: "Labels above every field and one primary action.", findings: [S("required-mark", "Required fields use the red asterisk."), S("subtle-text-dark", "The helper line in the header strip is 3.72:1 in dark.")], unchecked: "The Goal field shows the browser resize grip, the same as Mentions Input." },
  "comment-thread": { good: "Replies are indented under the comment, and Resolve is one quiet action.", findings: [S("tiny-text", "Avatar initials are 10px.")] },
  "agent-search": { findings: [F("field-radius", "S1", "low", "The search field has a smaller corner radius than the other fields in the system.", "Measured 10px here; other fields measure 12 to 14px.", [["Use the field radius token", "Same corners as Input and Search Field."], ["Leave it", "Keep the tighter look."]])], unchecked: "The open results panel was not checked." },
  "pointer-tooltip": { good: "The hint explains how the tooltip behaves.", findings: [S("tiny-text", "Avatar initials are 10px.")], unchecked: "Tooltips and person cards open on hover; they were not checked." },
  "agent-banner": { good: "One primary action and one quiet link.", findings: [F("eyebrow-contrast", "C8", "low", "The small New label above the title is accent text at 12px and is below the contrast minimum in both themes.", "4.19:1 in light and 3.49:1 in dark (4.5:1 needed).", [["Use the text-accent token", "The same answer as the system-wide accent text issue, and one step darker in light."], ["Make it a chip", "A small neutral chip with the word New."]]), S("small-targets", "The Learn more link is 18px tall.")] },
  "agent-inbox": { good: "Unread rows have a dot and bold text, not only colour.", findings: [S("tiny-text", "Avatar initials and the unread count are 10px.")] },
  "profile-menu": clean("The trigger shows who is signed in and where.", "The open menu was not checked."),
  "agent-context-menu": clean("The hint says how to open the menu with mouse, touch and keyboard.", "The open menu was not checked."),
  "spend-limit": { good: "Spent, forecast and cap are on one bar, and the warning says the day the cap will be reached.", findings: [F("legend-mismatch", "K5 C5", "low", "The legend shows Forecast as a pale blue dot, but the forecast part of the bar is a red hatch. The legend and the bar do not match.", "", [["Legend swatch matches the bar", "The Forecast swatch uses the same hatch."], ["Blue forecast up to the cap", "Forecast is pale blue until the cap and hatched red only beyond it, and the legend gets a third entry."]]), S("subtle-text-dark", "The helper line in the header strip is 3.72:1 in dark.")] },
  "segmented-options": clean("The same bordered tile as Segmented Control."),
  "tool-rail": { findings: [S("selected-states", "The picked tool is a pale wash in light and a deep accent block in dark.")], unchecked: "Tool names (tooltips) were not opened." },
  "zoom-bar": clean("Undo, redo, zoom and fit are grouped with dividers."),
  "run-drawer": clean("Steps, log and data are tabs, and the timeline shows where the time went."),
  "ask-command-palette": clean("Groups, shortcut hints and a footer that says how to move and select."),
  "file-explorer": { good: "Changed files carry a letter, not only a colour.", findings: [S("small-targets", "Collapse chevrons are 20\u00d720."), S("subtle-text-dark", "The helper line in the header strip is 3.72:1 in dark.")] },
  "team-memory": { findings: [F("category-colours", "C6 C3", "low", "The category chips use five different colours. The colours do not mean a status, and each row already has an icon for its type, so the list reads as decoration.", "", [["Neutral chips", "All category chips are neutral. The icon at the start of the row shows the type."], ["Keep the colours", "Document one colour for each category."]]), S("subtle-text-dark", "The helper line in the header strip is 3.72:1 in dark.")] },
  "tools-and-connections": { findings: [F("accent-tiles", "C3", "low", "Connected tools get a solid accent tile and the others a neutral one. The accent is used here as a status, next to accent Test links, so a short list carries many accent marks.", "", [["Neutral tile and a status word", "Every tool tile is neutral. Connected is said by the segmented control and the header count."], ["Leave it", "Keep the accent tile as the connected cue."]]), S("disabled-accent", "Test is a pale accent on a tool that is off."), S("subtle-text-dark", "The helper line in the header strip is 3.72:1 in dark.")] },
  "knowledge-sources": { good: "Ready, indexing, queued and failed each have their own row state, and the failed row offers the fix.", findings: [S("subtle-text-dark", "The helper line in the header strip is 3.72:1 in dark.")] },
  "recurring-jobs": { good: "Each job shows its schedule, last result and a switch.", findings: [S("disabled-accent", "Run now is a pale accent on a paused job."), S("subtle-text-dark", "The helper line in the header strip is 3.72:1 in dark.")] },
  "context-meter": { findings: [S("status-theme", "The ring is dark orange in light and yellow in dark.")] },
  "step-loader": clean("Four looks for the same loader, each with the step name and a count."),
  "thinking-states": clean("Every look has words next to the animation."),
  "activity-pill": clean("Says what the agent is doing, for how long, and offers Stop."),
  "run-cost": { good: "The amount is the largest thing on the card and the cap sits next to it.", findings: [S("subtle-text-dark", "The helper line in the header strip is 3.72:1 in dark.")] },
  "approval-queue": { good: "Grouped by what needs you, with one action per row.", findings: [F("count-contrast", "C8", "low", "The small counts next to Needs you, Running and Done are below the contrast minimum.", "3.89:1 in light and 3.44:1 in dark at 12px (4.5:1 needed).", [["Secondary text colour for counts", "Same size, readable."], ["Leave it", "They repeat what the list shows."]]), S("subtle-text-dark", "The helper line in the header strip is 3.72:1 in dark.")] },
  "agent-run-timeline": { good: "A live marker shows the current time, and pending steps are muted.", findings: [F("close-hues", "C5 C10", "medium", "Tool and App are two oranges that are hard to tell apart, and Model is the accent blue.", "Seen with the PR 15 chart colours. With the colours on main today the close pair is Model and Tool, two blues.", [["Use the chart palette", "Each type takes its own chart colour, spaced apart in hue, the same in both themes."], ["Colour and shape", "Keep fewer colours and add a pattern or icon per type."]]), S("subtle-text-dark", "The helper line in the header strip is 3.72:1 in dark.")] },
  "trace-view": { good: "Spans nest, with latency and tokens in their own columns.", findings: [F("close-hues", "C5 C10", "medium", "Four span types use two pairs of similar colours: LLM and Sub-agent are both blue, Tool and Retrieval are both orange.", "Seen with the PR 15 chart colours. With the colours on main today the close pair is LLM and Tool, two blues.", [["Use the chart palette", "Each type takes its own chart colour, spaced apart in hue, the same in both themes."], ["Colour and shape", "Keep fewer colours and add a pattern or icon per type."]]), S("subtle-text-dark", "The helper line in the header strip is 3.72:1 in dark.")] },
  "delegation-tree": { good: "The tree shows who handed work to whom, and the cost adds up at the top.", findings: [S("subtle-text-dark", "The helper line in the header strip is 3.72:1 in dark.")] },
  "parallel-agents": { good: "Each agent has a state chip with a word.", findings: [F("avatar-contrast", "C8 L6", "medium", "The agent marks are solid colours with white initials that are below the contrast minimum. They are drawn here and do not use Avatar.", "R 3.50:1, CK 3.42:1 at 12px (4.5:1 needed). Measured with the PR 15 chart colours; on main today the dark theme is worse, with white on pale colours.", [["Use Avatar", "The system Avatar with its pastel colours and dark initials, which pass contrast."], ["Darker solid colours", "Keep white initials and move each colour to a step that reaches 4.5:1."]]), S("subtle-text-dark", "The helper line in the header strip is 3.72:1 in dark.")] },
  "job-toast": clean("Title, current step and a step count that opens the detail."),
  "toast-stack": clean("The newest toast is in front and the stack fans out on hover or focus."),
  "web-search-trail": { good: "Each result says whether it was read or skipped, and why.", findings: [S("tiny-text", "The Read and Skipped chips are 10px."), S("subtle-text-dark", "Skipped is 3.72:1 at 10px in dark.")] },
  "thinking": clean("Done, running and waiting steps differ by icon as well as colour."),
  "reasoning-trail": clean("Plan, notes, sources and edits are tabs with counts."),
  "pace-chart": { good: "Today is solid and yesterday is dashed, so the lines differ by more than colour.", findings: [F("today-accent", "C5", "low", "The Today line is drawn in the accent blue. Data should use the chart palette.", "", [["First chart colour for Today", "Yesterday stays dashed, so the two lines differ by more than colour."], ["Leave it", "Keep the accent for the current period."]]), S("subtle-text-dark", "The helper line in the header strip is 3.72:1 in dark.")] },
  "health-score": { good: "The score, the trend and one next step are together at the top.", findings: [F("dot-only", "C6", "medium", "Each factor row shows its state with a coloured dot only: green, amber or red. There is no word, so the state depends on colour.", "", [["Dot and a word", "A short word after the value: On track, Watch or At risk."], ["Icon shapes", "Tick, dash and cross in place of the dot."]]), S("status-theme", "The ring is dark orange in light and yellow in dark."), S("subtle-text-dark", "The helper line in the header strip is 3.72:1 in dark.")] },
  "period-stats": { good: "Good and bad changes use an arrow and a sign as well as colour.", findings: [F("accent-sparkline", "C5 C3", "medium", "The sparklines are drawn in the accent blue, the same as Stat Card. Four cards add four large accent marks that are not clickable.", "", [["Use the first chart colour", "Same fix as Stat Card."], ["Neutral ink line", "A grey line. The change chip already carries good or bad."]])] },
  "meeting-card": { findings: [F("avatar-contrast", "C8 L6", "medium", "The people marks are solid colours with 10px white initials, below the contrast minimum, and they overlap so the initials are cut.", "SA 3.50:1, PR 3.42:1, LE 3.06:1, AN 3.84:1 at 10px. Measured with the PR 15 chart colours.", [["Use Avatar", "The system Avatar with its pastel colours and dark initials, which pass contrast."], ["Darker solid colours", "Keep white initials and move each colour to a step that reaches 4.5:1."]]), F("cut-labels", "T1 C8", "low", "The meetings on the day strip are cut to a few letters at 10px: S., Pricin\u2026, Design \u2026.", "", [["Blocks without text, names on hover", "The strip shows where the day is busy. The current meeting is named in the title."], ["Taller strip with 11px labels", "Room for whole words."]]), S("subtle-text-dark", "The time under the title is 3.72:1 in dark.")] },
  "smart-date-picker": { good: "Typed phrases and quick chips sit above the calendar.", findings: [F("today-not-marked", "L7", "medium", "Today is not marked in the calendar. It looks like every other day, so it is hard to see where you are in the month.", "Checked on 7 December 2026: the cell is tagged as today but has no style of its own.", [["Ring around today", "A thin neutral ring, kept when another day is selected."], ["Dot under the number", "A small accent dot under today."]])] },
  "event-calendar": clean("Today is marked in the header, and events show their name and start time."),
  // ─── Blocks ──────────────────────────────────────────────
  "agent-thinking": clean("Four looks, and each one has words and a timer next to the animation."),
  "composer-loader": clean("The travelling border shows work without covering the field, and it stops under reduced motion."),
  "auth-card": {
    good: "One primary action, visible labels, and the providers are quiet outlined buttons under a divider.",
    findings: [
      S("required-mark", "Email and Password use the red asterisk."),
      S("accent-text-dark", "Forgot password and Create an account measure 3.73:1 in dark."),
      S("small-targets", "Forgot password and Create an account are 20px tall."),
    ],
    unchecked: "Only the Sign in view was looked at. Sign up and Verify were not opened.",
  },
  "data-grid": {
    good: "Row numbers, frozen first column, a status bar with sum and count, and keyboard help for screen readers.",
    findings: [
      F(
        "faint-active-cell",
        "L7 C8",
        "medium",
        "The active cell is hard to find. Its ring uses a pale border colour, so in light it almost disappears into the grid lines. In a spreadsheet the active cell is where typing goes, so it must be the clearest thing in the grid.",
        "Ring against the cell: 1.47:1 in light and 2.73:1 in dark (3:1 needed).",
        [
          ["Focus colour ring", "The 2px ring uses the focus colour, the same as every other focused control."],
          ["Ink ring", "The ring uses the primary text colour. No accent, still clear."],
        ],
      ),
      F(
        "header-hover",
        "K4 M6",
        "low",
        "Column headers are buttons that sort, but pointing at one gives almost no feedback, and what little there is switches on with no transition.",
        "QA hover check, light, 1440px: Account, Owner, Region, Stage, Seats and ARR have no hover transition; Health changes almost nothing on hover.",
        [
          ["Tint on hover, with the base transition", "The header cell takes the sunken hover tone, the same as a table row."],
          ["Show the sort arrow on hover", "A faint arrow appears in the header that would sort."],
        ],
      ),
    ],
    unchecked: "Filter, column and density menus were not opened. The grid scrolls sideways; only the first columns were looked at.",
  },
  "data-table": {
    good: "Filters sit above the table, the two states use a dot or a chip with a word, and Normal and Compact are one switch.",
    findings: [
      F(
        "price-format",
        "K5 K7",
        "low",
        "Prices are written with a dot, $3.412, which reads as three dollars. Each price also sits in a bordered box that looks like a field you can edit.",
        "",
        [
          ["Plain number, comma, right-aligned", "$3,412 as plain text with tabular digits, aligned to the right so amounts can be compared."],
          ["Keep the box", "Fix only the separator."],
        ],
      ),
      S("tiny-text", "Avatar initials are 10px."),
      S("status-theme", "Status chips are pale tints in light and deep tints in dark."),
    ],
    unchecked: "The filter menus and the row menus were not opened.",
  },
  "table-card": {
    good: "Title, count and actions are in the header, there is one primary action, and Avatar is reused.",
    findings: [
      F(
        "team-colours",
        "C6 C3",
        "low",
        "Team chips use five colours. Finance is red, which reads as an error next to the green Active chip. The colours are not a status, so the Teams column is decoration that competes with the real status.",
        "",
        [
          ["Neutral team chips", "All team chips are neutral. Colour is left for the Status column."],
          ["Keep colours, drop red", "Use only hues that are not status colours."],
        ],
      ),
      F(
        "hidden-selection",
        "K5 L7",
        "low",
        "The header says 1 selected, but no row on the page is ticked. The selected person is on page 2.",
        "",
        [
          ["Say where", "1 selected, on another page, with a Clear action next to it."],
          ["Clear on page change", "Selection belongs to the page that is open."],
        ],
      ),
      F(
        "row-action-hover",
        "K4 M6",
        "low",
        "Pointing at the Edit button in a row changes almost nothing, so it does not feel clickable. The help icon next to Role changes colour with no transition.",
        "QA hover check, light and dark, 1440px: Edit Andi Lane changes almost nothing on hover; About Role has no hover transition. The Edit button is the outlined Icon Button with its border and shadow removed in the example.",
        [
          ["Use the ghost Icon Button", "Edit becomes the ghost Icon Button, which shows a soft tint on hover. The help icon gets the base transition."],
          ["Keep the outline", "Edit stays the outlined Icon Button as it comes, with its border."],
        ],
      ),
      S("small-targets", "The help icon next to Role is 16×16."),
      S("status-theme", "Chips are pale tints in light and deep tints in dark."),
    ],
    unchecked: "The table scrolls sideways; the Teams column is cut at this width.",
  },
  "notification-center": {
    good: "Tabs carry counts, unread rows have a dot, and each notification has at most one primary action.",
    findings: [S("accent-text-dark", "Mark all read is accent text.")],
  },
  "settings-modal": {
    good: "Sections are grouped in the side list and each row has a title, one line of help and one control.",
    findings: [
      F(
        "copy",
        "K5 K2",
        "low",
        "The sample copy contradicts itself. One line says 7x more usage than Regular and the next says than Premium. The side list has two items called General with the same icon.",
        "Also: “when the mode needs to make a critical decision” (model), and Github next to GitHub.",
        [
          ["One plan name, unique labels", "Use one plan name in both lines, and call the second item Desktop."],
          ["Leave it", "It is sample copy."],
        ],
      ),
    ],
    unchecked: "The switch off state here is the same pale track as Switch. Only the General page was looked at.",
  },
  sidebar: {
    good: "Groups are separated by space, the account sits at the top and the workspace at the bottom.",
    findings: [S("selected-states", "The current item is a white tile with a border and a blue bar: one more selected look."), S("small-targets", "The collapse button is 20×20.")],
  },
  "stat-cards": {
    good: "The number is the largest thing on the card and the change has a sign as well as a colour.",
    findings: [S("status-theme", "Change chips are pale tints in light and deep tints in dark.")],
  },
  "composer-panel": { good: "One field with the mode pickers inside it.", findings: [S("disabled-accent", "Send is a pale accent while the field is empty.")] },
  "composer-attachments": { good: "Each file shows its type, name and size, and images show a thumbnail.", findings: [S("disabled-accent", "Send is a pale accent while the field is empty.")] },
  "web-search": { good: "The query, the sources and the reading state are on one card.", findings: [S("tiny-text", "The letters in the source marks are 10px.")] },
  "task-list": clean("Done, running and waiting steps differ by icon, and the header counts them."),
  "agent-progress": {
    good: "The header says how many steps are left, and the current step is darker and underlined.",
    findings: [S("accent-text-dark", "The numeral of the current step is 3.44:1 in dark at 12px.")],
  },
  "agent-limits": {
    good: "Each meter has its numbers next to it, the legend has words, and the reset time is under each limit.",
    findings: [
      F(
        "accent-meters",
        "C5 C3",
        "low",
        "The two limit meters are filled with a light accent blue, right under a meter that also has a blue part. Progress Bar uses a neutral fill, so the same job has two looks.",
        "The fill is the accent-500 step, written directly and not through a role.",
        [
          ["Neutral fill, as Progress Bar", "Both limit meters use the Progress Bar fill. Colour is kept for the context window breakdown."],
          ["Leave it", "Keep the accent for limits."],
        ],
      ),
    ],
  },
  questionnaire: {
    good: "One question at a time, with the count and the kind of answer above it.",
    findings: [
      F(
        "cut-description",
        "T3 K5",
        "medium",
        "The help line on an option is cut with three dots: First-run flow and empty st… It is the same cut as Checkbox Card.",
        "",
        [
          ["Wrap to two lines", "Same fix as Checkbox Card."],
          ["Shorter copy", "Keep one line and write shorter help."],
        ],
      ),
      S("disabled-accent", "Next is a pale accent until an option is picked."),
    ],
  },
  "agent-creator": {
    good: "Every choice updates the preview at once, and the selected colour, shape and face have a clear ring.",
    findings: [S("two-accents", "The switch and slider use the lighter blue, the button the darker one.")],
    unchecked: "The slider has the thin track from Slider, and the text area shows the browser resize grip.",
  },
  "month-calendar": {
    good: "The selected day opens its agenda under the grid, with times.",
    findings: [
      F(
        "colour-mismatch",
        "K5 C6",
        "medium",
        "The same event has one colour in the month and another in the agenda under it. Team lunch is a purple pill and a blue bar. Release v3.0 is a red pill and a purple bar, and purple is the Team colour in the month. There is also no legend, so colour is the only cue for the category.",
        "The pills and the agenda bars read two different colour lists in the block.",
        [
          ["One colour per category, with a legend", "The agenda bar uses the pill colour, and four dots with words sit under the month title: Team, Deadline, Work, Personal."],
          ["Neutral agenda", "The agenda shows time and title only. Colour stays in the month."],
        ],
      ),
      F(
        "arrow-hover",
        "K4",
        "low",
        "In light, pointing at the month arrows changes almost nothing. The hover tone is nearly the same white as the card.",
        "QA hover check, light, 1440px: Previous and Next are reported as hover changes almost nothing.",
        [
          ["Use Icon Button", "The arrows become the system Icon Button, which has a visible hover."],
          ["Stronger hover tone", "Keep the custom buttons and use the muted tone on hover."],
        ],
      ),
    ],
    unchecked: "Event names are cut at this width (Design revi…); a wider layout was not checked.",
  },
  composer: { good: "The field, the model picker and the context meter are one compact row, and the hint line says the keys.", findings: [S("disabled-accent", "Send is a pale accent while the field is empty.")] },
  // ─── Charts ──────────────────────────────────────────────
  "revenue-chart": {
    good: "The headline number, the change chip and last year's value sit together, and last year is a quiet dashed line.",
    findings: [S("chart-status-hues", "The Orders card next to Revenue draws This year in red while the chip says +20%.")],
  },
  "activity-rings": {
    good: "Each ring has a named row with the value and the goal next to it.",
    findings: [
      F(
        "overlaps",
        "T3 L5",
        "medium",
        "Two things sit on top of each other. The 71.6% in the middle is wider than the hole, so the inner ring runs through the number. In the calendar card the October 2026 chip covers the first two weekday letters.",
        "Seen in light and dark at 1440px. The header above the rings already says 71.6%.",
        [
          ["Take the number out of the hole", "The header already shows 71.6%, so the hole stays empty. The month chip moves above the weekday row."],
          ["Thinner rings", "Keep the number in the middle and make the rings thinner so the hole fits it."],
        ],
      ),
      S("chart-oranges", "Active minutes and Water are orange and amber, side by side."),
      S("tiny-text", "The day numbers inside the small rings are 10px."),
    ],
  },
  "area-chart": clean("Three series with a legend, and Stacked, Overlap and 100% are one switch."),
  "bar-list": clean("Each bar has its label inside, with the value and the share at the right in tabular digits."),
  "combo-chart": {
    good: "Bars and a dashed line are easy to tell apart, and three summary tiles give the numbers.",
    findings: [
      F(
        "unnamed-axes",
        "K5 L4",
        "medium",
        "The chart has two scales: a count on the left and a percent on the right. Nothing says which series belongs to which side, so the dashed line can be read against the wrong scale.",
        "",
        [
          ["Name each axis", "A small title above each axis, with the series dot: Signups on the left, Converted on the right."],
          ["Colour the axis numbers", "The tick numbers take the colour of their series."],
        ],
      ),
    ],
  },
  contributions: clean("One colour in five steps with a Less to More key, and months and weekdays are labelled."),
  "earnings-chart": clean("This year is the series colour and last year is neutral grey, so the eye goes to the current period."),
  "funnel-chart": clean("One colour for one measure, and the step-to-step rates are written above the flow."),
  "heatmap-chart": clean("One colour in steps with a scale key, and the busiest slot is named in the subtitle."),
  "line-chart": {
    good: "One series, with range and shape switches that are clearly labelled.",
    findings: [
      F(
        "unlabelled-target",
        "K5",
        "low",
        "A dashed line crosses the chart at the target, but it has no label. The subtitle says target 250 ms, and the axis has no 250 tick, so a person has to guess what the line is.",
        "",
        [
          ["Label the line", "Target 250 ms is written at the right end of the dashed line."],
          ["Add it to a legend", "A legend row: a dashed sample and the word Target."],
        ],
      ),
    ],
  },
  "most-active-days": {
    good: "The selected day is marked and its date is the headline.",
    findings: [
      F(
        "day-hover",
        "K4",
        "low",
        "Each day is a button, but in light pointing at one changes almost nothing. The hover tone is white and the card behind it is almost white.",
        "QA hover check, light, 1440px: 16 day buttons change almost nothing on hover. In dark the same check passes.",
        [
          ["Muted hover tone", "The day takes the muted tone on hover, which shows on the card in both themes."],
          ["Ring on hover", "A thin outline appears around the day."],
        ],
      ),
      S("chart-oranges", "Active minutes and Water are orange and amber, side by side."),
      S("tiny-text", "The day numbers inside the small rings are 10px."),
    ],
    unchecked: "This entry shows the same two cards as Activity Rings. The overlap finding is written there.",
  },
  "radar-chart": {
    good: "Six named axes, and Filled and Lines are one switch.",
    findings: [
      F(
        "overlap",
        "C5 C10",
        "medium",
        "The two versions are sky and teal, both filled. Where they overlap the fills mix into one blue-green and it is hard to see which outline is which. In grayscale they are the same.",
        "Sky-600 and teal-600: 57 degrees apart in hue, 1 point apart in lightness.",
        [
          ["Current filled, previous as an outline", "v3.0 keeps its fill. v2.8, the comparison, becomes a dashed neutral outline with no fill."],
          ["Two far colours", "Keep both fills and use teal and orange."],
        ],
      ),
    ],
  },
  "radial-chart": clean("Rings, legend and the three summary tiles agree, and the middle number fits the hole."),
  "sankey-chart": {
    good: "Flows keep the colour of where they end, and every node is labelled.",
    findings: [
      F(
        "headline-format",
        "K5",
        "low",
        "The headline reads $1,000k. A thousand thousands is a million, so the number makes a person stop and convert.",
        "",
        [
          ["Write $1.0M", "Values from one million up use M."],
          ["Write $1,000,000", "The full number with commas."],
        ],
      ),
      S("chart-oranges", "Salaries is orange, and Infrastructure, Cloud and Tools are amber."),
    ],
  },
  "scatter-chart": {
    good: "Axes carry units, and Dots and Seats are one switch.",
    findings: [
      F(
        "hue-only",
        "C10 C5",
        "medium",
        "New business and Expansion are pink and violet dots of the same shape and size. Colour is the only difference, and in grayscale the two groups are one.",
        "Pink-500 and violet-500: 5 points apart in lightness.",
        [
          ["Add a second cue", "One group stays a filled circle, the other becomes a ring. The legend shows the same shapes."],
          ["Two far colours", "Keep the same shape and use teal and orange."],
        ],
      ),
    ],
  },
  "sleep-score": {
    good: "The score, the word Good and four named measures with values.",
    findings: [S("chart-status-hues", "The ring and all four bars are red while the score reads 82, Good.")],
  },
  "stage-bars": {
    good: "One colour that gets lighter down the stages, with the count and the rate for each.",
    findings: [S("chart-mark-labels", "The counts inside the bars measure 3.57:1 in dark.")],
  },
  "steps-chart": {
    good: "Days that met the goal are green and the rest are neutral, and the goal is a dashed line named in the legend.",
    findings: [
      F(
        "axis-labels",
        "K5 T3",
        "low",
        "The top number on the axis is cut on the left: 16.5K shows without part of its first digit. The steps are also odd numbers (5.5K, 11K, 16.5K), so the 10K goal line sits between two ticks.",
        "Seen in light at 1440px.",
        [
          ["Round ticks, wider axis", "The axis reads 0, 5K, 10K, 15K, with room for the longest label. The goal line then sits on a tick."],
          ["Wider axis only", "Keep the numbers and give the axis more room."],
        ],
      ),
    ],
  },
  "donut-chart": {
    good: "The legend carries the share for each slice, and the total sits in the hole.",
    findings: [S("chart-oranges", "Organic search and Social are orange and amber.")],
  },
  "multi-line-chart": {
    good: "Lines have point markers, and a shaded band marks the campaign with its name.",
    findings: [S("chart-oranges", "iOS and Desktop are orange and amber.")],
  },
  "time-series-chart": clean("One series with a range switch and a small overview strip to pick the window."),
  "range-chart": clean("The band and the dashed average are named in the legend and read as one measure."),
  "streamgraph-chart": {
    good: "Six sections with a legend below, and Stream and Stack are one switch.",
    findings: [S("chart-oranges", "Blog and Changelog are orange and amber.")],
  },
  "negative-area-chart": clean("Green above zero and red below match In and Out, and the zero line is drawn."),
  "sparkline-table": clean("Each row has a trend line and a change chip with a sign, and red is used only for a fall."),
  "column-chart": {
    good: "Grouped, Stacked and 100% are one switch, and value labels can be turned on.",
    findings: [S("chart-oranges", "South and West are orange and amber in every group.")],
  },
  "population-pyramid": clean("Two sides share one centre axis, and both scales read the same."),
  "drilldown-chart": {
    good: "Bars are labelled, and the subtitle says a click opens the versions.",
    findings: [
      F(
        "headline-100",
        "K5 L4",
        "low",
        "The headline is 100.0%. A share chart always adds up to 100, so the biggest text on the card says nothing.",
        "Chrome, the largest bar, is 61.4%.",
        [
          ["Lead with the leader", "The headline becomes Chrome 61.4%, the largest share."],
          ["No headline number", "Only the title, and the chart speaks for itself."],
        ],
      ),
      S("chart-oranges", "Safari and Firefox are orange and amber."),
    ],
  },
  "variwide-chart": {
    good: "Width and height both carry a value, and every team is labelled.",
    findings: [
      F(
        "subtitle",
        "K5 K7",
        "low",
        "The subtitle reads Height k per person, width people. It is the only explanation of an unusual chart and it is hard to parse.",
        "",
        [
          ["Two plain sentences", "Bar height is revenue per person, in $K. Bar width is team size."],
          ["Axis titles", "Name the two axes on the chart and drop the subtitle."],
        ],
      ),
      S("chart-oranges", "Support and Marketing are orange and amber."),
    ],
  },
  "bar-race-chart": {
    good: "Bars are sorted, the leader is named in the subtitle, and play is a named button.",
    findings: [
      S("chart-mark-labels", "The white values inside the bars measure 3.42 to 4.20:1 in light."),
      S("chart-oranges", "Beacon and Delta are orange and amber."),
    ],
  },
  "semi-donut-chart": {
    good: "Slices are separated by a gap and named in the legend.",
    findings: [
      F(
        "headline-100",
        "K5 L4",
        "low",
        "The middle of the chart says 100%. The slices always add up to 100, so the most visible number says nothing.",
        "",
        [
          ["Lead with the leader", "The middle shows the largest method and its share."],
          ["Show the count only", "Keep 5 methods and drop the 100%."],
        ],
      ),
      S("chart-oranges", "Wallet and Buy now, pay later are orange and amber."),
    ],
  },
  "variable-pie-chart": {
    good: "Angle and reach both carry a value, and the subtitle says which is which.",
    findings: [S("chart-oranges", "Eastmoor and Southreach are orange and amber.")],
  },
  "item-chart": {
    good: "One dot per seat, the majority line is in the subtitle, and every party is in the legend.",
    findings: [S("chart-oranges", "Civic party and Independents are orange and amber.")],
  },
  "packed-bubble-chart": {
    good: "Bubble size carries the value, and the continents are in the legend.",
    findings: [
      S("chart-mark-labels", "Country names are white text on the bubble colours."),
      S("chart-oranges", "Asia and Africa are orange and amber, and the bubbles touch."),
    ],
  },
  "multi-axis-chart": {
    good: "Bars for rain and lines for the other two, with a legend that can hide a series.",
    findings: [
      F(
        "three-axes",
        "K5 L4",
        "medium",
        "The chart has three scales: one on the left and two on the right. None has a title, and Temperature and Pressure are orange and amber, so the two lines and their two scales are easy to mix up.",
        "Temperature uses slot 2 and Pressure uses slot 4.",
        [
          ["Name the axes, move Pressure to sky", "Each axis gets a short title with its unit: mm, hPa, °C. Pressure takes sky so the two lines differ."],
          ["Two small charts", "Rain in one chart, temperature and pressure in a second one below, on the same months."],
        ],
      ),
      S("chart-oranges", "Temperature and Pressure are orange and amber."),
    ],
  },
  "pareto-chart": {
    good: "The vital few are solid and the rest are faded, and the headline says how many reasons make most tickets.",
    findings: [S("chart-status-hues", "The Running share line is green, which reads as success.")],
  },
  "live-chart": clean("A live dot, an average in the subtitle and a pause button."),
  "gauge-chart": {
    good: "The needle, the number and a chip with a word (Watch) say the same thing.",
    findings: [S("status-theme", "The three bands use the status colours, which differ between light and dark.")],
  },
  "bullet-chart": clean("Actual, target and the ranges are three clear layers, and the headline counts how many met the target."),
  "treemap-chart": {
    good: "Groups are named above their tiles, and tiles in a group share one hue.",
    findings: [
      S("chart-mark-labels", "Tile labels measure 2.77 to 3.50:1 in light, and small tiles cut their names (Analyt…, Moni…)."),
      S("chart-oranges", "Storage and Network are orange and amber, next to each other."),
    ],
  },
  "sunburst-chart": {
    good: "Children take a lighter step of their parent's colour.",
    findings: [
      F(
        "centre-label",
        "T3",
        "low",
        "The word Company in the middle is wider than the hole, so it runs over the first ring.",
        "",
        [
          ["Number only in the hole", "The hole shows 137. The name of the level sits in the subtitle."],
          ["Bigger hole", "Make the hole wide enough for the longest name."],
        ],
      ),
      S("chart-oranges", "Two of the four branches are orange and amber."),
    ],
  },
  "org-chart": {
    good: "Each person has a name and a role, and the lines are quiet.",
    findings: [S("tiny-text", "The initials in the small avatars are 10px.")],
  },
  "network-graph": {
    good: "Node size shows importance, and the four groups are in the legend.",
    findings: [
      F(
        "lines-through-labels",
        "C8 T3",
        "low",
        "Connection lines run through several node names (Postgres, Orders, Gateway), which makes them hard to read.",
        "",
        [
          ["Halo behind labels", "Each name gets a soft outline in the card colour, so lines stop at the text."],
          ["Names on hover only", "Only the largest nodes are named at rest."],
        ],
      ),
      S("chart-oranges", "Core and Jobs are orange and amber."),
    ],
  },
  "dependency-wheel": {
    good: "Ribbons take the colour of their source, and every section is named on the rim.",
    findings: [S("chart-oranges", "Pricing and Blog are orange and amber.")],
  },
  "arc-diagram": {
    good: "Arc thickness shows volume, and every city is named.",
    findings: [S("chart-oranges", "Millbrook and Ashford are orange and amber.")],
  },
  "box-plot-chart": clean("One colour for one measure, with outliers drawn as open dots."),
  "waterfall-chart": {
    good: "Increase and Decrease are green and red, which is what they mean here, and connectors link the steps.",
    findings: [
      F(
        "total-colour",
        "C5 C6",
        "low",
        "The Total bars are teal and the Increase bars are green. The two are close, so totals and increases are hard to tell apart at a glance.",
        "",
        [
          ["Neutral totals", "Start, Q1 end and Q2 end become neutral dark bars. Only the changes are coloured."],
          ["Keep teal", "Leave it and rely on the legend."],
        ],
      ),
      S("status-theme", "Increase and Decrease use the status colours, which differ between light and dark."),
    ],
  },
  "pyramid-chart": {
    good: "Each stage has its name and value at the side.",
    findings: [
      F(
        "one-measure-colours",
        "C5 C3",
        "medium",
        "The five stages are five unrelated colours. They are steps of one measure, so the colours suggest five different things, and two of them are orange and amber.",
        "Stage Bars and Funnel Chart draw the same kind of data in one colour.",
        [
          ["One colour, lighter by stage", "All stages take teal, one step lighter at each stage, as Stage Bars does."],
          ["One flat colour", "All stages take the same teal, with a gap between them."],
        ],
      ),
    ],
  },
  "word-cloud": {
    good: "Word size carries the count.",
    findings: [
      F(
        "colour-meaning",
        "C5 C8",
        "medium",
        "Words are painted in five colours that mean nothing: the colour comes from the word's position in the list. In dark the same colours are also below the contrast minimum for text.",
        "The words use the active step of slots 1 to 5. On the dark surface they measure 3.09 to 3.59:1.",
        [
          ["One text colour", "All words take the normal text colour. Size alone shows the count, and contrast passes in both themes."],
          ["Colour by group", "Colour means a topic group, with a legend, and the dark theme uses the base step."],
        ],
      ),
    ],
  },
  "timeline-chart": {
    good: "Cards alternate above and below the line, so dates do not collide.",
    findings: [
      F(
        "cut-card",
        "L7 K5",
        "low",
        "The last milestone card is cut by the right edge of the card. Nothing shows that the timeline scrolls sideways.",
        "Seen at 1440px in light and dark: the seventh card shows only its first letters.",
        [
          ["Fade and arrows", "The cut edge fades out, and two arrow buttons move the timeline."],
          ["Fit all milestones", "Shrink the spacing so all seven fit the card width."],
        ],
      ),
      S("chart-oranges", "Two of the milestone dots are orange and amber."),
    ],
  },
  "gantt-chart": clean("Done and planned parts of a bar differ in strength, milestones are diamonds, and a Today line is labelled."),
  "venn-chart": clean("Every region has its number, and the three sets are named."),
  "histogram-chart": {
    good: "One colour for the bars, and the bin count is a switch.",
    findings: [S("chart-status-hues", "The bell curve is green, which reads as success.")],
  },
  "dumbbell-chart": clean("Last quarter is a quiet dot and this quarter is solid, and the one row that got worse is red."),
  "lollipop-chart": clean("One colour for one measure, sorted from high to low.", "The last city name is cut at this width (Mexico C…). A wider layout was not checked."),
  "polar-chart": {
    good: "Compass points are labelled, and the subtitle names the main direction.",
    findings: [
      F(
        "ordered-bands",
        "C5 C10",
        "medium",
        "The four wind speed bands go from slow to fast, but they are teal, orange, violet and amber. The colours do not say which band is stronger, and two of them are orange and amber.",
        "",
        [
          ["One colour, stronger with speed", "The four bands are four steps of teal. Fast wind is the deepest step in light and the brightest step in dark, so it stands out on both surfaces."],
          ["Keep four hues", "Leave it and rely on the legend order."],
        ],
      ),
    ],
  },
  "parallel-coordinates": clean("Each axis has its name and its range, and the three vendors are in the legend."),
  "candlestick-chart": clean("Green and red follow the market convention, with volume bars below and range and style switches."),
  "orders-chart": {
    good: "Last year is neutral grey next to this year, and the change chip has a sign.",
    findings: [S("chart-status-hues", "This year is drawn in red while the chip says +20%.")],
  },
  // ─── Templates ────────────────────────────────────────────
  "chat-starter": {
    good: "One clear start: a greeting, three suggestions and the composer.",
    findings: [S("disabled-accent", "The send button is a pale accent while the field is empty.")],
  },
  "ai-chat": {
    good: "The answer, the code and the side panel read in order, and the code has copy and open actions.",
    findings: [
      F(
        "code-twice",
        "L6",
        "low",
        "With the side panel open, the same 22 lines of code are on screen twice: once in the chat and once in the panel next to it.",
        "",
        [
          ["A file chip in the chat", "While the panel is open, the chat shows a chip with the file name. The code is only in the panel."],
          ["Keep both", "Leave it, so the chat still reads on its own when the panel is closed."],
        ],
      ),
      S("disabled-accent", "The send button is a pale accent while the field is empty."),
      S("accent-text-dark", "Share is accent text with an accent icon."),
    ],
  },
  "multi-agent-chat": {
    good: "Each agent has a name, a face and a one-line role, and the empty state says who will answer.",
    findings: [
      F(
        "cut-role",
        "T3 K5",
        "low",
        "Scout's role is cut: Finds sources and check… The role is the only thing that says what an agent does.",
        "",
        [
          ["Wrap to two lines", "The role can take a second line."],
          ["Shorter roles", "Keep one line and write each role in three or four words."],
        ],
      ),
      S("disabled-accent", "The send button is a pale accent while the field is empty."),
    ],
  },
  "ai-image-generation": {
    good: "Each prompt sits above its images with size and style, and the picked image has its actions next to it.",
    findings: [
      S("accent-text-dark", "Use as reference is accent text with an accent icon."),
      S("disabled-accent", "The send button is a pale accent while the field is empty."),
    ],
    unchecked: "The pictures are placeholder gradients, so text on real images could not be checked.",
  },
  "ai-profile": {
    good: "Name, bio and three numbers are one row, with one primary action.",
    findings: [
      F(
        "radar-overlap",
        "C5 C10",
        "medium",
        "Strengths is the Radar Chart with two filled shapes, sky and teal. Where they overlap it is hard to see which is Mia and which is the team. Same problem as Radar Chart.",
        "",
        [
          ["Same fix as Radar Chart", "Mia keeps the fill. Team average becomes a dashed neutral outline."],
          ["Two far colours", "Keep both fills and use teal and orange."],
        ],
      ),
      F(
        "half-empty-card",
        "L5",
        "low",
        "The Activity card is as wide as the page, but the heatmap fills less than half of it. The Less to More key sits alone in the far corner, away from the grid it explains.",
        "Seen at 1440px.",
        [
          ["Show a full year", "52 weeks fill the card, and the key sits right under the grid."],
          ["Half-width card", "The card takes half the row and another card sits next to it."],
        ],
      ),
    ],
  },
  "home-dashboard": {
    good: "A greeting, four numbers and two charts, with one Export action.",
    findings: [
      F(
        "two-orders",
        "K5",
        "medium",
        "Orders shows two numbers on one screen: 1,394 in the tile and 25,162 above the chart. The page says this year, and neither number says which period it covers.",
        "",
        [
          ["Say the period on each", "Each number names its period, for example Orders, this month in the tile and Orders, this year on the chart."],
          ["One number", "The tile shows the same yearly total as the chart."],
        ],
      ),
      F(
        "copy",
        "K5",
        "low",
        "The tile label reads Unit sold. The neutral chip next to Orders reads 0.00%, which looks like a second value and not like no change.",
        "",
        [
          ["Units sold, No change", "The label becomes Units sold, and a zero change is written as No change."],
          ["Fix the label only", "Units sold, and the chip stays 0.00%."],
        ],
      ),
      S("chart-status-hues", "Orders, This year, is red while the chip says +20%."),
    ],
  },
  "finance-dashboard": {
    good: "Three numbers with their change, then cash flow and budgets. Spending going up is red, which is the right meaning here.",
    findings: [
      F(
        "accent-sparkline",
        "C5",
        "low",
        "The three tiles draw their sparklines in the accent blue. Same as Stat Card.",
        "",
        [
          ["Same fix as Stat Card", "Sparklines take the first chart colour."],
          ["Keep the accent", "Leave it."],
        ],
      ),
      S("chart-oranges", "In Cash flow, Rent and Utilities are orange and Transport is amber."),
    ],
  },
  "marketing-dashboard": {
    good: "One primary action and four numbers. A rise in spend is red and a fall in cost is green, which is the right meaning.",
    findings: [
      F(
        "uneven-tiles",
        "L5",
        "low",
        "Two of the four tiles have a sparkline and two do not. All four are the same height, so half of the row is tiles with an empty lower half.",
        "",
        [
          ["All four or none", "Every tile has a sparkline, or the row uses the short tile with no chart."],
          ["Shorter tiles for the two", "Tiles without a chart are only as tall as their text."],
        ],
      ),
      F(
        "accent-sparkline",
        "C5",
        "low",
        "The tiles draw their sparklines in the accent blue. Same as Stat Card.",
        "",
        [
          ["Same fix as Stat Card", "Sparklines take the first chart colour."],
          ["Keep the accent", "Leave it."],
        ],
      ),
    ],
  },
  "medical-profile": {
    good: "The page says the patient is fictional, allergies are chips with words, and every vital has its unit.",
    findings: [
      F(
        "two-heart-rates",
        "K5",
        "medium",
        "Resting heart rate shows 62 in the tile and 59 above the chart, with two different changes, -6% and -13.2%. Nothing says how the two numbers differ. On a health screen, two numbers for one measure is a risk.",
        "",
        [
          ["Name each number", "Each number says what it is, for example average and latest."],
          ["One number", "The tile and the chart show the same reading."],
        ],
      ),
      F(
        "zero-chip",
        "K5",
        "low",
        "Oxygen saturation has a neutral chip that reads 0%, right next to the label. It can be read as oxygen at 0%.",
        "",
        [
          ["Write No change", "A zero change is written in words."],
          ["Hide the chip at zero", "No chip when nothing changed."],
        ],
      ),
      F(
        "uneven-tiles",
        "L5",
        "low",
        "One of the four tiles has a sparkline and three do not. All four are the same height, so three tiles have an empty lower half.",
        "",
        [
          ["All four or none", "Every tile has a sparkline, or the row uses the short tile with no chart."],
          ["Shorter tiles for the three", "Tiles without a chart are only as tall as their text."],
        ],
      ),
      S("chart-status-hues", "The sleep score ring and its four bars are red while the score reads 82, Good."),
    ],
  },
  "project-board": {
    good: "Columns have counts, cards show id, label, comments and owner, and the open ticket is outlined.",
    findings: [
      F(
        "priority-dots",
        "C6 C5",
        "medium",
        "Priority is a small coloured dot on each card: grey, amber, pink and red. The order from low to urgent cannot be read from these colours, and there is no word or shape. In dark the grey dot almost disappears.",
        "The dots have a tooltip name: Low priority, Medium priority, High priority, Urgent. Medium uses chart slot 4, High uses chart slot 8 and Urgent uses the danger colour.",
        [
          ["Level bars", "A small three-bar mark: one, two or three bars filled. Urgent is the same mark in red with the word."],
          ["Chip with a word", "Low, Medium, High or Urgent as a small chip."],
        ],
      ),
      F(
        "cut-initials",
        "C8 L6",
        "low",
        "The five avatars in the header overlap so far that only one letter of each shows. Same as Avatar Group.",
        "",
        [
          ["Same fix as Avatar Group", "Less overlap, so both initials can be read."],
          ["Show three and a count", "Three avatars and +2."],
        ],
      ),
    ],
  },
  "calendar-template": {
    good: "Month, Week and Day are one switch, today is marked in both calendars, and a line shows the current time.",
    findings: [
      F(
        "squashed-button",
        "S3 K1",
        "medium",
        "New event, the main action of the screen, is 21px tall. Every other button here is 36px. It looks squeezed and is below the 24px minimum target.",
        "Measured at 1440px: New event 123×21, Today 67×36.",
        [
          ["Normal height", "New event is a normal 36px button."],
          ["Full width of the sidebar", "A 36px button as wide as the small calendar under it."],
        ],
      ),
      F(
        "colour-mismatch",
        "K5 C6",
        "medium",
        "The list My calendars says Work is pink, Team is blue and Personal is orange. In the week grid the same events are blue, purple and green. Up next follows the list, the grid does not. Same as the Calendar block.",
        "Design review: pink dot in Up next, blue in the grid. Standup: blue dot, purple in the grid. Gym: orange dot, green in the grid. Seen with the PR 15 chart colours. On main the dots are other colours and still do not match the grid.",
        [
          ["One colour per calendar", "The dots in My calendars and Up next take the colour of the event in the grid."],
          ["Grid follows the dots", "Events in the grid take the dot colours."],
        ],
      ),
      F(
        "week-arrows",
        "K4 C3",
        "low",
        "The same job has two looks on one screen. The arrows of the small calendar are quiet and neutral. The arrows of the week view are accent blue in light, and in dark their hover is a strong block.",
        "QA hover check, dark, 1440px: Previous week and Next week change 12.6% of their area on hover, which the check marks as loud. They are the tertiary Button with only an icon.",
        [
          ["Ghost Icon Button for both", "Both pairs of arrows are the neutral ghost Icon Button, with its soft tint on hover."],
          ["Leave it", "Keep the accent arrows on the week view."],
        ],
      ),
    ],
  },
  // ─── Foundations ──────────────────────────────────────────
  color: {
    good: "Tokens are grouped by role, each with its live value, and the page says to use the names and never raw colours.",
    findings: [
      F(
        "same-values",
        "C1 K4",
        "medium",
        "Several surface tokens have the same value in light. Canvas, surface-hover, surface-disabled and sunken are one tone, and that tone is almost white. So the hover of a white surface is a change nobody can see. This is the cause of the weak hovers found in Stepper, Data Grid, Calendar and Table Card.",
        "Light: canvas, surface-hover, surface-disabled and sunken are all oklch(98.4% 0.006 252). Surface is #fff. Muted is oklch(95.8% 0.013 250).",
        [
          ["Hover moves one step down", "surface-hover takes the muted tone, which can be seen on white and on the canvas."],
          ["Keep the values", "Leave them, and each component picks a stronger tone itself."],
        ],
      ),
      F(
        "token-order",
        "L5 L4",
        "low",
        "In Status and Charts the swatches run across three columns in raw order, so one family is split over several rows. One row holds status-danger-solid, status-success-text and status-danger-text. A chart colour and its active shade are often on different rows.",
        "",
        [
          ["One row per family", "Status: one row per status, with tint, foreground, solid and text. Charts: one row per pair, base and active."],
          ["Sort by name", "Keep three columns and sort the names so a family at least sits together."],
        ],
      ),
      S("status-theme", "The Status group shows it: each status token has one value in light and another in dark."),
      S("chart-palette", "The Charts group lists the nine series colours and their active shades."),
    ],
  },
  typography: {
    good: "Every style has its name, size, line height and weight next to a live sample, and only three weights are used.",
    findings: [
      F(
        "cut-samples",
        "T3",
        "low",
        "The two largest samples are cut with three dots, so the display styles are the only ones that cannot be seen in full.",
        "text-display-lg shows The quick brown fox ju… at 1440px.",
        [
          ["Short sample for display sizes", "The display rows use two or three words, as the title rows already do (Quarterly revenue)."],
          ["Let it wrap", "The long sentence wraps to a second line."],
        ],
      ),
      S("tiny-text", "The scale has one 10px style, text-micro-emphasis."),
    ],
  },
  spacing: clean("One 4px scale with half steps, and control and icon sizes are tokens of their own."),
  radius: {
    good: "Corners are picked by role, and each role says what it is for.",
    findings: [
      F(
        "intro-numbers",
        "K5",
        "medium",
        "The intro says corners are crisp: 4px on controls, 6px on surfaces. The table right under it shows 14px for controls and 24px for surfaces. The words describe an older, sharper shape than the one the site uses.",
        "The sentence is fixed text in the page. The numbers in the table are read from the tokens.",
        [
          ["Write the intro from the tokens", "The sentence reads the control and surface values from the tokens, so it cannot go out of date."],
          ["No numbers in the intro", "The intro says only that a role is picked, and the table carries the numbers."],
        ],
      ),
      F(
        "missing-descriptions",
        "K5",
        "low",
        "Two roles have no description: rounded-dialog and rounded-action. Every other role says where it is used.",
        "",
        [
          ["Show the token's own description", "Both tokens already have a description in the token file: Modal dialogs and drawers, and The action that commits a panel, such as Apply. The page shows them."],
          ["Leave them", "The names are enough."],
        ],
      ),
    ],
  },
  elevation: {
    good: "Four system shadows with a line each on when to use them, and component shadows are kept apart.",
    findings: [
      F(
        "invisible-samples",
        "S2",
        "low",
        "The shadow-raised and shadow-hairline samples are white cards on a white page. Their shadows are so soft that the cards have no visible edge, so the page does not show what the tokens do.",
        "Seen in light at 1440px.",
        [
          ["Samples on a tinted panel", "The four samples sit on a panel in the strong surface tone, where a soft shadow and a hairline can be seen."],
          ["Zoomed corner", "Each sample adds a small enlarged corner."],
        ],
      ),
    ],
  },
  motion: {
    good: "Durations and easings are named tokens, and Play shows each curve.",
    findings: [
      F(
        "missing-notes",
        "K5",
        "low",
        "Seven of the sixteen durations have no line on when to use them: move, reveal, hold, sweep, loop, ambient and marquee. These are the long ones, where a wrong pick does the most harm.",
        "",
        [
          ["Show the token's own description", "Each of the seven already has a description in the token file. The page reads it, so no row is empty."],
          ["Split the table", "Interface durations in one table and effect durations in a second, with one note for the group."],
        ],
      ),
      S("ambient-motion", "The scale has loop, ambient and marquee durations of 6, 12 and 40 seconds for effects that run at rest."),
    ],
  },
  icons: {
    good: "One line style in three sizes, and the usage block shows how to name an icon button and hide a decorative icon.",
    findings: [
      F(
        "source-name",
        "K5",
        "medium",
        "The line under the title says Remix Icon. The first section says the icons come from Smart Icons, our own set. A reader does not know which one is true.",
        "",
        [
          ["Say Smart Icons in both", "The line under the title reads: Smart Icons, line style, in three sizes."],
          ["No source in the lead", "The lead only says line style, three sizes."],
        ],
      ),
      F(
        "numbered-names",
        "K7",
        "low",
        "Two icons have a number in the name: Filter3 and Settings3. The number means nothing here, and a person who types Filter or Settings has to guess.",
        "",
        [
          ["Plain names", "Filter and Settings, with the old names kept as aliases."],
          ["Keep the names", "Leave them and rely on search."],
        ],
      ),
    ],
  },
  breakpoints: {
    good: "Each breakpoint has its width and a line on what changes there, and the page shows this window's size.",
    findings: [S("accent-text-dark", "The active breakpoint, xl, measures 3.44:1 in dark.")],
  },
  theming: {
    good: "Light and dark scopes sit side by side, and the accent demo covers checkbox, switch, radio, slider and tabs.",
    findings: [
      F(
        "status-accent",
        "C3 C6",
        "low",
        "The accent presets include Red. With red as the accent, the primary button, the checked boxes and the focus ring all look like danger, and a Save button cannot be told from a Delete button.",
        "Presets seen: Cobalt, Harbor, Lagoon, Terracotta, Red, Orange, Emerald, Teal and three more.",
        [
          ["No status hues in the presets", "Red leaves the presets. A custom colour is still possible."],
          ["Keep, with a note", "Red stays, and the picker says it will look like the danger colour."],
        ],
      ),
      S("accent-theme", "The two Open buttons under Scopes show it side by side: one blue in the light scope, another in the dark scope."),
      S("accent-text-dark", "The link How theming works measures 3.44:1 in dark."),
      S("disabled-accent", "Reset is a pale accent link while there is nothing to reset."),
      S("tiny-text", "The 64% inside the progress ring is 10px."),
    ],
  },
};
