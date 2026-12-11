import { BookOpenIcon, MailIcon, PresentationIcon } from "@agenticuix/react";
import type { IconComponent } from "@agenticuix/react";
import { Accordion, AccordionItem, Card, CardHeader, CardPanel, CopyButton, LinkButton, Tab, TabList, TabPanel, Tabs } from "@agenticuix/react";
import { Markdown } from "./docs";
import { HELP_CONTACTS, HELP_TOPICS } from "./help-content";
import type { HelpContact } from "./help-content";
import { Page, PageHeader, SectionHeading } from "./pages";

const CONTACT_ICON: Record<HelpContact["id"], IconComponent> = { support: MailIcon, sales: PresentationIcon };

const mailto = (contact: HelpContact) => `mailto:${contact.email}?subject=${encodeURIComponent(contact.subject)}`;

/** One way to reach us: the address, ready to open or copy, and what to put in the email. */
function ContactCard({ contact }: { contact: HelpContact }) {
  const Icon = CONTACT_ICON[contact.id];
  return (
    <Card variant="framed" className="flex flex-col">
      <CardHeader title={contact.title} description={contact.text} />
      <CardPanel className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex min-w-0 items-center gap-3">
          <Icon aria-hidden className="size-5 shrink-0 text-fg-secondary" />
          <span className="min-w-0 truncate font-code text-body-md text-fg" title={contact.email}>
            {contact.email}
          </span>
          <CopyButton value={contact.email} iconOnly label={`Copy ${contact.email}`} size="sm" variant="tertiary" className="ms-auto shrink-0" />
        </div>
        <p className="text-body-sm text-pretty text-fg-tertiary">{contact.include}</p>
        <div className="mt-auto">
          <LinkButton href={mailto(contact)} variant="primary" leadingIcon={MailIcon}>
            Email {contact.title.toLowerCase()}
          </LinkButton>
        </div>
      </CardPanel>
    </Card>
  );
}

export function HelpPage() {
  return (
    <Page className="gap-16 py-10 sm:gap-20 sm:py-14">
      <PageHeader crumbs={[{ label: "Help" }]} title="Help and contact" lead="Answers on setup, code, theming, layout, AI agents and licences, and an email address when you'd rather ask a person.">
        <div className="flex">
          <LinkButton href="/docs" variant="secondary" size="small" leadingIcon={BookOpenIcon}>
            Read the docs
          </LinkButton>
        </div>
      </PageHeader>

      <section aria-labelledby="contact" className="flex flex-col gap-8">
        <SectionHeading id="contact" title="Write to us" description="Email only, so every answer stays in one thread. We reply within two working days." />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {HELP_CONTACTS.map((contact) => (
            <ContactCard key={contact.id} contact={contact} />
          ))}
        </div>
      </section>

      <section aria-labelledby="questions" className="flex flex-col gap-8">
        <SectionHeading id="questions" title="Have any questions? Get your answers here." description="Pick a topic. Every answer links to the page with the full detail." />
        <Tabs defaultSelectedKey={HELP_TOPICS[0]!.id}>
          {/* Eight topics are wider than a phone: the strip scrolls sideways instead of wrapping. */}
          <div className="scrollbar-none -mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            <div className="w-max min-w-full">
              <TabList aria-label="Question topics">
                {HELP_TOPICS.map((topic) => (
                  <Tab key={topic.id} id={topic.id} count={topic.items.length}>
                    {topic.title}
                  </Tab>
                ))}
              </TabList>
            </div>
          </div>
          {HELP_TOPICS.map((topic) => (
            // A new topic cross-fades in.
            <TabPanel key={topic.id} id={topic.id} className="animate-reveal">
              {/* The tab already names the topic, so the card holds only the questions. */}
              <Card variant="framed">
                <CardPanel className="px-5">
                  <Accordion className="border-t-0 [&>*:last-child]:border-b-0">
                    {topic.items.map((item) => (
                      <AccordionItem key={item.question} id={item.question} title={item.question}>
                        <Markdown source={item.answer} />
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardPanel>
              </Card>
            </TabPanel>
          ))}
        </Tabs>
      </section>
    </Page>
  );
}
