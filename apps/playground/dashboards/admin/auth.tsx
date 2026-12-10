import { useState } from "react";
import type { ReactNode } from "react";
import { ArrowLeftIcon, MailCheckIcon, Button, Card, CardPanel, Checkbox, EmptyState, Form, Input, Link, PasswordField, cx, toast } from "@agenticuix/react";
import { useGo, useSwap, swapClass } from "./parts";
import { Logo } from "./shell";

const pause = (ms: number) => new Promise((done) => window.setTimeout(done, ms));

/** One centred card on the canvas: the mark, what the page is for, the form, and the way to its sibling pages. */
function AuthFrame({ title, description, children, footer }: { title: string; description: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-10">
      <Card variant="framed" className="w-full max-w-md">
        <div className="flex flex-col gap-4 px-3 pt-3 pb-4">
          <Logo />
          <div className="flex flex-col gap-1">
            <h1 className="text-title-md-strong text-fg">{title}</h1>
            <p className="text-body-md text-pretty text-fg-secondary">{description}</p>
          </div>
        </div>
        <CardPanel className="p-4">{children}</CardPanel>
        <div className="flex flex-wrap items-center justify-center gap-x-1.5 px-3 py-3 text-body-sm text-fg-secondary">{footer}</div>
      </Card>
      <Link href="?page=dashboard" variant="quiet" className="inline-flex items-center gap-1.5 text-body-sm text-fg-secondary">
        <ArrowLeftIcon aria-hidden className="size-4" />
        Back to the dashboard
      </Link>
    </div>
  );
}

export function LoginPage() {
  const go = useGo();
  const [busy, setBusy] = useState(false);
  return (
    <AuthFrame
      title="Welcome back"
      description="Sign in to pick up where you left off."
      footer={<>New here? <Link href="?page=auth-register" variant="standalone">Create an account</Link></>}
    >
      <Form
        className="flex flex-col gap-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          await pause(900);
          setBusy(false);
          toast.success("Signed in. This is a sample, so any details work.");
          go("dashboard");
        }}
      >
        <Input name="email" type="email" label="Email" placeholder="you@company.example" autoComplete="email" isRequired />
        <PasswordField name="password" label="Password" placeholder="Your password" autoComplete="current-password" isRequired />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Checkbox name="remember" size="sm" defaultSelected>Remember me</Checkbox>
          <Link href="?page=auth-forgot" variant="standalone" className="text-body-sm">Forgot password?</Link>
        </div>
        <Button type="submit" variant="primary" className="w-full" isPending={busy}>Sign in</Button>
      </Form>
    </AuthFrame>
  );
}

export function RegisterPage() {
  const go = useGo();
  const [busy, setBusy] = useState(false);
  const [agree, setAgree] = useState(false);
  return (
    <AuthFrame
      title="Create your account"
      description="Set up a workspace for your shop in a minute."
      footer={<>Already have an account? <Link href="?page=auth-login" variant="standalone">Sign in</Link></>}
    >
      <Form
        className="flex flex-col gap-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          await pause(900);
          setBusy(false);
          toast.success("Account created. This is a sample, so nothing was stored.");
          go("dashboard");
        }}
      >
        <Input name="name" label="Full name" placeholder="Your name" autoComplete="name" isRequired />
        <Input name="email" type="email" label="Email" placeholder="you@company.example" autoComplete="email" isRequired />
        <PasswordField name="password" label="Password" placeholder="At least 8 characters" autoComplete="new-password" minLength={8} showStrength isRequired />
        <Checkbox name="terms" size="sm" isSelected={agree} onChange={setAgree}>I agree to the terms and the privacy policy</Checkbox>
        <Button type="submit" variant="primary" className="w-full" isPending={busy} isDisabled={!agree}>Create account</Button>
      </Form>
    </AuthFrame>
  );
}

export function ForgotPage() {
  const [sent, setSent] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [shown, leaving] = useSwap(sent);
  return (
    <AuthFrame
      title="Forgot your password?"
      description="Tell us your email and we will send a link to set a new one."
      footer={<Link href="?page=auth-login" variant="standalone">Back to sign in</Link>}
    >
      <div className={cx("flex min-h-44 flex-col justify-center", swapClass(leaving))}>
        {shown ? (
          <EmptyState
            size="sm"
            icon={MailCheckIcon}
            headingLevel={2}
            title="Check your inbox"
            description={<>A reset link is on its way to <span className="text-body-md-strong break-all text-fg">{shown}</span>. This is a sample, so no email was sent.</>}
            actions={<Button variant="secondary" size="sm" onPress={() => setSent(null)}>Use another email</Button>}
          />
        ) : (
          <Form
            className="flex flex-col gap-4"
            onSubmit={async (event) => {
              event.preventDefault();
              const email = String(new FormData(event.currentTarget).get("email") ?? "");
              setBusy(true);
              await pause(900);
              setBusy(false);
              setSent(email);
            }}
          >
            <Input name="email" type="email" label="Email" placeholder="you@company.example" autoComplete="email" isRequired />
            <Button type="submit" variant="primary" className="w-full" isPending={busy}>Send reset link</Button>
          </Form>
        )}
      </div>
    </AuthFrame>
  );
}
