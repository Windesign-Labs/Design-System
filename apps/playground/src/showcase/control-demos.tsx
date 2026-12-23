import { useState } from "react";
import {
  Chip,
  ConfirmButton,
  ExpandableText,
  HistogramRange,
  Menu,
  MenuItem,
  ReactionBar,
  ReorderList,
  RulerSlider,
  ScrubField,
  SplitButton,
  TagInput,
  toast,
} from "@agenticuix/react";
import { CalendarIcon, ClockIcon, CopyIcon, GitMergeIcon, SendIcon, TrashIcon } from "@agenticuix/react";
import type { CatalogEntry } from "./catalog";

/** Demos for the controls that act in place: split and confirm buttons, tag input, rulers, reactions and reordering. */

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const MERGE = [
  { id: "merge", label: "Merge", description: "Keep every commit", icon: GitMergeIcon },
  { id: "squash", label: "Squash and merge", description: "One commit on main", icon: GitMergeIcon },
  { id: "rebase", label: "Rebase and merge", description: "Replay commits on main", icon: GitMergeIcon },
];

function SplitButtonDemo() {
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-4">
      <SplitButton
        menuLabel="Merge options"
        options={MERGE}
        isPending={busy}
        onPress={(id) => {
          setBusy(true);
          void wait(1200).then(() => {
            setBusy(false);
            toast.success(`${MERGE.find((m) => m.id === id)?.label}: done`);
          });
        }}
      />
      <SplitButton
        variant="secondary"
        size="sm"
        menuLabel="More ways to send"
        leadingIcon={SendIcon}
        onPress={() => toast.success("Sent")}
        menu={
          <Menu placement="bottom end" onAction={(key) => toast.success(key === "later" ? "Scheduled for tomorrow, 9:00" : "Saved as a draft")}>
            <MenuItem id="later" icon={ClockIcon}>
              Send tomorrow at 9:00
            </MenuItem>
            <MenuItem id="draft" icon={CopyIcon}>
              Save as draft
            </MenuItem>
          </Menu>
        }
      >
        Send
      </SplitButton>
    </div>
  );
}

const isEmail = (text: string) => (/^\S+@\S+\.\S+$/.test(text) ? null : `“${text}” is not an email address`);

function TagInputDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <TagInput label="Keywords" defaultValue={["typography", "tokens", "motion"]} description="Enter or a comma adds. Paste a list to add many." maxTags={8} />
      <TagInput label="Invite by email" defaultValue={["mia@example.com"]} placeholder="name@example.com" validate={isEmail} />
    </div>
  );
}

function ScrubFieldDemo() {
  const [box, setBox] = useState({ w: 220, h: 96, x: 24, r: 16 });
  const set = (key: keyof typeof box) => (v: number) => setBox((b) => ({ ...b, [key]: v }));
  return (
    <div className="grid w-full max-w-2xl gap-5 sm:grid-cols-[1fr_14rem]">
      <div className="flex h-56 items-center overflow-hidden rounded-xl bg-muted">
        <div className="shrink-0 border border-line-field bg-surface shadow-raised" style={{ width: box.w, height: box.h, marginInlineStart: box.x, borderRadius: box.r }} />
      </div>
      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-2 gap-2">
          <ScrubField label="Width" shortLabel="W" value={box.w} onChange={set("w")} minValue={40} maxValue={320} />
          <ScrubField label="Height" shortLabel="H" value={box.h} onChange={set("h")} minValue={24} maxValue={200} />
          <ScrubField label="Left" shortLabel="X" value={box.x} onChange={set("x")} minValue={0} maxValue={120} />
          <ScrubField label="Corner radius" shortLabel="R" value={box.r} onChange={set("r")} minValue={0} maxValue={48} />
        </div>
        <p className="text-body-sm text-fg-secondary">Drag a letter sideways, or type a sum such as 240 / 3.</p>
      </div>
    </div>
  );
}

function RulerSliderDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <RulerSlider label="Target weight" defaultValue={68} minValue={40} maxValue={140} step={0.5} majorEvery={10} formatValue={(v) => `${v.toFixed(1)} kg`} />
      <RulerSlider label="Monthly budget" defaultValue={2400} minValue={0} maxValue={10000} step={50} majorEvery={10} formatValue={(v) => `$${v.toLocaleString("en")}`} />
    </div>
  );
}

const STAYS = [2, 5, 9, 16, 24, 38, 52, 61, 58, 47, 40, 33, 27, 19, 14, 11, 8, 6, 3, 2, 0, 1, 2, 1];

const HistogramRangeDemo = () => (
  <div className="w-full max-w-sm">
    <HistogramRange label="Price per night" counts={STAYS} minValue={20} maxValue={500} step={5} defaultValue={[90, 280]} formatValue={(v) => `$${v}`} countLabel="places to stay" />
  </div>
);

const REVIEW =
  "We moved four product teams onto one set of components in a quarter. The first two weeks went into naming, which felt slow at the time and paid for itself later. After that, new screens took days instead of weeks, and design reviews stopped being about button heights. What surprised us most was support: tickets about confusing forms fell by a third, because every form now behaves the same way. If I started again, I would write the motion rules on day one.";

const ExpandableTextDemo = () => (
  <div className="flex w-full max-w-md flex-col gap-6">
    <ExpandableText>{REVIEW}</ExpandableText>
    <ExpandableText lines={2} textClassName="text-body-sm text-fg-secondary">
      A short note fits, so it shows no button.
    </ExpandableText>
  </div>
);

const ReactionBarDemo = () => (
  <div className="flex w-full max-w-sm flex-col gap-2 rounded-xl border border-line bg-surface p-4">
    <p className="text-body-md text-fg">The new onboarding is live for everyone. Thank you all for the late nights.</p>
    <ReactionBar
      aria-label="Reactions to the launch note"
      defaultReactions={[
        { emoji: "🎉", label: "Celebrate", count: 9, mine: true, people: ["Priya Nair", "Sam Rivera"] },
        { emoji: "❤️", label: "Love", count: 4, people: ["Mia Chen", "Jordan Lee"] },
        { emoji: "👀", label: "Looking", count: 1, people: ["Alex Morgan"] },
      ]}
    />
  </div>
);

const PRIORITIES = [
  { id: "speed", title: "Faster first load", tag: "Performance" },
  { id: "search", title: "Search across projects", tag: "Feature" },
  { id: "billing", title: "Clearer invoices", tag: "Billing" },
  { id: "mobile", title: "Phone layout for reports", tag: "Mobile" },
  { id: "export", title: "Export to CSV", tag: "Feature" },
];

function ReorderListDemo({ count = 5 }: { count?: number }) {
  const [items, setItems] = useState(PRIORITIES.slice(0, count));
  return (
    <div className="w-full max-w-md">
      <ReorderList aria-label="Priorities for next quarter" items={items} onChange={setItems} getLabel={(item) => item.title} numbered>
        {(item) => (
          <div className="flex items-center justify-between gap-3">
            <span className="truncate text-body-md-strong text-fg">{item.title}</span>
            <Chip variant="compact" color="neutral">
              {item.tag}
            </Chip>
          </div>
        )}
      </ReorderList>
    </div>
  );
}

function ConfirmButtonDemo() {
  const [tries, setTries] = useState(0);
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <ConfirmButton icon={TrashIcon} question="Delete this file?" doneLabel="File deleted" onConfirm={() => wait(900)} onUndo={() => toast.success("File restored")}>
        Delete
      </ConfirmButton>
      <ConfirmButton
        icon={CalendarIcon}
        question="Cancel the booking?"
        confirmLabel="Cancel it"
        cancelLabel="Keep it"
        doneLabel="Booking cancelled"
        failedLabel="No connection"
        onConfirm={async () => {
          await wait(900);
          setTries((n) => n + 1);
          if (tries % 2 === 0) throw new Error("offline");
        }}
      >
        Cancel booking
      </ConfirmButton>
      <p className="text-body-sm text-fg-secondary">The second one fails the first time, to show Try again.</p>
    </div>
  );
}

export const CONTROL_ENTRIES: CatalogEntry[] = [
  {
    slug: "split-button",
    isNew: true,
    name: "Split Button",
    group: "Actions",
    summary: "One press for the usual action, and a joined chevron to pick its siblings.",
    imports: ["SplitButton"],
    aliases: ["button with menu", "dropdown button", "merge button"],
    preview: () => <SplitButton menuLabel="Merge options" options={MERGE} />,
    demo: () => <SplitButtonDemo />,
  },
  {
    slug: "confirm-button",
    isNew: true,
    name: "Confirm Button",
    group: "Actions",
    summary: "Asks once more in its own place, then shows the result with Undo or Try again.",
    imports: ["ConfirmButton"],
    aliases: ["inline confirm", "delete confirmation", "two-step button"],
    preview: () => (
      <ConfirmButton icon={TrashIcon} question="Delete this file?" onConfirm={() => wait(900)} doneLabel="File deleted">
        Delete
      </ConfirmButton>
    ),
    demo: () => <ConfirmButtonDemo />,
  },
  {
    slug: "reaction-bar",
    isNew: true,
    name: "Reaction Bar",
    group: "Actions",
    summary: "Emoji reactions with rolling counts, names on hover and a small picker.",
    imports: ["ReactionBar"],
    aliases: ["emoji reactions", "emoji picker", "likes"],
    preview: () => (
      <ReactionBar
        aria-label="Reactions"
        defaultReactions={[
          { emoji: "🎉", label: "Celebrate", count: 9, mine: true },
          { emoji: "❤️", label: "Love", count: 4 },
        ]}
      />
    ),
    demo: () => <ReactionBarDemo />,
  },
  {
    slug: "tag-input",
    isNew: true,
    name: "Tag Input",
    group: "Forms",
    summary: "Free text turned into tags: Enter, comma or paste adds; a repeat pulses the tag already there.",
    imports: ["TagInput"],
    aliases: ["chips input", "token field", "keywords", "email chips"],
    preview: () => (
      <div className="w-full max-w-72">
        <TagInput label="Keywords" defaultValue={["typography", "tokens"]} description="Enter or a comma adds" />
      </div>
    ),
    demo: () => <TagInputDemo />,
  },
  {
    slug: "scrub-field",
    isNew: true,
    name: "Scrub Field",
    group: "Forms",
    summary: "A compact number field for property panels: drag its label, or type a sum.",
    imports: ["ScrubField"],
    aliases: ["drag number input", "property panel", "inspector", "scrubber"],
    preview: () => (
      <div className="grid w-full max-w-60 grid-cols-2 gap-2">
        <ScrubField label="Width" shortLabel="W" defaultValue={220} />
        <ScrubField label="Height" shortLabel="H" defaultValue={96} />
      </div>
    ),
    demo: () => <ScrubFieldDemo />,
  },
  {
    slug: "ruler-slider",
    isNew: true,
    name: "Ruler Slider",
    group: "Forms",
    summary: "A ruled tape that slides under a fixed mark: drag, flick and it settles on a step.",
    imports: ["RulerSlider"],
    aliases: ["ruler picker", "tape slider", "dial"],
    preview: () => (
      <div className="w-full max-w-72">
        <RulerSlider label="Weight" defaultValue={68} minValue={40} maxValue={140} formatValue={(v) => `${v} kg`} />
      </div>
    ),
    demo: () => <RulerSliderDemo />,
  },
  {
    slug: "histogram-range",
    isNew: true,
    name: "Histogram Range",
    group: "Forms",
    summary: "A range filter over bars that show how many results fall where, with a live total.",
    imports: ["HistogramRange"],
    aliases: ["price range", "range filter", "distribution slider"],
    preview: () => (
      <div className="w-full max-w-72">
        <HistogramRange label="Price" counts={STAYS} minValue={20} maxValue={500} step={5} defaultValue={[90, 280]} formatValue={(v) => `$${v}`} countLabel="places" />
      </div>
    ),
    demo: () => <HistogramRangeDemo />,
  },
  {
    slug: "expandable-text",
    isNew: true,
    name: "Expandable Text",
    group: "Data display",
    summary: "A long passage cut to a few lines that opens in place, only when something is cut off.",
    imports: ["ExpandableText"],
    aliases: ["show more", "read more", "clamp"],
    preview: () => (
      <div className="w-full max-w-72">
        <ExpandableText textClassName="text-body-sm text-fg">{REVIEW}</ExpandableText>
      </div>
    ),
    demo: () => <ExpandableTextDemo />,
  },
  {
    slug: "reorder-list",
    isNew: true,
    name: "Reorder List",
    group: "Data display",
    summary: "A short list put in order by dragging a grip, or with the arrow keys.",
    imports: ["ReorderList"],
    aliases: ["sortable list", "drag and drop list", "priorities"],
    preview: () => <ReorderListDemo count={3} />,
    demo: () => <ReorderListDemo />,
  },
];
