import { useState } from "react";
import { BookOpenIcon, ChatBubbleIcon, GlobeIcon, LinkIcon, MailIcon, MegaphoneIcon, NewspaperIcon, SearchIcon } from "@agenticuix/react";
import { RankedListCard, type RankedRow, type RankedTab } from "@agenticuix/react";
import { Stage } from "./agent-demos";

/* Sample data only: made-up links, sites and numbers (.example addresses). */

const link = (slug: string, value: number): RankedRow => ({ id: slug, label: `go.northpeak.example/${slug}`, value, icon: LinkIcon });
const page = (path: string, value: number): RankedRow => ({ id: path, label: `northpeak.example${path}`, value, icon: GlobeIcon });

export const LINK_TABS: RankedTab[] = [
  {
    id: "short",
    label: "Short links",
    rows: [
      link("launch-week", 144),
      link("pricing-q4", 49),
      link("demo-call", 35),
      link("docs-start", 27),
      link("webinar-dec", 21),
      link("partner-kit", 16),
      link("case-study", 13),
      link("changelog", 11),
      link("trial-start", 9),
      link("brand-assets", 6),
      link("status-page", 4),
      link("job-board", 2),
    ],
  },
  {
    id: "dest",
    label: "Destination URLs",
    rows: [
      page("/pricing", 188),
      page("/docs/getting-started", 72),
      page("/blog/agent-workflows", 41),
      page("/book-a-demo", 33),
      page("/changelog/2026-12", 19),
      page("/customers/riverline-logistics-annual-review", 12),
      page("/careers", 6),
      page("/legal/privacy", 2),
      page("/status", 2),
      page("/security", 1),
    ],
  },
];

const site = (id: string, label: string, value: number, icon: RankedRow["icon"]): RankedRow => ({ id, label, value, icon });

export const REFERRER_TABS: RankedTab[] = [
  {
    id: "referrers",
    label: "Referrers",
    views: [
      {
        id: "domain",
        label: "Domain",
        rows: [
          site("direct", "(direct)", 417, LinkIcon),
          site("search", "search.example", 56, SearchIcon),
          site("mail", "mail.example", 21, MailIcon),
          site("forum", "forum.example", 9, ChatBubbleIcon),
          site("news", "dailybrief.example", 4, NewspaperIcon),
          site("docs", "handbook.example", 2, BookOpenIcon),
          site("ads", "adnetwork.example", 1, MegaphoneIcon),
          site("blog", "studio-notes.example", 1, GlobeIcon),
          site("chat", "teamchat.example", 1, ChatBubbleIcon),
        ],
      },
      {
        id: "url",
        label: "URL",
        rows: [
          site("direct", "(direct)", 417, LinkIcon),
          site("search-q", "search.example/results?q=agent+ui+kit", 48, SearchIcon),
          site("mail-w", "mail.example/weekly/issue-48", 21, MailIcon),
          site("forum-t", "forum.example/t/best-react-dashboard-kits/2291", 9, ChatBubbleIcon),
          site("search-i", "search.example/images", 8, SearchIcon),
          site("news-a", "dailybrief.example/2026/12/tools-we-use", 4, NewspaperIcon),
          site("docs-h", "handbook.example/design/systems/templates/light", 2, BookOpenIcon),
          site("ads-c", "adnetwork.example/c/winter-campaign", 1, MegaphoneIcon),
        ],
      },
    ],
  },
  {
    id: "utm",
    label: "UTM parameters",
    views: [
      {
        id: "source",
        label: "Source",
        rows: [
          site("u-news", "newsletter", 96, MailIcon),
          site("u-social", "social", 64, ChatBubbleIcon),
          site("u-partner", "partner", 31, LinkIcon),
          site("u-ads", "paid-search", 18, MegaphoneIcon),
          site("u-event", "event-booth", 7, GlobeIcon),
        ],
      },
      {
        id: "campaign",
        label: "Campaign",
        rows: [
          site("c-launch", "launch-week-2026", 120, MegaphoneIcon),
          site("c-winter", "winter-offer", 52, MegaphoneIcon),
          site("c-onboard", "onboarding-drip", 23, MailIcon),
          site("c-webinar", "webinar-dec", 11, GlobeIcon),
        ],
      },
    ],
  },
];

/** Both variants: plain tabs for links, and tabs with a grouping switch for referrers. */
export function RankedListDemo() {
  const [opened, setOpened] = useState<string | null>(null);
  const open = (row: RankedRow) => setOpened(row.label);
  return (
    <Stage minHeight={560}>
      <div className="flex w-full max-w-5xl flex-col gap-3">
        <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-2">
          <RankedListCard label="Top links" tabs={LINK_TABS} tone={2} onRowAction={open} onViewAll={() => setOpened("All links")} footer="Sample data: made-up links and numbers." />
          <RankedListCard label="Top referrers" tabs={REFERRER_TABS} tone={5} onRowAction={open} onViewAll={() => setOpened("All referrers")} footer="Sample data: made-up sites and numbers." />
        </div>
        <p className="min-h-5 text-caption text-fg-tertiary" aria-live="polite">
          {opened ? `Opened ${opened}` : "Click or press Enter on a row to open it."}
        </p>
      </div>
    </Stage>
  );
}
