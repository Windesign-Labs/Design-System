import { Link as AriaLink } from "react-aria-components";
import { buttonStyles, cx } from "@agenticuix/react";
import { REPO_URL } from "./meta";

/**
 * "Get on GitHub": a secondary button with the real GitHub mark. The mark
 * gives a small wave every few seconds, and a bigger one when the button is
 * hovered or focused, so it catches the eye without moving all the time.
 * Still under reduced motion.
 */

/** The GitHub mark, as GitHub publishes it. A brand logo, so it keeps its own shape. */
const GITHUB_MARK =
  "M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17 4.7 18 5 18 5c.6 1.6.2 2.8.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3";

const CSS = `
.gh-mark{transform-origin:50% 60%;animation:gh-idle 6s var(--ds-motion-easing-standard) infinite}
.gh-btn[data-hovered] .gh-mark,.gh-btn[data-focus-visible] .gh-mark{animation:gh-wave .7s var(--ds-motion-easing-overshoot) both}
@keyframes gh-idle{0%,88%,100%{transform:rotate(0) scale(1)}91%{transform:rotate(-14deg) scale(1.08)}94%{transform:rotate(10deg) scale(1.08)}97%{transform:rotate(-4deg) scale(1.02)}}
@keyframes gh-wave{0%{transform:rotate(0) scale(1)}30%{transform:rotate(-16deg) scale(1.15)}60%{transform:rotate(12deg) scale(1.15)}100%{transform:rotate(0) scale(1.1)}}
@media (prefers-reduced-motion:reduce){.gh-mark{animation:none!important}}
`;

export function GitHubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cx("gh-mark shrink-0", className)}>
      <path d={GITHUB_MARK} fill="currentColor" />
    </svg>
  );
}

export function GitHubButton({ size = "md", className, label = "Get on GitHub" }: { size?: "md" | "sm"; className?: string; label?: string }) {
  return (
    <>
      <style>{CSS}</style>
      <AriaLink
        href={REPO_URL}
        target="_blank"
        rel="noreferrer"
        aria-label={`${label} (opens in a new tab)`}
        className={cx(buttonStyles.base, buttonStyles.size[size], buttonStyles.variant.secondary, "gh-btn gap-2", className)}
      >
        <GitHubMark className={size === "md" ? "size-5.5" : "size-5"} />
        <span className={size === "sm" ? "max-md:sr-only" : undefined}>{label}</span>
      </AriaLink>
    </>
  );
}
