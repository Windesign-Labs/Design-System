import { ArrowUpIcon, GitBranchSolidIcon, PackageSolidIcon } from "@windesign-ds/react";
import { Button, CopyButton, IconLinkButton, Link } from "@windesign-ds/react";
import { REPO_URL, SITE_NAME, VERSION } from "./meta";

const NPM_URL = "https://www.npmjs.com/package/@windesign-ds/react";
const INSTALL = "npm install @windesign-ds/react @windesign-ds/styles";
import { PATTERN_GROUPS, groupSlug } from "./routes";
import { Wordmark } from "./site-header";
import { SignInGate } from "./gated-code";

type FooterLink = { label: string; href: string; external?: boolean };

const RESOURCES: FooterLink[] = [
  { label: "Getting started", href: "#/docs" },
  { label: "Installation", href: "#/docs/installation" },
  { label: "CLI", href: "#/docs/cli" },
  { label: "MCP server", href: "#/docs/mcp" },
  { label: "Use with AI", href: "#/ai" },
  { label: "Theming", href: "#/docs/theming" },
];

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Components",
    links: [
      { label: "Data Table", href: "#/components/data-table" },
      { label: "Date Picker", href: "#/components/date-picker" },
      { label: "Select", href: "#/components/select" },
      { label: "File Upload", href: "#/components/file-upload" },
      { label: "Command Palette", href: "#/components/command-palette" },
      { label: "View all", href: "#/components" },
    ],
  },
  {
    title: "Agentic",
    links: [
      { label: "The design team", href: "#/docs/design-team" },
      { label: "Intake questions", href: "#/docs/intake" },
      { label: "Visual check", href: "#/docs/visual-check" },
      { label: "Composer", href: "#/components/composer" },
      { label: "Agent Thinking", href: "#/components/agent-thinking" },
      { label: "Task List", href: "#/components/task-list" },
    ],
  },
  { title: "Patterns", links: [...PATTERN_GROUPS.map((g) => ({ label: g, href: `#/section/${groupSlug(g)}` })), { label: "Foundations", href: "#/section/foundations" }, { label: "Motion", href: "#/docs/motion" }] },
  { title: "Resources", links: RESOURCES },
  {
    title: "Company",
    links: [
      { label: "Pricing", href: "#/pricing" },
      { label: "Licence", href: "#/docs/license" },
      { label: "FAQ", href: "#/docs/faq" },
      { label: "Changelog", href: "#/docs/changelog" },
      { label: "Source on GitHub", href: REPO_URL, external: true },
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
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          {credit}
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {RESOURCES.slice(0, 4).map((link) => (
              <li key={link.label}>
                <FooterAnchor link={link} />
              </li>
            ))}
          </ul>
        </div>
      </footer>
    );

  return (
    <footer className="overflow-hidden border-t border-line bg-sunken">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 pt-14 pb-10 sm:px-8 lg:grid-cols-12">
        <div className="flex flex-col items-start gap-5 lg:col-span-4">
          <Wordmark showVersion={false} />
          <p className="max-w-xs text-body-md text-fg-secondary">The all-in-one agentic UI library: components, a smooth theme, and a design team of agents that checks the result.</p>
          {/* The one line most people need, ready to copy. */}
          <SignInGate compact className="w-full max-w-sm">
            <div className="flex w-full items-center gap-2 rounded-control-md border border-line bg-surface py-1.5 ps-3 pe-1.5">
              <code className="min-w-0 flex-1 truncate font-code text-body-sm text-fg">{INSTALL}</code>
              <CopyButton value={INSTALL} iconOnly label="Copy the install command" size="sm" variant="tertiary" />
            </div>
          </SignInGate>
          <div className="flex items-center gap-2">
            <IconLinkButton icon={GitBranchSolidIcon} size="small" href={REPO_URL} target="_blank" rel="noreferrer" aria-label="Source on GitHub" />
            <IconLinkButton icon={PackageSolidIcon} size="small" href={NPM_URL} target="_blank" rel="noreferrer" aria-label="@windesign-ds/react on npm" />
          </div>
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
          <p className="text-body-sm text-fg-secondary">
            © {new Date().getFullYear()} {SITE_NAME} · v{VERSION}
          </p>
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
      {/* The name, set large and faint along the bottom edge. SVG text scales with the
          width without a hand-picked font size; it's decoration, so it's hidden from
          assistive tech. */}
      <svg aria-hidden viewBox="0 0 1000 150" className="mx-auto -mb-6 block w-full max-w-6xl px-5 text-line select-none sm:-mb-10 sm:px-8">
        <text x="500" y="135" textAnchor="middle" fontSize={190} className="fill-current font-display" style={{ letterSpacing: "-0.04em" }}>
          {SITE_NAME}
        </text>
      </svg>
    </footer>
  );
}
