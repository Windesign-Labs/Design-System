import {
  AskData,
  CostCalculator,
  DocumentExtract,
  EvalSuite,
  ModelArena,
  PromptStudio,
  RedactionPreview,
  WorkflowBuilder,
} from "@agenticuix/react";
import { Fit } from "./blocks-demos";
import type { CatalogEntry } from "./catalog";

/** Blocks for products built on AI models: writing, testing, comparing and paying for them. */
export const AI_PRODUCT_ENTRIES: CatalogEntry[] = [
  {
    slug: "workflow-builder",
    isNew: true,
    name: "Workflow Builder",
    group: "Blocks",
    summary: "Steps that run by themselves, with a fork, tried out on a sample as you watch.",
    imports: ["WorkflowBuilder"],
    aliases: ["AI workflow", "automation", "flow"],
    preview: () => (
      <Fit width={760}>
        <WorkflowBuilder />
      </Fit>
    ),
    demo: () => <WorkflowBuilder className="max-w-3xl" />,
  },
  {
    slug: "prompt-studio",
    isNew: true,
    name: "Prompt Studio",
    group: "Blocks",
    summary: "A prompt with blanks, versions and samples, and every run kept beside it.",
    imports: ["PromptStudio"],
    aliases: ["prompt editor", "prompt versions", "playground"],
    preview: () => (
      <Fit width={1040}>
        <PromptStudio />
      </Fit>
    ),
    demo: () => <PromptStudio className="max-w-5xl" />,
  },
  {
    slug: "model-arena",
    isNew: true,
    name: "Model Arena",
    group: "Blocks",
    summary: "Two unnamed answers side by side, a vote, and standings that move.",
    imports: ["ModelArena"],
    aliases: ["model comparison", "blind test", "leaderboard"],
    preview: () => (
      <Fit width={820}>
        <ModelArena />
      </Fit>
    ),
    demo: () => <ModelArena className="max-w-4xl" />,
  },
  {
    slug: "eval-suite",
    isNew: true,
    name: "Eval Suite",
    group: "Blocks",
    summary: "Test cases marked one by one against the last version, with what got worse on top.",
    imports: ["EvalSuite"],
    aliases: ["evals", "test cases", "regressions"],
    preview: () => (
      <Fit width={760}>
        <EvalSuite />
      </Fit>
    ),
    demo: () => <EvalSuite className="max-w-3xl" />,
  },
  {
    slug: "ask-data",
    isNew: true,
    name: "Ask Your Data",
    group: "Blocks",
    summary: "A question in plain words, answered with bars, a table and the query behind it.",
    imports: ["AskData"],
    aliases: ["text to SQL", "natural language query", "analytics assistant"],
    preview: () => (
      <Fit width={700}>
        <AskData />
      </Fit>
    ),
    demo: () => <AskData className="max-w-2xl" />,
  },
  {
    slug: "document-extract",
    isNew: true,
    name: "Document Extract",
    group: "Blocks",
    summary: "Fields read from a page, lit up where they came from, with the unsure ones asked about.",
    imports: ["DocumentExtract"],
    aliases: ["OCR", "invoice reader", "document parsing"],
    preview: () => (
      <Fit width={920}>
        <DocumentExtract />
      </Fit>
    ),
    demo: () => <DocumentExtract className="max-w-4xl" />,
  },
  {
    slug: "redaction-preview",
    isNew: true,
    name: "Redaction Preview",
    group: "Blocks",
    summary: "Private details swapped for names before a model sees them, and put back in the reply.",
    imports: ["RedactionPreview"],
    aliases: ["PII redaction", "privacy", "data masking"],
    preview: () => (
      <Fit width={820}>
        <RedactionPreview />
      </Fit>
    ),
    demo: () => <RedactionPreview className="max-w-4xl" />,
  },
  {
    slug: "cost-calculator",
    isNew: true,
    name: "Cost Calculator",
    group: "Blocks",
    summary: "A month of model use priced for every model, cheapest first.",
    imports: ["CostCalculator"],
    aliases: ["LLM pricing", "token cost", "price comparison"],
    preview: () => (
      <Fit width={860}>
        <CostCalculator />
      </Fit>
    ),
    demo: () => <CostCalculator className="max-w-4xl" />,
  },
];
