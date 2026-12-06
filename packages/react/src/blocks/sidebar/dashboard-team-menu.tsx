"use client";
// The menu structure was first adapted from BoardUI (MIT); see THIRD_PARTY_NOTICES.md.
// The look is our own.

import { useTemplateCopy, useTemplateLanguageSelector } from "../../foundations/template-copy";

import { useDirection } from "../../foundations/direction";
import { useState, useSyncExternalStore, type ComponentType, type ReactNode } from "react";
import { BankIcon } from "../../icons/generated/bank";
import { BellIcon } from "../../icons/generated/bell";
import { BoxIcon } from "../../icons/generated/box";
import { CreditCardIcon } from "../../icons/generated/credit-card";
import { FolderIcon } from "../../icons/generated/folder";
import { GraduationHatIcon } from "../../icons/generated/graduation-hat";
import { LogOutIcon } from "../../icons/generated/log-out";
import { MessageIcon } from "../../icons/generated/message";
import { PaletteIcon } from "../../icons/generated/palette";
import { UserShieldIcon } from "../../icons/generated/user-shield";
import { UsersIcon } from "../../icons/generated/users";
import {
  Button as AriaButton,
  Dialog as AriaDialog,
  DialogTrigger as AriaDialogTrigger,
  Popover as AriaPopover,
} from "react-aria-components";
import { ThemeToggle } from "../theme-toggle/theme-toggle";
import { Avatar } from "../../components/avatar/avatar";
import { Badge } from "../../components/badges/badge";
import { ChevronDownSmall } from "../../icons/chevrons";
import { MENU_POPOVER_SURFACE } from "../../recipes/menu";
import { cx } from "../../utils/cx";

/**
 * Dropdown opened from the sidebar's "Acme team" card. Floats to the right of
 * the sidebar on the shared menu panel (recipes/menu.ts). Header (team avatar
 * + name/email), three grouped sections of sidebar-style rows separated by
 * full-bleed dividers, and a product + version footer. Rows mirror the
 * sidebar nav item pattern (icon + label + optional count in mono figures),
 * with the hover surface on hover and on the selected row.
 */

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

type MenuRow = {
  icon: IconComponent;
  label: string;
  badge?: string;
  isSelected?: boolean;
};

type MenuGroup = {
  id: string;
  label?: string;
  items: MenuRow[];
};

const GROUPS: MenuGroup[] = [
  {
    id: "workspace",
    items: [
      { icon: BankIcon, label: "View team profile" },
      { icon: FolderIcon, label: "Folders" },
      { icon: MessageIcon, label: "Messages", badge: "94" },
      { icon: UsersIcon, label: "People" },
    ],
  },
  {
    id: "company",
    label: "Company",
    items: [
      { icon: CreditCardIcon, label: "Billing" },
      { icon: GraduationHatIcon, label: "Company Details" },
      { icon: BoxIcon, label: "Integrations" },
    ],
  },
  {
    id: "personal",
    label: "Personal",
    items: [
      { icon: BellIcon, label: "Notifications" },
      { icon: UserShieldIcon, label: "Account Details" },
      { icon: LogOutIcon, label: "Sign out" },
    ],
  },
];

/** Label/chevron slot on the trigger: blurs + fades away as the rail collapses. */
function Collapsible({ collapsed, children }: { collapsed: boolean; children: ReactNode }) {
  const localize = useTemplateCopy();
  return localize((
    <span
      className={cx(
        "flex min-w-0 items-center overflow-hidden transition-[max-width,opacity,filter] duration-(--ds-motion-duration-slow) ease-standard",
        collapsed ? "max-w-0 opacity-0" : "max-w-40 opacity-100",
      )}
    >
      {children}
    </span>
  ));
}

function TeamMenuItem({ icon: Icon, label, badge, isSelected, onSelect }: MenuRow & { onSelect: () => void }) {
  const localize = useTemplateCopy();
  return localize((
    <AriaButton
      type="button"
      aria-current={isSelected ? "page" : undefined}
      onPress={onSelect}
      className={cx(
        "flex w-full cursor-pointer items-center gap-2.5 rounded-control-sm p-2 text-start outline-none transition-colors",
        isSelected
          ? "bg-surface-hover"
          : "hover:bg-surface-hover focus-visible:bg-surface-hover",
      )}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <Icon className="size-5 shrink-0 text-icon-secondary" aria-hidden />
        <span className="truncate text-body-md-strong text-fg">{label}</span>
      </span>
      {badge && (
        <Badge
          color="neutral"
          className="bg-muted text-fg-secondary"
        >
          {badge}
        </Badge>
      )}
    </AriaButton>
  ));
}

const mobileSnapshot = () => window.matchMedia("(max-width: 639px)").matches;
const subscribeMobile = (listener: () => void) => {
  const query = window.matchMedia("(max-width: 639px)");
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
};

export function DashboardTeamMenu({
  collapsed = false,
  className,
  showThemeToggle = false,
}: {
  collapsed?: boolean;
  className?: string;
  /** Show appearance controls inside the menu instead of the sidebar. */
  showThemeToggle?: boolean;
}) {
  const localize = useTemplateCopy();
  const languageSelector = useTemplateLanguageSelector();
  const direction = useDirection();
  const [isOpen, setIsOpen] = useState(false);
  // "right" placement assumes room to the sidebar's right (true in-flow on
  // desktop) — on mobile the sidebar can span the full viewport, so the
  // 265px panel would render off-screen. Below sm, drop into a plain
  // dropdown under the trigger instead.
  const isMobile = useSyncExternalStore(subscribeMobile, mobileSnapshot, () => false);

  return localize((
    <AriaDialogTrigger isOpen={isOpen} onOpenChange={setIsOpen}>
      <AriaButton
        aria-label="Acme team"
        className={cx(
          "flex cursor-pointer items-center overflow-hidden outline-none",
          "border border-transparent hover:border-line-control-hover",
          "transition-[width,background-color,border-color,padding] duration-(--ds-motion-duration-slow) ease-standard",
          "focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2",
          collapsed
            ? "size-9 justify-start rounded-full bg-transparent p-0"
            : "w-full justify-between rounded-control-md bg-muted py-2 pe-4 ps-2.5",
          className,
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Avatar size="md" color="blue" initials="A" alt="Acme team" />
          <Collapsible collapsed={collapsed}>
            <span className="flex min-w-0 flex-col items-start justify-center">
              <span className="text-body-md-strong whitespace-nowrap text-fg">Acme team</span>
              <span className="text-body-md whitespace-nowrap text-fg-secondary">hi@acme.com</span>
            </span>
          </Collapsible>
        </span>
        <Collapsible collapsed={collapsed}>
          <span className="flex size-4 shrink-0 items-center justify-center rounded-hairline bg-muted-hover">
            <ChevronDownSmall
              className={cx("size-4 text-fg-secondary transition-transform duration-(--ds-motion-duration-moderate) ease-out", isOpen && "rotate-180")}
            />
          </span>
        </Collapsible>
      </AriaButton>

      <AriaPopover
        placement={isMobile ? "bottom start" : direction === "rtl" ? "left bottom" : "right bottom"}
        offset={8}
        className={cx(
          // The shared menu panel: lifted, 8px corners, slides out from the trigger.
          "w-66.25",
          MENU_POPOVER_SURFACE,
        )}
      >
        <AriaDialog aria-label="Acme team menu" className="flex flex-col gap-1.75 outline-none">
          {/* Header */}
          <div className="flex w-full items-center gap-2 px-2 pt-1">
            <Avatar size="md" color="blue" initials="A" alt="Acme team" />
            <div className="flex min-w-0 flex-col items-start justify-center">
              <span className="text-body-md-strong whitespace-nowrap text-fg">Acme team</span>
              <span className="text-body-md whitespace-nowrap text-fg-secondary">hi@acme.com</span>
            </div>
          </div>

          {/* Grouped sidebar-style rows */}
          <div className="flex w-full flex-col">
            {GROUPS.map((group, index) => (
              <Group key={group.id} group={group} showDivider={index > 0} onSelect={() => setIsOpen(false)}>
                {showThemeToggle && group.id === "personal" && (
                  <div className="flex w-full items-center justify-between gap-2.5 rounded-control-sm px-2 py-1">
                    <span className="flex min-w-0 flex-1 items-center gap-2">
                      <PaletteIcon className="size-5 shrink-0 text-icon-secondary" aria-hidden />
                      <span className="truncate text-body-md-strong text-fg">Appearance</span>
                    </span>
                    <ThemeToggle appearance="segmented" size="small" className="shrink-0" />
                  </div>
                )}
                {group.id === "personal" && languageSelector}
              </Group>
            ))}
          </div>

          {/* Footer */}
          <div className="flex w-full items-center justify-between px-2 pt-1 pb-2">
            <span className="text-body-sm-strong whitespace-nowrap text-fg-tertiary">Acme</span>
            <span className="inline-flex items-center justify-center font-mono text-caption tabular-nums whitespace-nowrap text-fg-secondary">
              v1.0.1
            </span>
          </div>
        </AriaDialog>
      </AriaPopover>
    </AriaDialogTrigger>
  ));
}

function Group({ group, showDivider, onSelect, children }: { group: MenuGroup; showDivider: boolean; onSelect: () => void; children?: ReactNode }) {
  const localize = useTemplateCopy();
  return localize((
    <>
      {showDivider && <div className="-mx-2.5 my-2.5 h-px bg-line" />}
      <div className={cx("flex w-full flex-col gap-1", group.label && "gap-1.5 pt-1")}>
        {group.label && (
          <span className="px-2 text-body-md-strong text-fg-secondary">{group.label}</span>
        )}
        <div className="flex w-full flex-col gap-1">
          {group.items.map((item) => (
            <TeamMenuItem key={item.label} {...item} onSelect={onSelect} />
          ))}
          {children}
        </div>
      </div>
    </>
  ));
}
