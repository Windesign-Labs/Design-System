// Adapted from BoardUI (MIT) — utils/directional-icon.ts. See THIRD_PARTY_NOTICES.md.
import { ArrowLeftIcon } from "../icons/generated/arrow-left";
import { ArrowRightIcon } from "../icons/generated/arrow-right";
import { ChevronLeftIcon } from "../icons/generated/chevron-left";
import { ChevronRightIcon } from "../icons/generated/chevron-right";
import { SidebarLeftCloseIcon } from "../icons/generated/sidebar-left-close";
import { SidebarLeftOpenIcon } from "../icons/generated/sidebar-left-open";

/** Navigation glyphs mirror; logos, media controls and trend arrows do not. */
const directionalIcons: ReadonlySet<unknown> = new Set([
  ArrowLeftIcon, ChevronLeftIcon, ArrowRightIcon, ChevronRightIcon,
  SidebarLeftCloseIcon, SidebarLeftOpenIcon,
]);

export function directionalIconClass(icon: unknown): string | undefined {
  return directionalIcons.has(icon) ? "rtl:rotate-180" : undefined;
}
