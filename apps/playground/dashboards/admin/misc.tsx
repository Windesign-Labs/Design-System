import { useMemo, useState } from "react";
import { ArrowLeftIcon, CompassIcon, WrenchIcon, Button, Card, CardPanel, Countdown, FeaturedIcon, Form, Input, ProgressBar, toast } from "@agenticuix/react";
import { useGo } from "./parts";
import { Logo } from "./shell";

/** A page the address does not match: say so plainly, and offer the way back. */
export function ErrorPage() {
  const go = useGo();
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-12 text-center">
      <Logo />
      <FeaturedIcon icon={CompassIcon} color="gray" theme="modern" size="xl" />
      <div className="flex max-w-md flex-col gap-2">
        <p className="text-display-lg tabular-nums tracking-tight text-fg">404</p>
        <h1 className="text-title-md-strong text-fg">This page is not here</h1>
        <p className="text-body-md text-pretty text-fg-secondary">The address may be mistyped, or the page may have moved. Everything else is where you left it.</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button variant="primary" leadingIcon={ArrowLeftIcon} onPress={() => go("dashboard")}>Back to the dashboard</Button>
        <Button variant="secondary" onPress={() => go("tables")}>See all orders</Button>
      </div>
    </div>
  );
}

const STEPS = [
  { label: "Back up the database", value: 100 },
  { label: "Upgrade the order service", value: 64 },
  { label: "Run the checks", value: 0 },
];

/** Planned downtime: when it ends, how far along it is, and a way to hear when it is over. */
export function MaintenancePage() {
  const go = useGo();
  const back = useMemo(() => Date.now() + (2 * 60 + 14) * 60 * 1000 + 30 * 1000, []);
  const [told, setTold] = useState(false);
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-12">
      <Logo />
      <div className="flex max-w-md flex-col items-center gap-3 text-center">
        <FeaturedIcon icon={WrenchIcon} color="warning" theme="light" size="xl" />
        <h1 className="text-title-lg-strong tracking-tight text-fg">Back shortly</h1>
        <p className="text-body-md text-pretty text-fg-secondary">We are upgrading the order service. Your data is safe, and nothing you saved is lost.</p>
      </div>
      <Countdown to={back} units={["hours", "minutes", "seconds"]} label="Time until the upgrade is done" />
      <Card variant="framed" className="w-full max-w-md">
        <div className="px-3 py-2"><h2 className="text-body-md-strong text-fg">Progress</h2></div>
        <CardPanel className="flex flex-col gap-4 p-4">
          {STEPS.map((s) => (
            <ProgressBar key={s.label} label={s.label} size="sm" value={s.value} maxValue={100} showValue />
          ))}
        </CardPanel>
        <Form
          className="flex flex-row flex-wrap items-end gap-2 px-3 py-3"
          onSubmit={(event) => {
            event.preventDefault();
            setTold(true);
            toast.success("We will email you when it is done. This is a sample, so no email is sent.");
          }}
        >
          <Input name="email" type="email" aria-label="Email" placeholder="you@company.example" className="min-w-0 flex-1 basis-48" isRequired isDisabled={told} />
          <Button type="submit" variant="secondary" isDisabled={told}>{told ? "You are on the list" : "Tell me when it is back"}</Button>
        </Form>
      </Card>
      <Button variant="tertiary" leadingIcon={ArrowLeftIcon} onPress={() => go("dashboard")}>Back to the dashboard</Button>
    </div>
  );
}
