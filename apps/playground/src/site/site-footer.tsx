import { ArrowUpIcon } from "@agenticuix/react";
import { Button, CopyButton, Link, cx, focusRingNative } from "@agenticuix/react";
import { GitHubButton } from "./github-button";
import { AgenticLogo } from "./logo";
import { HELP_CONTACTS } from "./help-content";
import { REPO_URL, SITE_NAME, VERSION } from "./meta";

const INSTALL = "npx agenticuix@latest init";
import { PATTERN_GROUPS, groupSlug } from "./routes";

type FooterLink = { label: string; href: string; external?: boolean };

const RESOURCES: FooterLink[] = [
  { label: "Getting started", href: "/docs" },
  { label: "Installation", href: "/docs/installation" },
  { label: "CLI", href: "/docs/cli" },
  { label: "MCP server", href: "/docs/mcp" },
  { label: "Use with AI", href: "/ai" },
  { label: "Theming", href: "/docs/theming" },
];

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Components",
    links: [
      { label: "Data Table", href: "/components/data-table" },
      { label: "Date Picker", href: "/components/date-picker" },
      { label: "Select", href: "/components/select" },
      { label: "File Upload", href: "/components/file-upload" },
      { label: "Command Palette", href: "/components/command-palette" },
      { label: "View all", href: "/components" },
    ],
  },
  {
    title: "Agentic",
    links: [
      { label: "The design team", href: "/docs/design-team" },
      { label: "Intake questions", href: "/docs/intake" },
      { label: "Visual check", href: "/docs/visual-check" },
      { label: "Composer", href: "/components/composer" },
      { label: "Agent Thinking", href: "/components/agent-thinking" },
      { label: "Task List", href: "/components/task-list" },
    ],
  },
  { title: "Patterns", links: [...PATTERN_GROUPS.map((g) => ({ label: g, href: `/section/${groupSlug(g)}` })), { label: "Foundations", href: "/section/foundations" }, { label: "Motion", href: "/docs/motion" }] },
  { title: "Resources", links: RESOURCES },
  {
    title: "Company",
    links: [
      { label: "Pricing", href: "/pricing" },
      { label: "Help and contact", href: "/help" },
      { label: "Blog", href: "/blog" },
      { label: "Licence", href: "/docs/license" },
      { label: "FAQ", href: "/docs/faq" },
      { label: "Changelog", href: "/docs/changelog" },
      { label: "Get on GitHub", href: REPO_URL, external: true },
    ],
  },
];

function FooterAnchor({ link }: { link: FooterLink }) {
  return (
    <Link
      href={link.href}
      variant="quiet"
      isExternal={link.external}
      target={link.external ? "_blank" : undefined}
      rel={link.external ? "noreferrer" : undefined}
      className="text-body-sm"
    >
      {link.label}
    </Link>
  );
}

/** The two addresses we answer, on every page: email only, no form. */
function ContactLine() {
  return (
    <ul aria-label="Contact" className="flex flex-wrap gap-x-5 gap-y-2">
      {HELP_CONTACTS.map((contact) => (
        <li key={contact.id} title={contact.email} className="flex min-w-0 items-baseline gap-1.5 text-body-sm text-fg-tertiary">
          <span>{contact.title}</span>
          <Link href={`mailto:${contact.email}`} variant="quiet" className="truncate text-body-sm">
            {contact.email}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * The site footer. On the home page it's a full index of the site; beside the
 * docs sidebar, which already lists everything, it's one line.
 */
export function SiteFooter({ compact = false }: { compact?: boolean }) {
  const credit = (
    <p className="text-body-sm text-fg-secondary">
      {SITE_NAME} · v{VERSION} · Built on React Aria and design tokens
    </p>
  );

  if (compact)
    return (
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-6 sm:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {credit}
            <nav aria-label="Footer">
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {[...RESOURCES.slice(0, 4), { label: "Help", href: "/help" }].map((link) => (
                  <li key={link.label}>
                    <FooterAnchor link={link} />
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <ContactLine />
        </div>
      </footer>
    );

  return (
    <footer className="overflow-hidden border-t border-line bg-sunken">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 pt-14 pb-10 sm:px-8 lg:grid-cols-12">
        <div className="flex flex-col items-start gap-5 lg:col-span-4">
          {/* The wordmark, set large: the link between "agentic" and "ui" keeps changing colour. */}
          <a href="/home" aria-label={`${SITE_NAME} home`} className={cx("rounded-control-sm transition-opacity duration-(--ds-motion-duration-base) ease-out hover:opacity-80 motion-reduce:transition-none", focusRingNative)}>
            <AgenticLogo className="h-10 sm:h-12" />
          </a>
          <p className="max-w-xs text-body-md text-fg-secondary">Your agentic design system, and the agents that check it.</p>
          {/* The one line most people need, ready to copy. */}
          <div className="flex w-full max-w-sm items-center gap-2 rounded-control-md border border-line bg-surface py-1.5 ps-3 pe-1.5">
            <code className="min-w-0 flex-1 truncate font-code text-body-sm text-fg">{INSTALL}</code>
            <CopyButton value={INSTALL} iconOnly label="Copy the install command" size="sm" variant="ghost" />
          </div>
          <GitHubButton />
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8 lg:grid-cols-5">
          {COLUMNS.map((column) => (
            <div key={column.title} className="flex flex-col gap-3">
              <h2 className="text-body-sm-strong text-fg">{column.title}</h2>
              <ul className="flex flex-col gap-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <FooterAnchor link={link} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex flex-col gap-2">
            <p className="text-body-sm text-fg-secondary">
              © {new Date().getFullYear()} {SITE_NAME} · v{VERSION}
            </p>
            <ContactLine />
          </div>
          <Button
            variant="tertiary"
            size="sm"
            leadingIcon={ArrowUpIcon}
            onPress={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="self-start sm:self-auto"
          >
            Back to top
          </Button>
        </div>
      </div>
    </footer>
  );
}
