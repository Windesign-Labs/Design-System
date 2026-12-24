import {
  ComparisonTable,
  ContactSection,
  FaqSection,
  MediaPlayer,
  PrizeWheel,
  SiteFooter,
  TestimonialStage,
  TicketStub,
  VoiceMode,
  VoiceRecorder,
  WalletCards,
} from "@agenticuix/react";
import { Fit } from "./blocks-demos";
import type { CatalogEntry } from "./catalog";

/** Blocks for public pages, and the playful ones: tickets, prizes, sound and voice. */
export const MARKETING_ENTRIES: CatalogEntry[] = [
  {
    slug: "comparison-table",
    isNew: true,
    name: "Comparison Table",
    group: "Blocks",
    summary: "What you offer beside the other ways, with a switch for only what differs.",
    imports: ["ComparisonTable"],
    aliases: ["pricing comparison", "versus", "feature table"],
    preview: () => (
      <Fit width={900}>
        <ComparisonTable />
      </Fit>
    ),
    demo: () => <ComparisonTable className="max-w-4xl" />,
  },
  {
    slug: "faq-section",
    isNew: true,
    name: "FAQ Section",
    group: "Blocks",
    summary: "Questions with a search that reads the answers too, and a way to a person.",
    imports: ["FaqSection"],
    aliases: ["questions", "help", "accordion"],
    preview: () => (
      <Fit width={960}>
        <FaqSection />
      </Fit>
    ),
    demo: () => <FaqSection className="max-w-5xl" />,
  },
  {
    slug: "contact-section",
    isNew: true,
    name: "Contact Section",
    group: "Blocks",
    summary: "A short form that changes with the reason, and says how soon you hear back.",
    imports: ["ContactSection"],
    aliases: ["contact form", "support form", "get in touch"],
    preview: () => (
      <Fit width={960}>
        <ContactSection />
      </Fit>
    ),
    demo: () => <ContactSection className="max-w-5xl" />,
  },
  {
    slug: "testimonial-stage",
    isNew: true,
    name: "Testimonial Stage",
    group: "Blocks",
    summary: "One customer at a time, big, with the number that changed beside the words.",
    imports: ["TestimonialStage"],
    aliases: ["quote", "customer story", "social proof"],
    preview: () => (
      <Fit width={860}>
        <TestimonialStage />
      </Fit>
    ),
    demo: () => <TestimonialStage className="max-w-4xl" />,
  },
  {
    slug: "site-footer",
    isNew: true,
    name: "Site Footer",
    group: "Blocks",
    summary: "The end of a page: links, a sign-up that confirms in place, and the status.",
    imports: ["SiteFooter"],
    aliases: ["footer", "newsletter"],
    preview: () => (
      <Fit width={960}>
        <SiteFooter />
      </Fit>
    ),
    demo: () => <SiteFooter className="max-w-5xl" />,
  },
  {
    slug: "ticket-stub",
    isNew: true,
    name: "Ticket Stub",
    group: "Blocks",
    summary: "A ticket whose stub tears off when you pull across it.",
    imports: ["TicketStub"],
    aliases: ["event ticket", "boarding pass", "tear"],
    preview: () => (
      <Fit width={340}>
        <TicketStub />
      </Fit>
    ),
    demo: () => <TicketStub />,
  },
  {
    slug: "prize-wheel",
    isNew: true,
    name: "Prize Wheel",
    group: "Blocks",
    summary: "A wheel to flick or start, where the size of a slice is its chance.",
    imports: ["PrizeWheel"],
    aliases: ["spin the wheel", "fortune wheel", "reward"],
    preview: () => (
      <Fit width={400}>
        <PrizeWheel />
      </Fit>
    ),
    demo: () => <PrizeWheel />,
  },
  {
    slug: "wallet-cards",
    isNew: true,
    name: "Wallet Cards",
    group: "Blocks",
    summary: "Payment cards tucked behind each other, each with its spending and a pause.",
    imports: ["WalletCards"],
    aliases: ["credit card", "card stack", "wallet"],
    preview: () => (
      <Fit width={400}>
        <WalletCards />
      </Fit>
    ),
    demo: () => <WalletCards />,
  },
  {
    slug: "media-player",
    isNew: true,
    name: "Media Player",
    group: "Blocks",
    summary: "What is playing, drawn as its own sound, with speed and a queue.",
    imports: ["MediaPlayer"],
    aliases: ["audio player", "music", "podcast", "waveform"],
    preview: () => (
      <Fit width={400}>
        <MediaPlayer />
      </Fit>
    ),
    demo: () => <MediaPlayer />,
  },
  {
    slug: "voice-recorder",
    isNew: true,
    name: "Voice Recorder",
    group: "Blocks",
    summary: "Record a note, see it as sound, name it and play it back.",
    imports: ["VoiceRecorder"],
    aliases: ["voice note", "microphone", "audio recorder"],
    preview: () => (
      <Fit width={460}>
        <VoiceRecorder sample />
      </Fit>
    ),
    demo: () => <VoiceRecorder sample />,
  },
  {
    slug: "voice-mode",
    isNew: true,
    name: "Voice Mode",
    group: "Blocks",
    summary: "Talking with an assistant: a ring that shows whose turn it is, and the words.",
    imports: ["VoiceMode"],
    aliases: ["voice assistant", "voice orb", "speech"],
    preview: () => (
      <Fit width={400}>
        <VoiceMode />
      </Fit>
    ),
    demo: () => <VoiceMode />,
  },
];
