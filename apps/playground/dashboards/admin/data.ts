import {
  BoxIcon, CardsIcon, CopyIcon, FileTextIcon, GridIcon, HomeSmileIcon, LayoutIcon, LockIcon, TableIcon, TextCursorIcon, ToolsIcon, UserSettingsIcon,
} from "@agenticuix/react";
import type { SideNavSection } from "@agenticuix/react";

/*
 * Fennel: a made-up admin template, built only from system components.
 * The company, the people and every number are sample data.
 */
export const APP = "Fennel";
export const USER = { name: "Mira Solanki", first: "Mira", initials: "MS", role: "Admin", email: "mira@fennel.example" };

/** How much of the frame a page keeps: the side menu, the top bar, and how wide its content runs. */
export type Frame = { menu: boolean; bar: boolean; width: "container" | "fluid"; bare?: boolean };
const FULL: Frame = { menu: true, bar: true, width: "container" };

export type Page = { title: string; trail: string[]; frame?: Frame };

const ui = (title: string): Page => ({ title, trail: ["Components", "User interface"] });

export const PAGES = {
  dashboard: { title: "Dashboard", trail: [] },
  "layout-no-menu": { title: "Without menu", trail: ["Layouts"], frame: { ...FULL, menu: false } },
  "layout-no-navbar": { title: "Without top bar", trail: ["Layouts"], frame: { ...FULL, bar: false } },
  "layout-container": { title: "Container", trail: ["Layouts"], frame: FULL },
  "layout-fluid": { title: "Fluid", trail: ["Layouts"], frame: { ...FULL, width: "fluid" } },
  "layout-blank": { title: "Blank", trail: ["Layouts"], frame: { menu: false, bar: false, width: "container", bare: true } },
  account: { title: "Account", trail: ["Account settings"] },
  "account-notifications": { title: "Notifications", trail: ["Account settings"] },
  "account-connections": { title: "Connections", trail: ["Account settings"] },
  "auth-login": { title: "Sign in", trail: ["Authentication"], frame: { menu: false, bar: false, width: "container", bare: true } },
  "auth-register": { title: "Create account", trail: ["Authentication"], frame: { menu: false, bar: false, width: "container", bare: true } },
  "auth-forgot": { title: "Forgot password", trail: ["Authentication"], frame: { menu: false, bar: false, width: "container", bare: true } },
  error: { title: "Page not found", trail: ["Misc"], frame: { menu: false, bar: false, width: "container", bare: true } },
  maintenance: { title: "Under maintenance", trail: ["Misc"], frame: { menu: false, bar: false, width: "container", bare: true } },
  cards: { title: "Cards", trail: ["Components"] },
  "ui-accordion": ui("Accordion"),
  "ui-alerts": ui("Alerts"),
  "ui-badges": ui("Badges"),
  "ui-buttons": ui("Buttons"),
  "ui-carousel": ui("Carousel"),
  "ui-collapse": ui("Collapse"),
  "ui-dropdowns": ui("Dropdowns"),
  "ui-footer": ui("Footer"),
  "ui-list-groups": ui("List groups"),
  "ui-modals": ui("Modals"),
  "ui-navbar": ui("Navbar"),
  "ui-offcanvas": ui("Drawers"),
  "ui-pagination": ui("Pagination and breadcrumbs"),
  "ui-progress": ui("Progress"),
  "ui-spinners": ui("Spinners"),
  "ui-tabs": ui("Tabs and pills"),
  "ui-toasts": ui("Toasts"),
  "ui-tooltips": ui("Tooltips and popovers"),
  "ui-typography": ui("Typography"),
  "ext-scroll": { title: "Scroll area", trail: ["Components", "Extended UI"] },
  "ext-divider": { title: "Text divider", trail: ["Components", "Extended UI"] },
  icons: { title: "Icons", trail: ["Components"] },
  "forms-inputs": { title: "Basic inputs", trail: ["Forms and tables", "Form elements"] },
  "forms-groups": { title: "Input groups", trail: ["Forms and tables", "Form elements"] },
  "form-vertical": { title: "Vertical form", trail: ["Forms and tables", "Form layouts"] },
  "form-horizontal": { title: "Horizontal form", trail: ["Forms and tables", "Form layouts"] },
  tables: { title: "Tables", trail: ["Forms and tables"] },
} satisfies Record<string, Page>;

export type PageId = keyof typeof PAGES;
export const isPage = (value: string | null): value is PageId => !!value && value in PAGES;
export const pageOf = (id: PageId): Page => PAGES[id];
export const frameOf = (id: PageId): Frame => pageOf(id).frame ?? FULL;

/** The first page of each section, so a level of the trail leads somewhere. */
export const SECTION_HOME: Record<string, PageId> = {
  "Layouts": "layout-container",
  "Account settings": "account",
  "Authentication": "auth-login",
  "Misc": "error",
  "Components": "cards",
  "User interface": "ui-accordion",
  "Extended UI": "ext-scroll",
  "Forms and tables": "tables",
  "Form elements": "forms-inputs",
  "Form layouts": "form-vertical",
};

const leaf = (id: PageId, label = pageOf(id).title) => ({ id, label, href: `?page=${id}` });
const UI_PAGES = (Object.keys(PAGES) as PageId[]).filter((id) => id.startsWith("ui-"));

export const NAV: SideNavSection[] = [
  {
    items: [
      { ...leaf("dashboard"), icon: HomeSmileIcon },
      {
        id: "g:layouts", label: "Layouts", icon: LayoutIcon,
        items: [leaf("layout-no-menu"), leaf("layout-no-navbar"), leaf("layout-container"), leaf("layout-fluid"), leaf("layout-blank")],
      },
    ],
  },
  {
    title: "Pages",
    items: [
      { id: "g:account", label: "Account settings", icon: UserSettingsIcon, items: [leaf("account"), leaf("account-notifications"), leaf("account-connections")] },
      { id: "g:auth", label: "Authentication", icon: LockIcon, items: [leaf("auth-login"), leaf("auth-register"), leaf("auth-forgot")] },
      { id: "g:misc", label: "Misc", icon: ToolsIcon, items: [leaf("error", "Error"), leaf("maintenance")] },
    ],
  },
  {
    title: "Components",
    items: [
      { ...leaf("cards"), icon: CardsIcon },
      { id: "g:ui", label: "User interface", icon: BoxIcon, badge: String(UI_PAGES.length), items: UI_PAGES.map((id) => leaf(id, id === "ui-pagination" ? "Pagination" : id === "ui-tooltips" ? "Tooltips" : undefined)) },
      { id: "g:ext", label: "Extended UI", icon: CopyIcon, items: [leaf("ext-scroll"), leaf("ext-divider")] },
      { ...leaf("icons"), icon: GridIcon },
    ],
  },
  {
    title: "Forms and tables",
    items: [
      { id: "g:form-elements", label: "Form elements", icon: TextCursorIcon, items: [leaf("forms-inputs"), leaf("forms-groups")] },
      { id: "g:form-layouts", label: "Form layouts", icon: FileTextIcon, items: [leaf("form-vertical"), leaf("form-horizontal")] },
      { ...leaf("tables"), icon: TableIcon },
    ],
  },
];

/** Every page in menu order, for search and for the "next page" links. */
export const ORDER = NAV.flatMap((s) => s.items.flatMap((i) => (i.items ? i.items.map((x) => x.id as PageId) : [i.id as PageId])));
