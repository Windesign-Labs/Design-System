import { useMemo, useState } from "react";
import { RiArrowRightLine, RiDeleteBinLine, RiDownload2Line, RiLogoutBoxRLine, RiShieldUserLine, RiUserLine } from "@remixicon/react";
import {
  AlertDialog,
  Avatar,
  Button,
  Card,
  CardHeader,
  CardPanel,
  Chip,
  EmptyState,
  LinkButton,
  ProgressBar,
  SegmentedControl,
  SegmentedControlItem,
  useTheme,
} from "@windesign-ds/react";
import { useGoogleAuth } from "./google-auth";
import { FREE_ICONS, TONES, clearIconHistory, remaining, setDefaultTone, useIconUsage, type IconTake, type IconTone } from "./icon-usage";
import { findIcon, iconComponent } from "./icons-page";
import { Page, PageHeader } from "./pages";

/* My account: who you are, your plan, the icons you took, your preferences and
   your data. The site is static, so everything here lives in this browser:
   the profile for this tab (Google), the icon history in localStorage. */

const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
function ago(at: number) {
  const s = Math.round((at - Date.now()) / 1000);
  const steps: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "second"],
    [60, "minute"],
    [24, "hour"],
    [7, "day"],
    [4.35, "week"],
    [12, "month"],
  ];
  let v = s;
  for (const [size, unit] of steps) {
    if (Math.abs(v) < size) return rtf.format(Math.round(v), unit);
    v /= size;
  }
  return rtf.format(Math.round(v), "year");
}

const toneLabel = (t: IconTone) => TONES.find((x) => x.id === t)?.label ?? t;

export function AccountPage() {
  const { user, configured, status, signIn, signOut } = useGoogleAuth();
  const usage = useIconUsage();
  const { theme, setTheme } = useTheme();
  const [confirmClear, setConfirmClear] = useState(false);

  const mine = useMemo(() => usage.history.filter((h) => (user ? h.email === user.email : !h.email)), [usage.history, user]);
  const monthStart = useMemo(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
  }, []);
  const thisMonth = mine.filter((h) => h.at >= monthStart).length;
  const favourite = useMemo(() => {
    const counts = new Map<IconTone, number>();
    for (const h of mine) counts.set(h.tone, (counts.get(h.tone) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  }, [mine]);
  const left = remaining(Boolean(user), usage);

  return (
    <Page className="gap-8 py-8 sm:py-10">
      <PageHeader crumbs={[{ label: "My account" }]} title="My account" lead="Your profile, plan, the icons you've taken and how the site looks for you." />

      {!user && (
        <Card variant="framed">
          <CardPanel className="p-6">
            <EmptyState
              size="sm"
              icon={RiShieldUserLine}
              title="Sign in to see your account"
              description={
                configured
                  ? "Sign in with Google to take icons without a limit and keep your downloads here. Nothing is sent anywhere but Google."
                  : "Sign-in isn't set up on this copy of the site yet. Your free icon allowance and history below still work in this browser."
              }
              actions={
                configured ? (
                  <Button onPress={signIn} isDisabled={status === "signing-in" || status === "loading"}>
                    Sign in with Google
                  </Button>
                ) : undefined
              }
            />
          </CardPanel>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {user && (
          <Card variant="framed" className="lg:col-span-2">
            <CardHeader title="Profile" description="From your Google account." />
            <CardPanel className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center">
              <Avatar src={user.picture} alt="" initials={user.name.slice(0, 1).toUpperCase()} size="lg" className="size-16 text-title-sm" />
              <dl className="grid min-w-0 flex-1 grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <dt className="text-caption text-fg-tertiary">Name</dt>
                  <dd className="truncate text-body-md-strong text-fg" title={user.name}>
                    {user.name}
                  </dd>
                </div>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <dt className="text-caption text-fg-tertiary">Email</dt>
                  <dd className="truncate text-body-md text-fg" title={user.email}>
                    {user.email}
                  </dd>
                </div>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <dt className="text-caption text-fg-tertiary">Signed in with</dt>
                  <dd className="text-body-md text-fg">Google</dd>
                </div>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <dt className="text-caption text-fg-tertiary">Session</dt>
                  <dd className="text-body-md text-fg">This tab, until you sign out</dd>
                </div>
              </dl>
              <Button variant="secondary" size="sm" leadingIcon={RiLogoutBoxRLine} onPress={signOut} className="self-start sm:self-center">
                Sign out
              </Button>
            </CardPanel>
          </Card>
        )}

        <Card variant="framed" className={user ? undefined : "lg:col-span-1"}>
          <CardHeader
            title="Plan"
            action={
              <Chip variant="compact" color={user ? "blue" : "neutral"}>
                {user ? "Free" : "Guest"}
              </Chip>
            }
          />
          <CardPanel className="flex flex-1 flex-col gap-4 p-5">
            <ul className="flex flex-col gap-2 text-body-sm text-fg-secondary">
              <li>Every base component, the tokens and the CLI</li>
              <li>{user ? "Unlimited icon downloads" : `${FREE_ICONS} free icons without signing in`}</li>
              <li>Pro adds the blocks, charts and templates</li>
            </ul>
            <LinkButton href="#/pricing" variant="secondary" size="small" trailingIcon={RiArrowRightLine} className="mt-auto self-start">
              See Pro
            </LinkButton>
          </CardPanel>
        </Card>

        <Card variant="framed" className={user ? "lg:col-span-3" : "lg:col-span-2"}>
          <CardHeader
            title="Icons you've taken"
            description={user ? "Downloads and copies while signed in, in this browser." : "Downloads and copies without an account, in this browser."}
            action={
              <LinkButton href="#/icons" variant="secondary" size="small" leadingIcon={RiDownload2Line}>
                Browse icons
              </LinkButton>
            }
          />
          <div className="grid grid-cols-3 divide-x divide-line px-1 pb-3">
            <Stat label="This month" value={String(thisMonth)} />
            <Stat label="In total" value={String(mine.length)} />
            <Stat
              label={user ? "Favourite style" : "Free icons left"}
              value={user ? (favourite ? toneLabel(favourite) : "None yet") : `${left} of ${FREE_ICONS}`}
            />
          </div>
          {!user && (
            <div className="px-3 pb-3">
              <ProgressBar aria-label="Free icons used" value={((FREE_ICONS - left) / FREE_ICONS) * 100} />
            </div>
          )}
          <CardPanel className="p-2">
            {mine.length === 0 ? (
              <EmptyState
                size="sm"
                icon={RiUserLine}
                title="No icons yet"
                description="Pick icons in the library and download or copy them; they show up here."
              />
            ) : (
              <ul className="flex max-h-96 flex-col overflow-auto">
                {mine.slice(0, 40).map((h, i) => (
                  <HistoryRow key={`${h.at}-${h.name}-${i}`} take={h} />
                ))}
              </ul>
            )}
          </CardPanel>
        </Card>

        <Card variant="framed" className="lg:col-span-2">
          <CardHeader title="Preferences" description="Saved in this browser." />
          <CardPanel className="flex flex-col divide-y divide-line p-0">
            <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-0.5">
                <span className="text-body-md-strong text-fg">Theme</span>
                <span className="text-body-sm text-fg-secondary">System follows your device.</span>
              </div>
              <SegmentedControl
                aria-label="Theme"
                selectedKeys={[theme]}
                onSelectionChange={(k) => {
                  const v = [...k][0];
                  if (v) setTheme(v as typeof theme);
                }}
              >
                <SegmentedControlItem id="system">System</SegmentedControlItem>
                <SegmentedControlItem id="light">Light</SegmentedControlItem>
                <SegmentedControlItem id="dark">Dark</SegmentedControlItem>
              </SegmentedControl>
            </div>
            <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-0.5">
                <span className="text-body-md-strong text-fg">Icon style</span>
                <span className="text-body-sm text-fg-secondary">The style the icon library opens in.</span>
              </div>
              <SegmentedControl
                aria-label="Icon style"
                selectedKeys={[usage.defaultTone]}
                onSelectionChange={(k) => {
                  const v = [...k][0];
                  if (v) setDefaultTone(v as IconTone);
                }}
              >
                {TONES.map((t) => (
                  <SegmentedControlItem key={t.id} id={t.id}>
                    {t.label}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>
            </div>
          </CardPanel>
        </Card>

        <Card variant="framed">
          <CardHeader title="Your data" />
          <CardPanel className="flex flex-1 flex-col gap-4 p-5">
            <p className="text-body-sm text-pretty text-fg-secondary">
              Your Google profile is kept for this tab only, and no token is stored. Your icon history stays in this browser and is never sent to us.
            </p>
            <Button
              variant="secondary"
              size="sm"
              leadingIcon={RiDeleteBinLine}
              isDisabled={usage.history.length === 0}
              onPress={() => setConfirmClear(true)}
              className="mt-auto self-start"
            >
              Clear icon history
            </Button>
          </CardPanel>
        </Card>
      </div>

      <AlertDialog
        isOpen={confirmClear}
        onOpenChange={setConfirmClear}
        variant="danger"
        title="Clear your icon history?"
        primaryActionLabel="Clear history"
        onPrimaryAction={clearIconHistory}
      >
        The list of icons you&apos;ve taken in this browser goes. Your free allowance stays as it is.
      </AlertDialog>
    </Page>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 px-3 py-1">
      <span className="truncate text-caption text-fg-secondary">{label}</span>
      <span key={value} className="animate-reveal truncate text-title-sm-strong tabular-nums text-fg" title={value}>
        {value}
      </span>
    </div>
  );
}

function HistoryRow({ take }: { take: IconTake }) {
  const meta = findIcon(take.name);
  const Icon = meta ? iconComponent(meta, take.tone) : undefined;
  return (
    <li className="flex min-w-0 items-center gap-3 rounded-item px-3 py-2 transition-[background-color] duration-(--ds-motion-duration-base) ease-in-out hover:bg-[color-mix(in_oklch,currentColor_4%,transparent)] motion-reduce:transition-none">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-item bg-sunken text-fg">{Icon && <Icon size={20} />}</span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-body-sm-strong text-fg" title={take.name}>
          {take.name}
        </span>
        <span className="truncate text-caption text-fg-tertiary">
          {toneLabel(take.tone)} · {take.kind === "copy" ? "Copied" : "Downloaded"}
        </span>
      </span>
      <span className="shrink-0 text-caption text-fg-tertiary tabular-nums">{ago(take.at)}</span>
    </li>
  );
}
