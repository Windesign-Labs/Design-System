"use client";

import { useContext, useEffect, useRef, useState, type ContextType, type ReactNode, type RefObject } from "react";
import {
  Button as AriaButton,
  Collection,
  ComboBox,
  ComboBoxStateContext,
  Group,
  Header,
  Input,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Popover as AriaPopover,
} from "react-aria-components";
import type { Key } from "react-aria-components";
import { CloseIcon } from "../../icons/generated/close";
import { HistoryIcon } from "../../icons/generated/history";
import { SearchIcon } from "../../icons/generated/search";
import type { IconComponent } from "../../components/button/button";
import { Spinner } from "../../components/spinner/spinner";
import { FIELD_BUTTON, FIELD_INPUT } from "../../recipes/field";
import { focusRingInset } from "../../recipes/focus-ring";
import { MENU_ITEM, MENU_ITEM_ACTIVE } from "../../recipes/menu";
import { cx } from "../../utils/cx";

/**
 * Search box, after Moon's focused search: one card that opens from the field.
 * Empty, it suggests topics as chips and lists recent searches, each with its
 * own Remove. With text, it calls `onSearch` (debounced, and ignoring answers
 * that arrive out of order) and shows the results in groups, with the matched
 * text picked out in each one.
 *
 * It's a React Aria ComboBox, so ↑ ↓ move through everything in the card,
 * Enter opens the highlighted entry, Delete removes a highlighted recent
 * search, Escape closes the card, and screen readers announce the options.
 * Enter with nothing highlighted searches for the text as typed.
 */

export interface SearchResult {
  id: string;
  title: string;
  description?: string;
  icon?: IconComponent;
}

export interface SearchResultGroup {
  id: string;
  label: string;
  results: SearchResult[];
}

export interface SearchSuggestion {
  id: string;
  label: string;
  icon?: IconComponent;
}

export interface SearchBoxProps {
  /** Finds results for the text. May be async. */
  onSearch: (query: string) => SearchResultGroup[] | Promise<SearchResultGroup[]>;
  /** A result was opened. */
  onSelect?: (result: SearchResult) => void;
  /** A search was asked for: free text, a suggestion or a recent search. */
  onSubmit?: (query: string) => void;
  /** Topics offered as chips while the field is empty. */
  suggestions?: SearchSuggestion[];
  suggestionsLabel?: string;
  /** Shown while the field is empty, newest first. */
  recent?: string[];
  recentLabel?: string;
  /** Adds a Remove to each recent search. */
  onRemoveRecent?: (entry: string) => void;
  placeholder?: string;
  "aria-label"?: string;
  /** Milliseconds to wait after typing before searching. Default 200. */
  debounce?: number;
  /** Fewest characters to search on. Default 1. */
  minLength?: number;
  emptyMessage?: ReactNode;
  className?: string;
}

/** Splits text around the first match of the query, ignoring case. */
export function highlightParts(text: string, query: string): { before: string; match: string; after: string } | null {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return null;
  const start = text.toLocaleLowerCase().indexOf(needle);
  if (start < 0) return null;
  return { before: text.slice(0, start), match: text.slice(start, start + needle.length), after: text.slice(start + needle.length) };
}

function Highlight({ text, query }: { text: string; query: string }) {
  const parts = highlightParts(text, query);
  if (!parts) return <>{text}</>;
  return (
    <>
      {parts.before}
      <mark className="rounded-control-xs bg-action-tertiary px-px text-action-tertiary-fg">{parts.match}</mark>
      {parts.after}
    </>
  );
}

const RECENT_PREFIX = "recent:";
const SUGGESTION_PREFIX = "suggestion:";

const SECTION_LABEL = "w-full pb-1 text-body-sm-strong text-fg";

type ComboBoxState = NonNullable<ContextType<typeof ComboBoxStateContext>>;

/** ComboBox has no `isOpen` prop, so this reaches its state from the inside. */
function CaptureState({ into }: { into: RefObject<ComboBoxState | null> }) {
  into.current = useContext(ComboBoxStateContext);
  return null;
}

export function SearchBox({
  onSearch,
  onSelect,
  onSubmit,
  suggestions = [],
  suggestionsLabel = "I'm looking for",
  recent = [],
  recentLabel = "Recent searches",
  onRemoveRecent,
  placeholder = "Search",
  "aria-label": ariaLabel = "Search",
  debounce = 200,
  minLength = 1,
  emptyMessage = "No results",
  className,
}: SearchBoxProps) {
  const [query, setQuery] = useState("");
  const [groups, setGroups] = useState<SearchResultGroup[]>([]);
  const [loading, setLoading] = useState(false);
  const shell = useRef<HTMLDivElement>(null);
  const combo = useRef<ComboBoxState | null>(null);
  const search = useRef(onSearch);
  search.current = onSearch;

  const text = query.trim();
  const searching = text.length >= minLength;

  useEffect(() => {
    if (!searching) {
      setGroups([]);
      setLoading(false);
      return;
    }
    let stale = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const found = await search.current(text);
        if (!stale) setGroups(found);
      } catch {
        if (!stale) setGroups([]);
      } finally {
        if (!stale) setLoading(false);
      }
    }, debounce);
    // A newer query supersedes this one, however late its answer arrives.
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [text, searching, debounce]);

  const results = groups.flatMap((group) => group.results);
  const hasResults = results.length > 0;
  const showSuggestions = !searching && suggestions.length > 0;
  const showRecent = !searching && recent.length > 0;

  const submit = (entry: string) => {
    setQuery(entry);
    onSubmit?.(entry);
  };

  const choose = (key: Key | null) => {
    if (key === null) return;
    // With nothing ever "selected" for it to commit, the list wouldn't close itself.
    combo.current?.close();
    const id = String(key);
    if (id.startsWith(RECENT_PREFIX)) {
      submit(id.slice(RECENT_PREFIX.length));
      return;
    }
    if (id.startsWith(SUGGESTION_PREFIX)) {
      const suggestion = suggestions.find((entry) => entry.id === id.slice(SUGGESTION_PREFIX.length));
      if (suggestion) submit(suggestion.label);
      return;
    }
    const result = results.find((entry) => entry.id === id);
    if (result) onSelect?.(result);
  };

  return (
    <ComboBox
      aria-label={ariaLabel}
      allowsCustomValue
      allowsEmptyCollection
      menuTrigger="focus"
      // Finding is onSearch's job: results may match on things the title doesn't show.
      defaultFilter={() => true}
      inputValue={query}
      onInputChange={setQuery}
      selectedKey={null}
      onSelectionChange={choose}
      className={cx("group/search w-full max-w-lg", className)}
    >
      <CaptureState into={combo} />
      <Group
        ref={shell}
        className={({ isFocusVisible }) =>
          cx(
            "relative flex h-12 w-full items-center gap-2 rounded-surface bg-surface px-3 text-icon-secondary",
            "group-data-[open]/search:rounded-b-none",
            isFocusVisible && cx(focusRingInset, "group-data-[open]/search:outline-0"),
          )
        }
      >
        <SearchIcon aria-hidden className="size-5 shrink-0" />
        <Input
          placeholder={placeholder}
          onKeyDown={(event) => {
            // The list handles Enter on a highlighted option; this is the free-text case.
            if (event.key === "Enter" && text && !event.currentTarget.getAttribute("aria-activedescendant")) onSubmit?.(text);
            if (event.key === "Delete" && !text && onRemoveRecent) {
              const focused = String(combo.current?.selectionManager.focusedKey ?? "");
              if (focused.startsWith(RECENT_PREFIX)) onRemoveRecent(focused.slice(RECENT_PREFIX.length));
            }
          }}
          className={FIELD_INPUT}
        />
        {loading && <Spinner size="sm" aria-label="Searching" />}
        {query && (
          <AriaButton slot={null} aria-label="Clear search" onPress={() => setQuery("")} className={FIELD_BUTTON}>
            <CloseIcon aria-hidden className="size-4" />
          </AriaButton>
        )}
      </Group>

      <AriaPopover
        triggerRef={shell}
        offset={0}
        shouldFlip={false}
        // The card's lower half: joined to the field, with the hairline between them.
        className="flex w-(--trigger-width) flex-col overflow-hidden rounded-b-surface border-t border-line bg-surface shadow-overlay outline-none"
      >
        <ListBox
          renderEmptyState={() => <p className="px-1 py-3 text-center text-body-sm text-fg-secondary">{loading ? "Searching…" : searching ? emptyMessage : "Type to search"}</p>}
          className="flex max-h-96 flex-col gap-3 overflow-auto p-3 outline-none"
        >
          {showSuggestions && (
            <ListBoxSection id="suggestions" className="flex flex-wrap gap-2">
              <Header className={SECTION_LABEL}>{suggestionsLabel}</Header>
              {suggestions.map((suggestion) => {
                const Icon = suggestion.icon;
                return (
                  <ListBoxItem
                    key={suggestion.id}
                    id={`${SUGGESTION_PREFIX}${suggestion.id}`}
                    textValue={suggestion.label}
                    className={({ isFocused, isHovered }) =>
                      cx(
                        "flex h-8 cursor-pointer items-center gap-1.5 rounded-chip border border-line px-2 text-body-sm text-fg outline-none transition-colors",
                        (isFocused || isHovered) && "bg-muted",
                      )
                    }
                  >
                    {Icon && <Icon aria-hidden className="size-4 shrink-0 text-icon-secondary" />}
                    {suggestion.label}
                  </ListBoxItem>
                );
              })}
            </ListBoxSection>
          )}

          {showRecent && (
            <ListBoxSection id="recent" className="flex flex-col">
              <Header className={SECTION_LABEL}>{recentLabel}</Header>
              {recent.map((entry) => (
                <ListBoxItem
                  key={entry}
                  id={`${RECENT_PREFIX}${entry}`}
                  textValue={entry}
                  aria-label={entry}
                  className={({ isFocused, isHovered }) =>
                    cx("flex h-9 cursor-pointer items-center gap-2 rounded-item px-1 text-body-sm text-fg outline-none transition-colors", (isFocused || isHovered) && "bg-muted")
                  }
                >
                  <HistoryIcon aria-hidden className="size-4 shrink-0 text-icon-secondary" />
                  <span className="min-w-0 flex-1 truncate">{entry}</span>
                  {onRemoveRecent && (
                    // A plain button on purpose: an option selects on pointer-up even when the
                    // press began on something inside it, so these events have to stop here.
                    // It's mouse-only and hidden from assistive tech, which can't reach inside
                    // an option; Delete does the same job from the keyboard.
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-hidden
                      onPointerDown={(event) => {
                        event.stopPropagation();
                        event.preventDefault();
                      }}
                      onPointerUp={(event) => event.stopPropagation()}
                      onClick={(event) => {
                        event.stopPropagation();
                        onRemoveRecent(entry);
                      }}
                      className="shrink-0 cursor-pointer rounded-control-xs px-1 text-caption text-action-tertiary-fg hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </ListBoxItem>
              ))}
            </ListBoxSection>
          )}

          {hasResults && (
            // `dependencies`: Collection caches rows by item, and the highlight changes with the text.
            <Collection items={groups.filter((group) => group.results.length > 0)} dependencies={[text]}>
              {(group) => (
                <ListBoxSection id={group.id} className="flex flex-col gap-0.5">
                  <Header className={SECTION_LABEL}>{group.label}</Header>
                  <Collection items={group.results} dependencies={[text]}>
                    {(result) => {
                      const Icon = result.icon;
                      return (
                        <ListBoxItem
                          id={result.id}
                          textValue={result.title}
                          // The <mark> splits the words up; give assistive tech the whole text.
                          aria-label={result.description ? `${result.title}, ${result.description}` : result.title}
                          className={({ isFocused }) => cx(MENU_ITEM, "px-2 py-1.5", isFocused && MENU_ITEM_ACTIVE)}
                        >
                          {Icon && <Icon aria-hidden className="size-5 shrink-0 text-icon-secondary" />}
                          <span className="flex min-w-0 flex-col">
                            <span className="truncate text-body-md text-fg">
                              <Highlight text={result.title} query={text} />
                            </span>
                            {result.description && (
                              <span className="truncate text-body-sm text-fg-secondary">
                                <Highlight text={result.description} query={text} />
                              </span>
                            )}
                          </span>
                        </ListBoxItem>
                      );
                    }}
                  </Collection>
                </ListBoxSection>
              )}
            </Collection>
          )}
        </ListBox>
      </AriaPopover>
    </ComboBox>
  );
}
