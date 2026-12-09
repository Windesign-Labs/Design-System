import { useEffect, useState } from "react";
import { AgentProgress, Alert, Button, CopyButton, FileUpload, MoonIcon, SegmentedControl, SegmentedControlItem, SunIcon, cx } from "@agenticuix/react";
import { normalizeLayout } from "../../../convert-api/layout-schema.mjs";
import type { Layout } from "../../../convert-api/layout-schema.mjs";
import { LayoutView } from "./layout-view";
import { SAMPLES } from "./samples";

/**
 * Screenshot to Agentic DS: upload a dashboard screenshot and see it rebuilt
 * with our components. A vision model only reads the layout (see
 * apps/convert-api); LayoutView draws it without AI.
 */

const API_URL = import.meta.env.VITE_CONVERT_API_URL || "/api/convert";

const STEPS = ["Read the screenshot", "Find metrics, charts and tables", "Match Agentic DS blocks", "Build the page"] as const;

type Result = { layout: Layout; original?: string; provider?: string; ms?: number; sample?: string };

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

export function ConvertPage() {
  const [result, setResult] = useState<Result | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"split" | "ours">("split");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [uploadKey, setUploadKey] = useState(0);

  useEffect(() => {
    document.title = "Screenshot to Agentic DS";
  }, []);

  async function convert(file: File) {
    setError(null);
    setResult(null);
    const original = await readAsDataUrl(file);
    setPending(original);
    try {
      const res = await fetch(API_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ image: original }) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "The demo couldn't read that screenshot. Try again, or try a sample.");
      setResult({ layout: normalizeLayout(body.layout), original, provider: body.provider, ms: body.ms });
    } catch (e) {
      setError(e instanceof TypeError ? "The demo service isn't reachable right now. The samples below still work." : (e as Error).message);
    } finally {
      setPending(null);
      setUploadKey((k) => k + 1);
    }
  }

  const showSplit = view === "split" && Boolean(result?.original);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 sm:px-8">
      <header className="flex max-w-2xl flex-col gap-3">
        <p className="font-mono text-eyebrow uppercase text-fg-secondary">Agentic design system · demo</p>
        <h1 className="text-display-sm">Screenshot to Agentic DS</h1>
        <p className="text-body-lg text-fg-secondary">
          Upload a screenshot of any dashboard. AI reads its layout, and Agentic DS rebuilds it with real components: framed cards, squircle corners, our charts and motion.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-3">
          <FileUpload key={uploadKey} allowedExtensions={["png", "jpg", "jpeg", "webp"]} maxBytes={5 * 1024 * 1024} onUploadComplete={convert} />
          <p className="text-caption text-fg-tertiary">PNG, JPG or WebP up to 5 MB. The image goes to an AI provider to be read and is never stored. Please don't upload confidential dashboards.</p>
        </div>
        <div className="flex flex-col gap-3 rounded-surface border border-line bg-muted p-4">
          <p className="text-body-md-strong">No screenshot handy? Try a sample</p>
          <div className="flex flex-wrap gap-2">
            {SAMPLES.map((sample) => (
              <Button
                key={sample.id}
                variant={result?.sample === sample.id ? "primary" : "secondary"}
                size="sm"
                onPress={() => {
                  setError(null);
                  setResult({ layout: sample.layout, sample: sample.id });
                }}
              >
                {sample.label}
              </Button>
            ))}
          </div>
          <p className="text-caption text-fg-tertiary">"Analytics home" is the layout the AI read from a real analytics screenshot; the other two are written by hand.</p>
        </div>
      </div>

      {error && (
        <Alert tone="warning" title="Couldn't convert that one" onDismiss={() => setError(null)}>
          {error}
        </Alert>
      )}

      {pending && (
        <div className="grid animate-reveal gap-4 lg:grid-cols-2">
          <img src={pending} alt="Your screenshot" className="max-h-80 w-full rounded-surface border border-line object-contain object-top" />
          <AgentProgress steps={STEPS} stepDuration={900} aria-label="Converting your screenshot" />
        </div>
      )}

      {result && !pending && (
        <section aria-label="Result" className="flex animate-reveal flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-body-sm text-fg-secondary">
              {result.provider ? `Read by ${result.provider} in ${((result.ms ?? 0) / 1000).toFixed(1)}s, built with Agentic DS.` : "Sample layout, built with Agentic DS."}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {result.original && (
                <SegmentedControl aria-label="View" selectedKeys={[view]} onSelectionChange={(keys) => setView(([...keys][0] as "split" | "ours") ?? "split")}>
                  <SegmentedControlItem id="split">Side by side</SegmentedControlItem>
                  <SegmentedControlItem id="ours">Agentic DS only</SegmentedControlItem>
                </SegmentedControl>
              )}
              <SegmentedControl aria-label="Theme" selectedKeys={[theme]} onSelectionChange={(keys) => setTheme(([...keys][0] as "light" | "dark") ?? "light")}>
                <SegmentedControlItem id="light" icon={SunIcon} tooltip="Light" />
                <SegmentedControlItem id="dark" icon={MoonIcon} tooltip="Dark" />
              </SegmentedControl>
              <CopyButton value={() => JSON.stringify(result.layout, null, 2)} label="Copy layout JSON" copiedLabel="Layout copied" variant="secondary" />
            </div>
          </div>
          <div className={cx("grid gap-4", showSplit && "xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]")}>
            {showSplit && (
              <figure className="flex animate-reveal flex-col gap-2">
                <img src={result.original} alt="Your original screenshot" className="w-full rounded-surface border border-line" />
                <figcaption className="text-caption text-fg-tertiary">Your screenshot</figcaption>
              </figure>
            )}
            <figure className="flex flex-col gap-2">
              <div data-theme={theme} className="overflow-hidden rounded-surface border border-line shadow-raised">
                <LayoutView key={`${result.sample ?? result.ms}-${theme}`} layout={result.layout} />
              </div>
              <figcaption className="text-caption text-fg-tertiary">Rebuilt with Agentic DS</figcaption>
            </figure>
          </div>
        </section>
      )}
    </div>
  );
}
