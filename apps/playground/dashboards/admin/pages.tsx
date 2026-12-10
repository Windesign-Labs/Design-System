import type { ComponentType } from "react";
import { PAGES } from "./data";
import type { PageId } from "./data";
import { AccountPage } from "./account";
import { CardsPage } from "./cards";
import { BasicInputsPage, HorizontalFormPage, InputGroupsPage, VerticalFormPage } from "./forms";
import { BlankPage, LayoutPage } from "./layouts";
import { TablesPage } from "./tables";
import { AccordionPage, AlertsPage, BadgesPage, ButtonsPage, CarouselPage, CollapsePage, DropdownsPage, FooterPage, ListGroupsPage, ModalsPage } from "./ui-a";
import { DrawersPage, NavbarPage, PaginationPage, ProgressPage, SpinnersPage, TabsPage, ToastsPage, TooltipsPage, TypographyPage } from "./ui-b";
import { ForgotPage, LoginPage, RegisterPage } from "./auth";
import { DashboardPage } from "./dashboard";
import { IconsPage, ScrollAreaPage, TextDividerPage } from "./extended";
import { ErrorPage, MaintenancePage } from "./misc";

/** `page` is the page on screen; `target` is where the reader is heading, a moment before it is shown. */
export type ScreenProps = { page: PageId; target: PageId };

const BUILT: Record<PageId, ComponentType<ScreenProps>> = {
  dashboard: DashboardPage,
  account: AccountPage,
  "account-notifications": AccountPage,
  "account-connections": AccountPage,
  "auth-login": LoginPage,
  "auth-register": RegisterPage,
  "auth-forgot": ForgotPage,
  error: ErrorPage,
  maintenance: MaintenancePage,
  "layout-no-menu": LayoutPage,
  "layout-no-navbar": LayoutPage,
  "layout-container": LayoutPage,
  "layout-fluid": LayoutPage,
  "layout-blank": BlankPage,
  cards: CardsPage,
  tables: TablesPage,
  "forms-inputs": BasicInputsPage,
  "forms-groups": InputGroupsPage,
  "form-vertical": VerticalFormPage,
  "form-horizontal": HorizontalFormPage,
  "ui-accordion": AccordionPage,
  "ui-alerts": AlertsPage,
  "ui-badges": BadgesPage,
  "ui-buttons": ButtonsPage,
  "ui-carousel": CarouselPage,
  "ui-collapse": CollapsePage,
  "ui-dropdowns": DropdownsPage,
  "ui-footer": FooterPage,
  "ui-list-groups": ListGroupsPage,
  "ui-modals": ModalsPage,
  "ui-navbar": NavbarPage,
  "ui-offcanvas": DrawersPage,
  "ui-pagination": PaginationPage,
  "ui-progress": ProgressPage,
  "ui-spinners": SpinnersPage,
  "ui-tabs": TabsPage,
  "ui-toasts": ToastsPage,
  "ui-tooltips": TooltipsPage,
  "ui-typography": TypographyPage,
  "ext-scroll": ScrollAreaPage,
  "ext-divider": TextDividerPage,
  icons: IconsPage,
};

export const SCREENS = Object.fromEntries((Object.keys(PAGES) as PageId[]).map((id) => [id, { title: PAGES[id].title, screen: BUILT[id] }])) as Record<PageId, { title: string; screen: ComponentType<ScreenProps> }>;

/** Pages that are tabs of one screen stay mounted together, so the tab mark slides and only the panel changes. */
export const familyOf = (id: PageId) => (id.startsWith("account") ? "account" : id.startsWith("layout-") && id !== "layout-blank" ? "layouts" : id);
