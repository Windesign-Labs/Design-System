"use client";

import { useId, useState } from "react";
import { Button as AriaButton } from "react-aria-components";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronRightIcon } from "../../icons/generated/chevron-right";
import { GlobeIcon } from "../../icons/generated/globe";
import { RefreshIcon } from "../../icons/generated/refresh";
import { SearchIcon } from "../../icons/generated/search";
import { Chip } from "../../components/badges/chip";
import { AutoSize } from "../../motion/auto-size";
import { easing } from "../../motion/tokens";
import { focusRing, focusRingNative } from "../../recipes/focus-ring";
import { cx } from "../../utils/cx";

/**
 * Web Search: the research trail behind an agent's answer. A collapsible
 * header says what it did ("Searched the web · 3 searches · 9 sources");
 * inside, each search is listed with the pages it opened, which arrive one
 * after another. While searching, the header shimmers.
 *
 * Sources show a letter mark rather than a fetched favicon, so rendering the
 * trail never calls out to the sites themselves.
 */

export interface ResearchSource {
  title: string;
  url: string;
  /** What the agent did with the page. Set it to list pages as rows with their verdict. */
  read?: "read" | "skimmed" | "skipped";
  /** Why, e.g. "Paywalled" or "Older than a year". */
  reason?: string;
  /** Cited in the answer right now: the row lights up. */
  lit?: boolean;
}

export interface ResearchStep {
  query: string;
  sources: ResearchSource[];
  /** How many results the search found, and how long it took (ms). */
  results?: number;
  ms?: number;
  /** A search that came back empty and was asked again in other words. */
  reasked?: string;
}

export interface WebSearchProps {
  steps: ResearchStep[];
  /** `searching` shimmers the header and shows a reading row under the last search. */
  status?: "searching" | "done";
  defaultExpanded?: boolean;
  className?: string;
}

const MARKS = ["bg-tag-blue text-tag-blue-fg", "bg-tag-lime text-tag-lime-fg", "bg-tag-purple text-tag-purple-fg", "bg-tag-orange text-tag-orange-fg", "bg-tag-cyan text-tag-cyan-fg", "bg-tag-rose text-tag-rose-fg"];

const domainOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

const markClass = (domain: string) => MARKS[[...domain].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % MARKS.length];

export function WebSearch({ steps, status = "done", defaultExpanded = true, className }: WebSearchProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const panelId = useId();
  const reduceMotion = useReducedMotion() ?? false;
  const searching = status === "searching";
  const sourceCount = steps.reduce((s, step) => s + step.sources.length, 0);
  const all = steps.flatMap((st) => st.sources);
  const detailed = all.some((src) => src.read);
  const readCount = all.filter((src) => src.read === "read").length;
  const stack = [...new Set(all.map((src) => domainOf(src.url)))].slice(0, 4);

  return (
    <section className={cx("flex w-full flex-col rounded-2xl border border-line bg-surface", className)}>
      <AriaButton
        aria-expanded={expanded}
        aria-controls={panelId}
        onPress={() => setExpanded((e) => !e)}
        className={cx("flex w-full cursor-pointer items-center gap-2.5 rounded-2xl px-3.5 py-3 text-start", focusRing)}
      >
        {detailed && stack.length > 0 ? (
          <span aria-hidden className="flex shrink-0 -space-x-1.5 rtl:space-x-reverse">
            {stack.map((d) => (
              <span key={d} className={cx("flex size-6 animate-reveal items-center justify-center rounded-full text-micro-emphasis uppercase ring-2 ring-surface", markClass(d))}>{d[0]}</span>
            ))}
          </span>
        ) : (
          <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted text-icon-secondary">
            <GlobeIcon className="size-4" />
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className={cx("text-body-md-strong", searching ? "text-shimmer" : "text-fg")}>{searching ? "Searching the web…" : "Searched the web"}</span>
          <span className="text-body-sm text-fg-secondary tabular-nums">
            {steps.length} {steps.length === 1 ? "search" : "searches"} · {detailed ? `${readCount} ${readCount === 1 ? "page" : "pages"} read` : `${sourceCount} ${sourceCount === 1 ? "source" : "sources"}`}
          </span>
        </span>
        <ChevronRightIcon aria-hidden className={cx("size-5 shrink-0 text-icon-secondary transition-transform duration-(--ds-motion-duration-moderate) rtl:-scale-x-100", expanded && "rotate-90 rtl:-rotate-90")} />
      </AriaButton>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            id={panelId}
            initial={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: easing.standard }}
            className="overflow-hidden"
          >
            {/* New searches and sources grow the panel with its height easing, never in a jump. */}
            <AutoSize axis="height">
            <ol className="flex flex-col gap-4 border-t border-line px-3.5 pt-3 pb-3.5">
              {steps.map((step, s) => (
                <li key={`${s}-${step.query}`} className="flex flex-col gap-2">
                  <p className="flex min-w-0 items-center gap-2 text-body-sm-strong text-fg">
                    <SearchIcon aria-hidden className="size-4 shrink-0 text-icon-secondary" />
                    <span className={cx("min-w-0 truncate", step.results === 0 && "text-fg-tertiary line-through decoration-fg-tertiary/50")}>“{step.query}”</span>
                    {(step.results != null || step.ms != null) && (
                      <span className="ms-auto shrink-0 text-caption font-normal tabular-nums text-fg-tertiary">
                        {step.results != null ? (step.results === 0 ? "No results" : `${step.results} results`) : ""}{step.results != null && step.ms != null ? ", " : ""}{step.ms != null ? `${(step.ms / 1000).toFixed(1)}s` : ""}
                      </span>
                    )}
                  </p>
                  {step.reasked && (
                    <p className="flex animate-reveal items-center gap-1.5 ps-6 text-caption text-fg-secondary">
                      <RefreshIcon aria-hidden className="size-3.5 shrink-0 text-icon-tertiary" />
                      <span className="min-w-0 truncate">Nothing useful, asked again as “{step.reasked}”</span>
                    </p>
                  )}
                  {detailed ? (
                    <ul className="flex flex-col gap-0.5 ps-6">
                      {step.sources.map((source) => {
                        const domain = domainOf(source.url);
                        return (
                          <li
                            key={source.url}
                            className={cx(
                              "flex min-w-0 animate-reveal items-center gap-2 rounded-lg px-2 py-1.5 transition-[background-color,box-shadow,opacity] duration-(--ds-motion-duration-move) ease-in-out motion-reduce:transition-none",
                              source.lit ? "bg-accent-600/10 ring-1 ring-accent-600/40 ring-inset" : "",
                              source.read === "skipped" && "opacity-60",
                            )}
                          >
                            <span aria-hidden className={cx("flex size-5 shrink-0 items-center justify-center rounded-full text-micro-emphasis uppercase", markClass(domain))}>{domain[0]}</span>
                            <a href={source.url} target="_blank" rel="noopener noreferrer" title={source.title} className={cx("min-w-0 flex-1 truncate rounded-xs text-body-sm text-fg hover:underline", focusRingNative)}>{source.title}</a>
                            <span className="hidden shrink-0 text-caption text-fg-tertiary sm:inline">{domain}</span>
                            {source.read && (
                              <Chip variant="compact" title={source.reason} color={source.read === "read" ? "lime" : source.read === "skimmed" ? "blue" : "neutral"} className="shrink-0">
                                {source.read === "read" ? "Read" : source.read === "skimmed" ? "Skimmed" : "Skipped"}
                              </Chip>
                            )}
                          </li>
                        );
                      })}
                      {step.sources.some((x) => x.reason) && (
                        <li className="px-2 text-caption text-fg-tertiary">
                          {step.sources.filter((x) => x.reason).map((x) => `${domainOf(x.url)}: ${x.reason}`).join(". ")}
                        </li>
                      )}
                    </ul>
                  ) : (
                  <ul className="flex flex-wrap gap-1.5 ps-6">
                    <AnimatePresence initial={false}>
                      {step.sources.map((source, i) => {
                        const domain = domainOf(source.url);
                        return (
                          <motion.li
                            key={source.url}
                            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, filter: "blur(2px)" }}
                            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                            transition={{ duration: 0.3, delay: reduceMotion ? 0 : i * 0.06, ease: easing.enter }}
                          >
                            <a
                              href={source.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={source.title}
                              aria-label={`${source.title} (${domain})`}
                              className={cx(
                                "flex max-w-64 items-center gap-1.5 rounded-full border border-line bg-sunken py-1 ps-1 pe-2.5 transition-colors hover:bg-sunken-hover",
                                focusRingNative,
                              )}
                            >
                              <span aria-hidden className={cx("flex size-4.5 shrink-0 items-center justify-center rounded-full text-micro-emphasis uppercase", markClass(domain))}>
                                {domain[0]}
                              </span>
                              <span className="truncate text-caption-strong text-fg">{domain}</span>
                            </a>
                          </motion.li>
                        );
                      })}
                    </AnimatePresence>
                    {searching && s === steps.length - 1 && (
                      <li className="flex items-center gap-1.5 rounded-full border border-dashed border-line px-2.5 py-1 text-caption text-fg-secondary">
                        <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-accent-500 motion-reduce:animate-none" />
                        Reading…
                      </li>
                    )}
                  </ul>
                  )}
                </li>
              ))}
            </ol>
            </AutoSize>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
