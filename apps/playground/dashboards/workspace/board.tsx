import { useMemo, useState } from "react";
import { PlusIcon, Button, Chip, DescriptionItem, DescriptionList, Dialog, Drawer, Input, KanbanBoard, Modal, Select, SelectItem, Textarea, moveCards, toast } from "@agenticuix/react";
import type { KanbanCard, KanbanColumn, Priority } from "@agenticuix/react";
import { PageActions } from "./kit";

/* The project board: cards in five stages, dragged between them by pointer or keyboard. */

const COLUMNS: KanbanColumn[] = [
  { id: "backlog", title: "Backlog" },
  { id: "todo", title: "To do" },
  { id: "doing", title: "In progress" },
  { id: "review", title: "Review" },
  { id: "done", title: "Done" },
];
const AREAS = { Website: "blue", "Mobile app": "purple", Onboarding: "lime", Billing: "orange" } as const;
type Area = keyof typeof AREAS;
const PEOPLE = [
  { name: "Elio Okoye", initials: "EO" },
  { name: "Ines Sato", initials: "IS" },
  { name: "Tobias Haddad", initials: "TH" },
  { name: "Sana Weber", initials: "SW" },
];
const PRIORITY_LABEL: Record<Priority, string> = { low: "Low", medium: "Medium", high: "High", urgent: "Urgent" };

type Seed = [column: string, title: string, area: Area, priority: Priority, owner: number, comments: number, since: string];
const SEEDS: Seed[] = [
  ["backlog", "Explore approval steps for handoffs", "Onboarding", "low", 0, 2, "Since 14 Nov"],
  ["backlog", "Add saved views for each project team", "Website", "low", 1, 0, "Since 13 Nov"],
  ["backlog", "Record an audit trail for changes to a plan", "Billing", "medium", 2, 4, "Since 12 Nov"],
  ["todo", "Define tokens for raised surfaces", "Website", "high", 3, 1, "Since 12 Nov"],
  ["todo", "Add keyboard moves to the plan picker", "Billing", "low", 1, 0, "Since 11 Nov"],
  ["todo", "Return rolling limits with reset times", "Mobile app", "low", 0, 3, "Since 10 Nov"],
  ["doing", "Animate grouped tasks as they arrive", "Mobile app", "medium", 2, 6, "Since 6 Nov"],
  ["doing", "Tune chart contrast on dark cards", "Website", "urgent", 3, 2, "Since 5 Nov"],
  ["review", "Polish the move between setup questions", "Onboarding", "low", 1, 1, "Since 7 Nov"],
  ["done", "Ship overlapping avatars for cards", "Website", "low", 0, 0, "Done 6 Nov"],
  ["done", "Keep the first screens aligned while zooming", "Mobile app", "medium", 2, 5, "Done 5 Nov"],
  ["done", "Check template parts during the build", "Website", "low", 3, 0, "Done 4 Nov"],
  ["done", "Write down the calm-motion rules for blocks", "Onboarding", "low", 1, 2, "Done 3 Nov"],
];
type Card = KanbanCard & { area: Area; since: string };
const START: Card[] = SEEDS.map(([column, title, area, priority, owner, comments, since], i) => ({
  id: `t${i}`,
  column,
  title,
  ref: `CDR-${148 - i * 3}`,
  tag: { label: area, tone: AREAS[area] },
  assignee: PEOPLE[owner],
  comments,
  priority,
  area,
  since,
}));

function TicketForm({ onClose, onAdd }: { onClose: () => void; onAdd: (card: Pick<Card, "title" | "area" | "priority">) => void }) {
  const [title, setTitle] = useState("");
  const [area, setArea] = useState<Area>("Website");
  const [priority, setPriority] = useState<Priority>("medium");
  const [tried, setTried] = useState(false);
  const clean = title.trim();
  const submit = () => {
    setTried(true);
    if (!clean) return;
    onAdd({ title: clean, area, priority });
    onClose();
  };
  return (
    <Dialog
      title="New ticket"
      description="It lands at the end of Backlog."
      footer={
        <>
          <Button variant="secondary" onPress={onClose}>Cancel</Button>
          <Button variant="primary" onPress={submit}>Add ticket</Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Input label="Title" placeholder="What needs doing?" value={title} onChange={setTitle} isInvalid={tried && !clean} hint={tried && !clean ? "Enter a title." : undefined} autoFocus />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Project" selectedKey={area} onSelectionChange={(k) => k && setArea(String(k) as Area)}>
            {Object.keys(AREAS).map((a) => <SelectItem key={a} id={a}>{a}</SelectItem>)}
          </Select>
          <Select label="Priority" selectedKey={priority} onSelectionChange={(k) => k && setPriority(String(k) as Priority)}>
            {(Object.keys(PRIORITY_LABEL) as Priority[]).map((p) => <SelectItem key={p} id={p}>{PRIORITY_LABEL[p]}</SelectItem>)}
          </Select>
        </div>
        <Textarea label="Notes" isOptional rows={3} placeholder="Anything the owner should know" />
      </div>
    </Dialog>
  );
}

export function Board() {
  const [cards, setCards] = useState<Card[]>(START);
  const [area, setArea] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const shown = useMemo(() => (area === "all" ? cards : cards.filter((c) => c.area === area)), [cards, area]);
  const card = cards.find((c) => c.id === open);
  return (
    <>
      <PageActions>
        <Select aria-label="Project" className="w-40" selectedKey={area} onSelectionChange={(k) => k && setArea(String(k))}>
          <SelectItem id="all">All projects</SelectItem>
          {Object.keys(AREAS).map((a) => <SelectItem key={a} id={a}>{a}</SelectItem>)}
        </Select>
        <Button variant="primary" leadingIcon={PlusIcon} onPress={() => setAdding(true)}>New ticket</Button>
      </PageActions>
      <KanbanBoard
        columns={COLUMNS}
        cards={shown}
        selectedId={open ?? undefined}
        onOpen={setOpen}
        onMove={(move) => {
          setCards((list) => moveCards(list, move) as Card[]);
          const to = COLUMNS.find((c) => c.id === move.column)?.title;
          if (move.ids.length === 1 && cards.find((c) => c.id === move.ids[0])?.column !== move.column) toast.success(`Moved to ${to}`);
        }}
        className="min-h-96 flex-1"
      />
      <Drawer placement="end" size="sm" isOpen={!!card} onOpenChange={(o) => !o && setOpen(null)}>
        {card && (
          <Dialog
            title={card.title}
            description={card.ref}
            footer={({ close }) => (
              <>
                <Button variant="secondary" onPress={close}>Close</Button>
                <Button
                  variant="primary"
                  isDisabled={card.column === "done"}
                  onPress={() => {
                    setCards((list) => list.map((c) => (c.id === card.id ? { ...c, column: "done" } : c)));
                    toast.success("Marked as done");
                    close();
                  }}
                >
                  Mark as done
                </Button>
              </>
            )}
          >
            <DescriptionList layout="stacked">
              <DescriptionItem term="Stage">{COLUMNS.find((c) => c.id === card.column)?.title}</DescriptionItem>
              <DescriptionItem term="Project"><Chip variant="compact" color={AREAS[card.area]}>{card.area}</Chip></DescriptionItem>
              <DescriptionItem term="Priority">{PRIORITY_LABEL[card.priority ?? "low"]}</DescriptionItem>
              <DescriptionItem term="Owner">{card.assignee?.name ?? "No one yet"}</DescriptionItem>
              <DescriptionItem term="Comments">{card.comments ?? 0}</DescriptionItem>
              <DescriptionItem term="Timeline">{card.since}</DescriptionItem>
            </DescriptionList>
          </Dialog>
        )}
      </Drawer>
      <Modal size="md" isOpen={adding} onOpenChange={setAdding}>
        <TicketForm
          onClose={() => setAdding(false)}
          onAdd={(c) => {
            setCards((list) => [...list, { id: `n${list.length}`, column: "backlog", ref: `CDR-${151 + list.length}`, tag: { label: c.area, tone: AREAS[c.area] }, assignee: PEOPLE[0], comments: 0, since: "Since today", ...c }]);
            toast.success(`Ticket added to Backlog: ${c.title}`);
          }}
        />
      </Modal>
    </>
  );
}
