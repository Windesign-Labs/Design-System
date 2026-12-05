import { Fragment } from "react";
import type { ReactNode } from "react";
import { RiArrowLeftLine, RiArrowRightLine } from "@remixicon/react";
import { Card, CardPanel, Link, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow, cx, focusRingNative } from "@windesign-ds/react";
import { AgentTeam } from "./agent-team";
import { DOC_PAGES } from "./docs-content";
import type { DocPage } from "./docs-content";
import { CodeBlock } from "./gated-code";
import { SITE_NAME } from "./meta";
import { Page, PageHeader } from "./pages";

/**
 * The documentation pages. Each is Markdown (docs-content.ts) drawn with the
 * system's own parts: CodeBlock for fences, Table for tables, Link for links.
 * The renderer covers what the docs use: headings, paragraphs, lists one level
 * deep, tables, fences, and inline code, bold and links.
 */

/** Where the rule files' links to each other go on the site. */
const FILE_ROUTES: Record<string, string> = {
  "intake.md": "#/docs/intake",
  "motion.md": "#/docs/motion",
  "team.md": "#/docs/design-team",
  "visual-qa.md": "#/docs/visual-check",
  "new-component.md": "#/docs/new-components",
};

/** The rule files name the system by its package's working name; the site shows the product name. */
const named = (text: string) => text.replace(/\bWindesign\b(?![-.])/g, SITE_NAME);

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[`*]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/* ── Inline ──────────────────────────────────────────────────────────────── */

const INLINE = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

function Inline({ text }: { text: string }) {
  const parts = text.split(INLINE);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("`")) {
          return (
            <code key={i} className="rounded-xs bg-muted px-1 py-0.5 font-code text-body-sm text-fg">
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith("**")) {
          return (
            <strong key={i} className="font-semibold text-fg">
              <Inline text={part.slice(2, -2)} />
            </strong>
          );
        }
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
        if (link) {
          const href = FILE_ROUTES[link[2]!] ?? link[2]!;
          const external = /^https?:/.test(href);
          return (
            <Link key={i} href={href} isExternal={external} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>
              <Inline text={link[1]!} />
            </Link>
          );
        }
        return <Fragment key={i}>{named(part)}</Fragment>;
      })}
    </>
  );
}

/* ── Blocks ──────────────────────────────────────────────────────────────── */

type ListItem = { text: string; children: string[] };

type Block =
  | { kind: "heading"; level: 2 | 3 | 4; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; ordered: boolean; items: ListItem[] }
  | { kind: "code"; language: string; code: string }
  | { kind: "table"; head: string[]; rows: string[][] };

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim());

const BULLET = /^(\s*)([-*]|\d+\.)\s+(.*)$/;

export function parseMarkdown(markdown: string): Block[] {
  const lines = markdown.replace(/\r/g, "").split("\n");
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (!line.trim()) {
      i++;
      continue;
    }
    const fence = /^```(\w*)/.exec(line);
    if (fence) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i]!.startsWith("```")) code.push(lines[i++]!);
      i++;
      blocks.push({ kind: "code", language: fence[1] === "sh" ? "bash" : fence[1] || "text", code: code.join("\n") });
      continue;
    }
    const heading = /^(#{2,4})\s+(.*)$/.exec(line);
    if (heading) {
      blocks.push({ kind: "heading", level: heading[1]!.length as 2 | 3 | 4, text: heading[2]! });
      i++;
      continue;
    }
    if (line.trim().startsWith("|") && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1] ?? "")) {
      const head = cells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i]!.trim().startsWith("|")) rows.push(cells(lines[i++]!));
      blocks.push({ kind: "table", head, rows });
      continue;
    }
    const bullet = BULLET.exec(line);
    if (bullet) {
      const ordered = /\d/.test(bullet[2]!);
      const items: ListItem[] = [];
      while (i < lines.length) {
        const next = lines[i]!;
        const match = BULLET.exec(next);
        if (match) {
          // Two or more spaces of indent: a child of the item above.
          if (match[1]!.length >= 2 && items.length) items[items.length - 1]!.children.push(match[3]!);
          else items.push({ text: match[3]!, children: [] });
          i++;
        } else if (next.trim() && /^\s+/.test(next) && items.length) {
          // A wrapped line continues the last item, or its last child.
          const last = items[items.length - 1]!;
          if (last.children.length) last.children[last.children.length - 1] += ` ${next.trim()}`;
          else last.text += ` ${next.trim()}`;
          i++;
        } else break;
      }
      blocks.push({ kind: "list", ordered, items });
      continue;
    }
    const text: string[] = [];
    while (i < lines.length && lines[i]!.trim() && !/^(#{2,4}\s|```|\s*\|)/.test(lines[i]!) && !BULLET.test(lines[i]!)) text.push(lines[i++]!.trim());
    blocks.push({ kind: "paragraph", text: text.join(" ") });
  }
  return blocks;
}

function MarkdownTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <Card variant="framed" className="my-2">
      <CardPanel className="overflow-x-auto">
        <Table aria-label={head.join(", ")} size="sm" wrap>
          <TableHeader>
            {head.map((cell, i) => (
              <TableColumn key={i} isRowHeader={i === 0}>
                {named(cell)}
              </TableColumn>
            ))}
          </TableHeader>
          <TableBody>
            {rows.map((row, r) => (
              <TableRow key={r}>
                {head.map((_, c) => (
                  <TableCell key={c} className={c === 0 ? "min-w-36" : "min-w-48"}>
                    <Inline text={row[c] ?? ""} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardPanel>
    </Card>
  );
}

export function Markdown({ source }: { source: string }) {
  const blocks = parseMarkdown(source);
  return (
    <div className="flex max-w-3xl min-w-0 flex-col gap-4 text-body-md text-fg">
      {blocks.map((block, i) => {
        if (block.kind === "heading") {
          const id = slugify(block.text);
          if (block.level === 2)
            return (
              <h2 key={i} id={id} className="mt-8 scroll-mt-24 text-title-lg-strong tracking-tight text-balance text-fg first:mt-0">
                <Inline text={block.text} />
              </h2>
            );
          if (block.level === 3)
            return (
              <h3 key={i} id={id} className="mt-4 scroll-mt-24 text-title-sm-strong text-fg">
                <Inline text={block.text} />
              </h3>
            );
          return (
            <h4 key={i} id={id} className="mt-2 scroll-mt-24 text-body-md-strong text-fg">
              <Inline text={block.text} />
            </h4>
          );
        }
        if (block.kind === "paragraph")
          return (
            <p key={i} className="text-pretty text-fg-secondary">
              <Inline text={block.text} />
            </p>
          );
        if (block.kind === "code") return <CodeBlock key={i} code={block.code} language={block.language} />;
        if (block.kind === "table") return <MarkdownTable key={i} head={block.head} rows={block.rows} />;
        const Tag = block.ordered ? "ol" : "ul";
        return (
          <Tag key={i} className={cx("flex flex-col gap-2 ps-5 text-fg-secondary marker:text-fg-tertiary", block.ordered ? "list-decimal" : "list-disc")}>
            {block.items.map((item, j) => (
              <li key={j} className="ps-1 text-pretty">
                <Inline text={item.text} />
                {item.children.length > 0 && (
                  <ul className="mt-2 flex list-disc flex-col gap-1.5 ps-5">
                    {item.children.map((child, k) => (
                      <li key={k} className="ps-1 text-pretty">
                        <Inline text={child} />
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </Tag>
        );
      })}
    </div>
  );
}

/* ── The page ────────────────────────────────────────────────────────────── */

function Pager({ page }: { page: DocPage }) {
  const index = DOC_PAGES.indexOf(page);
  const previous = DOC_PAGES[index - 1];
  const next = DOC_PAGES[index + 1];
  const link = (target: DocPage, label: string, icon: ReactNode, end = false) => (
    <a
      href={`#/docs/${target.slug}`}
      className={cx(
        "flex min-w-0 flex-1 flex-col gap-1 rounded-surface border border-line bg-surface px-5 py-4 transition-[background-color,border-color] duration-(--ds-motion-duration-base) ease-out hover:border-line-control hover:bg-surface-hover motion-reduce:transition-none",
        end && "items-end text-end",
        focusRingNative,
      )}
    >
      <span className="flex items-center gap-1.5 text-caption text-fg-tertiary">{icon}{label}</span>
      <span className="max-w-full truncate text-body-md-strong text-fg">{target.title}</span>
    </a>
  );
  return (
    <nav aria-label="More documentation" className="mt-6 flex max-w-3xl flex-col gap-3 sm:flex-row">
      {previous ? link(previous, "Previous", <RiArrowLeftLine aria-hidden className="size-3.5 rtl:-scale-x-100" />) : <span className="flex-1" />}
      {next ? link(next, "Next", <RiArrowRightLine aria-hidden className="order-2 size-3.5 rtl:-scale-x-100" />, true) : <span className="flex-1" />}
    </nav>
  );
}

function OnThisPage({ source }: { source: string }) {
  const headings = parseMarkdown(source).filter((b): b is Extract<Block, { kind: "heading" }> => b.kind === "heading" && b.level === 2);
  if (headings.length < 3) return null;
  return (
    <aside aria-label="On this page" className="sticky top-24 hidden w-52 shrink-0 self-start xl:block">
      <p className="mb-3 font-mono text-caption tracking-wide text-fg-secondary uppercase">On this page</p>
      <ul className="flex flex-col gap-2 border-s border-line">
        {headings.map((heading) => (
          <li key={heading.text}>
            <a
              href={`#/docs/${location.hash.split("/")[2] ?? ""}`}
              onClick={(event) => {
                event.preventDefault();
                document.getElementById(slugify(heading.text))?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className={cx(
                "-ms-px block border-s border-transparent ps-3 text-body-sm text-fg-secondary transition-colors duration-(--ds-motion-duration-base) ease-out hover:border-line-control hover:text-fg motion-reduce:transition-none",
                focusRingNative,
              )}
            >
              {named(heading.text.replace(/[`*]/g, ""))}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export function DocsPage({ page }: { page: DocPage }) {
  return (
    <Page className="gap-10 py-10 sm:py-14">
      <PageHeader crumbs={[{ label: "Docs", href: "#/docs" }, { label: page.group }, { label: page.title }]} title={page.title} lead={page.lead} />
      {page.demo === "team" && <AgentTeam />}
      <div className="flex items-start gap-12">
        <div className="flex min-w-0 flex-1 flex-col">
          <Markdown source={page.body} />
          <Pager page={page} />
        </div>
        <OnThisPage source={page.body} />
      </div>
    </Page>
  );
}
