import {
  BillingOverview,
  CancelFlow,
  Checkout,
  DomainSetup,
  EnvVariables,
  RolesMatrix,
  SecuritySettings,
  TwoFactorSetup,
  UptimeStatus,
  WebhookConsole,
  QrCode,
} from "@agenticuix/react";
import { Fit } from "./blocks-demos";
import type { CatalogEntry } from "./catalog";

/** Account, billing and developer settings blocks, and the QR code they use. */
export const ACCOUNT_ENTRIES: CatalogEntry[] = [
  {
    slug: "security-settings",
    isNew: true,
    name: "Security Settings",
    group: "Blocks",
    summary: "Password, two-factor and signed-in devices, each changed in its own row.",
    imports: ["SecuritySettings"],
    aliases: ["account security", "sessions", "devices"],
    preview: () => (
      <Fit width={760}>
        <SecuritySettings />
      </Fit>
    ),
    demo: () => <SecuritySettings className="max-w-3xl" />,
  },
  {
    slug: "two-factor-setup",
    isNew: true,
    name: "Two-factor Setup",
    group: "Blocks",
    summary: "Scan, type the six digits, then save the backup codes before it turns on.",
    imports: ["TwoFactorSetup"],
    aliases: ["2FA", "authenticator", "MFA"],
    preview: () => (
      <Fit width={560}>
        <TwoFactorSetup />
      </Fit>
    ),
    demo: () => <TwoFactorSetup className="max-w-xl" />,
  },
  {
    slug: "roles-matrix",
    isNew: true,
    name: "Roles Matrix",
    group: "Blocks",
    summary: "What each role may do, with group ticks and a bar that counts unsaved changes.",
    imports: ["RolesMatrix"],
    aliases: ["permissions", "access control", "RBAC"],
    preview: () => (
      <Fit width={820}>
        <RolesMatrix />
      </Fit>
    ),
    demo: () => <RolesMatrix className="max-w-4xl" />,
  },
  {
    slug: "billing-overview",
    isNew: true,
    name: "Billing Overview",
    group: "Blocks",
    summary: "The next bill, use against the plan, a spending limit and past invoices.",
    imports: ["BillingOverview"],
    aliases: ["billing page", "usage billing", "invoices"],
    preview: () => (
      <Fit width={880}>
        <BillingOverview />
      </Fit>
    ),
    demo: () => <BillingOverview className="max-w-4xl" />,
  },
  {
    slug: "checkout",
    isNew: true,
    name: "Checkout",
    group: "Blocks",
    summary: "Seats, period and promo code beside a bill that adds itself up, then the receipt.",
    imports: ["Checkout"],
    aliases: ["order summary", "payment", "promo code"],
    preview: () => (
      <Fit width={820}>
        <Checkout />
      </Fit>
    ),
    demo: () => <Checkout className="max-w-4xl" />,
  },
  {
    slug: "cancel-flow",
    isNew: true,
    name: "Cancel Flow",
    group: "Blocks",
    summary: "Asks why, makes one fitting offer, then cancels plainly and lets it be taken back.",
    imports: ["CancelFlow"],
    aliases: ["cancel subscription", "churn", "retention offer"],
    preview: () => (
      <Fit width={560}>
        <CancelFlow />
      </Fit>
    ),
    demo: () => <CancelFlow className="max-w-xl" />,
  },
  {
    slug: "domain-setup",
    isNew: true,
    name: "Domain Setup",
    group: "Blocks",
    summary: "Records to copy, checked by themselves until the domain is live.",
    imports: ["DomainSetup"],
    aliases: ["custom domain", "DNS records", "verify domain"],
    preview: () => (
      <Fit width={720}>
        <DomainSetup />
      </Fit>
    ),
    demo: () => <DomainSetup className="max-w-3xl" />,
  },
  {
    slug: "webhook-console",
    isNew: true,
    name: "Webhook Console",
    group: "Blocks",
    summary: "Send a test, read what went out and came back, and send a failed one again.",
    imports: ["WebhookConsole"],
    aliases: ["webhooks", "delivery log", "payload"],
    preview: () => (
      <Fit width={820}>
        <WebhookConsole />
      </Fit>
    ),
    demo: () => <WebhookConsole className="max-w-4xl" />,
  },
  {
    slug: "env-variables",
    isNew: true,
    name: "Environment Variables",
    group: "Blocks",
    summary: "Hidden values, secrets that can't be read back, and a whole .env file pasted at once.",
    imports: ["EnvVariables"],
    aliases: ["env", "secrets", "config"],
    preview: () => (
      <Fit width={820}>
        <EnvVariables />
      </Fit>
    ),
    demo: () => <EnvVariables className="max-w-4xl" />,
  },
  {
    slug: "uptime-status",
    isNew: true,
    name: "Uptime Status",
    group: "Blocks",
    summary: "A bar a day for each service, read by pointer or arrow keys, with recent problems.",
    imports: ["UptimeStatus"],
    aliases: ["status page", "incidents", "uptime bars"],
    preview: () => (
      <Fit width={820}>
        <UptimeStatus />
      </Fit>
    ),
    demo: () => <UptimeStatus className="max-w-4xl" />,
  },
  {
    slug: "qr-code",
    isNew: true,
    name: "QR Code",
    group: "Data display",
    summary: "A link or address a phone camera can read, drawn in the page and dark on white in both themes.",
    imports: ["QrCode"],
    aliases: ["barcode", "scan code", "share link"],
    preview: () => <QrCode value="https://agenticds.dev" label="Scan to open agenticds.dev" />,
    demo: () => <QrCode value="https://agenticds.dev" label="Scan to open agenticds.dev" />,
  },
];
