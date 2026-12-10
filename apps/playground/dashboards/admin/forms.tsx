import { useId, useState } from "react";
import type { ReactNode } from "react";
import { CalendarDate, Time } from "@internationalized/date";
import {
  AtIcon, BuildingIcon, GlobeIcon, LinkIcon, MailIcon, MessageIcon, PhoneIcon, SearchIcon, UserIcon,
  Button, Checkbox, CheckboxCard, CheckboxGroup, ColorPicker, ComboBox, ComboBoxItem, CopyButton, DateField, FileUpload, Form, Input, InputOtp, MultiSelect, NumberField,
  PasswordField, PhoneField, Radio, RadioCard, RadioGroup, RangeSlider, SearchField, Select, SelectItem, Slider, Switch, SwitchCard, Textarea, TimePicker, toast,
} from "@agenticuix/react";
import { Columns, Group } from "./parts";

const pause = (ms: number) => new Promise((done) => window.setTimeout(done, ms));
const CITIES = [
  { id: "mumbai", label: "Mumbai", description: "India" },
  { id: "toronto", label: "Toronto", description: "Canada" },
  { id: "berlin", label: "Berlin", description: "Germany" },
  { id: "osaka", label: "Osaka", description: "Japan" },
  { id: "nairobi", label: "Nairobi", description: "Kenya" },
  { id: "recife", label: "Recife", description: "Brazil" },
];
const GRID = "grid gap-x-4 gap-y-5 p-4 sm:grid-cols-2";

/* ---------------------------------------------------------- basic inputs */

export function BasicInputsPage() {
  const [color, setColor] = useState("#2745F5"); // reuse-ok: a colour value the reader edits, not a style
  return (
    <div className="flex flex-col gap-4">
      <Group title="Text fields" description="A label above, the field, and one line of help below.">
        <div className={GRID}>
          <Input label="Full name" placeholder="Your name" />
          <Input label="Email" type="email" placeholder="you@company.example" leadingIcon={MailIcon} hint="Used for receipts only." />
          <Input label="Website" placeholder="fennel.example" isOptional />
          <Input label="Order number" defaultValue="48-21" isInvalid hint="Use digits only, such as 4821." />
          <Input label="Read only" defaultValue="FG-1040" isReadOnly />
          <Input label="Disabled" defaultValue="Not available" isDisabled />
        </div>
      </Group>
      <Columns>
        <Group title="Sizes" description="Medium is the default. Small fits toolbars and dense forms.">
          <div className="flex flex-col gap-5 p-4">
            <Input label="Medium" placeholder="Medium field" />
            <Input label="Small" size="sm" placeholder="Small field" />
            <Select label="Small select" size="sm" defaultSelectedKey="week">
              <SelectItem id="day">Today</SelectItem>
              <SelectItem id="week">This week</SelectItem>
              <SelectItem id="month">This month</SelectItem>
            </Select>
          </div>
        </Group>
        <Group title="Choosing from a list" description="One value, one value with search, or several.">
          <div className="flex flex-col gap-5 p-4">
            <Select label="City" isSearchable searchPlaceholder="Search cities" defaultSelectedKey="mumbai">
              {CITIES.map((c) => <SelectItem key={c.id} id={c.id}>{c.label}</SelectItem>)}
            </Select>
            <ComboBox label="Ship from" placeholder="Type a city" defaultItems={CITIES}>
              {(c) => <ComboBoxItem id={c.id} description={c.description}>{c.label}</ComboBoxItem>}
            </ComboBox>
            <MultiSelect label="Deliver to" items={CITIES} defaultSelectedKeys={["mumbai", "berlin"]} />
          </div>
        </Group>
      </Columns>
      <Columns>
        <Group title="Checkboxes and radios" description="Checkboxes for any number of choices, radios for exactly one.">
          <div className="grid gap-6 p-4 sm:grid-cols-2">
            <CheckboxGroup label="Tell me about" defaultValue={["orders", "stock"]}>
              <Checkbox value="orders">New orders</Checkbox>
              <Checkbox value="stock">Low stock</Checkbox>
              <Checkbox value="news">Product news</Checkbox>
              <Checkbox value="locked" isDisabled>Billing, always on</Checkbox>
            </CheckboxGroup>
            <div className="flex flex-col gap-2">
              <span id="ship-speed" className="text-body-md-strong text-fg-secondary">Delivery speed</span>
              <RadioGroup aria-labelledby="ship-speed" defaultValue="standard">
                <Radio value="standard">Standard, 3 to 5 days</Radio>
                <Radio value="fast">Fast, next day</Radio>
                <Radio value="pickup">Pick up in store</Radio>
              </RadioGroup>
            </div>
            <CheckboxCard title="Gift wrap" description="Paper, ribbon and a card." defaultSelected className="self-start" />
            <RadioGroup aria-label="Plan" defaultValue="team">
              <RadioCard value="solo" title="Solo" description="For one person." />
              <RadioCard value="team" title="Team" description="Shared roles and reports." />
            </RadioGroup>
          </div>
        </Group>
        <Group title="Switches and sliders" description="A switch acts at once. A slider picks a value or a range.">
          <div className="flex flex-col gap-6 p-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Switch size="sm" defaultSelected>Small</Switch>
              <Switch defaultSelected>Medium</Switch>
              <Switch size="lg">Large</Switch>
              <Switch isDisabled>Disabled</Switch>
            </div>
            <SwitchCard title="Auto-reorder" description="Order again when stock drops under ten." defaultSelected />
            <Slider label="Discount" defaultValue={15} maxValue={50} formatValue={(v) => `${v}%`} />
            <RangeSlider label="Price range" defaultValue={[20, 80]} formatValue={(v) => `$${v}`} />
          </div>
        </Group>
      </Columns>
      <Group title="Typed fields" description="Each kind of value has a field that knows its shape.">
        <div className="grid gap-x-4 gap-y-5 p-4 sm:grid-cols-2 lg:grid-cols-3">
          <SearchField label="Search" placeholder="Search products" />
          <NumberField label="Quantity" defaultValue={2} minValue={1} maxValue={99} />
          <NumberField label="Price" defaultValue={48} step={0.5} minValue={0} formatOptions={{ style: "currency", currency: "USD" }} />
          <PasswordField label="Password" placeholder="At least 8 characters" showStrength />
          <PhoneField label="Phone" defaultCountry="IN" />
          <DateField label="Delivery date" defaultValue={new CalendarDate(2026, 12, 18)} />
          <TimePicker label="Pick-up time" defaultValue={new Time(10, 30)} interval={30} />
          <ColorPicker label="Label colour" value={color} onChange={(c) => setColor(c.toString("hex"))} />
          <InputOtp length={6} label="One-time code" hint="Six digits from your authenticator." />
        </div>
      </Group>
      <Columns>
        <Group title="Longer text" description="Grows with the text, and counts down to the limit.">
          <div className="p-4"><Textarea label="Note for the courier" placeholder="Gate code, landmark, a safe place" autoResize maxLength={160} showCount /></div>
        </Group>
        <Group title="File upload" description="Drop a file or browse for one. It checks the type and the size.">
          <div className="p-4"><FileUpload className="w-full" onUploadComplete={(file) => toast.success(`${file.name} is ready. This is a sample, so it was not sent anywhere.`)} /></div>
        </Group>
      </Columns>
    </div>
  );
}

/* ---------------------------------------------------------- input groups */

export function InputGroupsPage() {
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <Columns>
        <Group title="A fixed part before the value" description="The part that never changes sits in the field, so only the rest is typed.">
          <div className="flex flex-col gap-5 p-4">
            <Input label="Shop address" leadingAddon="https://" placeholder="fennel.example" />
            <Input label="Handle" leadingAddon="@" placeholder="fennelgoods" />
            <NumberField label="Amount" defaultValue={120} minValue={0} formatOptions={{ style: "currency", currency: "USD" }} />
          </div>
        </Group>
        <Group title="With an icon" description="An icon names the kind of value at a glance.">
          <div className="flex flex-col gap-5 p-4">
            <Input label="Email" type="email" leadingIcon={MailIcon} placeholder="you@company.example" />
            <Input label="Phone" type="tel" leadingIcon={PhoneIcon} placeholder="98200 12345" />
            <Input label="Link" type="url" leadingIcon={LinkIcon} trailingIcon={GlobeIcon} placeholder="https://" />
          </div>
        </Group>
      </Columns>
      <Columns>
        <Group title="A field with its action" description="The button that acts on the value sits right beside it.">
          <div className="flex flex-col gap-5 p-4">
            <Form
              className="flex flex-row flex-wrap items-end gap-2"
              onSubmit={async (event) => {
                event.preventDefault();
                setBusy(true);
                await pause(800);
                setBusy(false);
                toast.success("Subscribed. This is a sample, so no email is sent.");
              }}
            >
              <Input name="email" type="email" label="Newsletter" placeholder="you@company.example" className="min-w-0 flex-1 basis-48" isRequired />
              <Button type="submit" variant="primary" isPending={busy}>Subscribe</Button>
            </Form>
            <div className="flex flex-wrap items-end gap-2">
              <SearchField label="Find an order" placeholder="Order number or name" className="min-w-0 flex-1 basis-48" />
              <Button variant="secondary" leadingIcon={SearchIcon} onPress={() => toast.info("Search is on the Tables page")}>Search</Button>
            </div>
            <div className="flex flex-wrap items-end gap-2">
              <Input label="Invite link" defaultValue="https://fennel.example/join/4821" isReadOnly className="min-w-0 flex-1 basis-48" />
              <CopyButton variant="secondary" size="md" label="Copy" copiedLabel="Copied" value="https://fennel.example/join/4821" />
            </div>
          </div>
        </Group>
        <Group title="Two fields that belong together" description="A unit beside its number, or a range from one value to another.">
          <div className="flex flex-col gap-5 p-4">
            <div className="flex flex-wrap items-end gap-2">
              <NumberField label="Weight" defaultValue={1.2} step={0.1} minValue={0} className="min-w-0 flex-1 basis-32" />
              <Select aria-label="Unit of weight" defaultSelectedKey="kg" className="w-28">
                <SelectItem id="kg">kg</SelectItem>
                <SelectItem id="g">g</SelectItem>
                <SelectItem id="lb">lb</SelectItem>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <NumberField label="Lowest price" defaultValue={10} minValue={0} formatOptions={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />
              <NumberField label="Highest price" defaultValue={250} minValue={0} formatOptions={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Input label="First name" placeholder="Mira" />
              <Input label="Last name" placeholder="Solanki" />
            </div>
          </div>
        </Group>
      </Columns>
    </div>
  );
}

/* ---------------------------------------------------------- form layouts */

function useSend() {
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);
  const send = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    await pause(900);
    setBusy(false);
    setVersion((v) => v + 1);
    toast.success("Message sent. This is a sample, so nothing was stored.");
  };
  return { busy, version, send };
}

function VerticalForm({ icons }: { icons?: boolean }) {
  const { busy, version, send } = useSend();
  return (
    <Group title={icons ? "With icons" : "Basic"} description={icons ? "The same form, with an icon in each field." : "Labels above the fields: the quickest layout to read and fill."}>
      <Form key={version} className="flex flex-col gap-5 p-4" onSubmit={send}>
        <Input name="name" label="Full name" placeholder="Your name" leadingIcon={icons ? UserIcon : undefined} autoComplete="name" isRequired />
        <Input name="company" label="Company" placeholder="Fennel Goods" leadingIcon={icons ? BuildingIcon : undefined} isOptional />
        <Input name="email" type="email" label="Email" placeholder="you@company.example" leadingIcon={icons ? MailIcon : undefined} hint="We reply to this address." autoComplete="email" isRequired />
        {icons ? <Input name="phone" type="tel" label="Phone" placeholder="98200 12345" leadingIcon={PhoneIcon} isOptional /> : <PhoneField name="phone" label="Phone" defaultCountry="IN" />}
        <Textarea name="message" label="Message" placeholder="How can we help?" rows={3} isRequired />
        <div><Button type="submit" variant="primary" leadingIcon={icons ? MessageIcon : undefined} isPending={busy}>Send</Button></div>
      </Form>
    </Group>
  );
}

function Line({ label, children }: { label: string; children: (labelId: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="grid items-start gap-x-4 gap-y-1.5 sm:grid-cols-4">
      <span id={id} className="text-body-md-strong text-fg-secondary sm:pt-2.5">{label}</span>
      <div className="min-w-0 sm:col-span-3">{children(id)}</div>
    </div>
  );
}

function HorizontalForm({ icons }: { icons?: boolean }) {
  const { busy, version, send } = useSend();
  return (
    <Group title={icons ? "With icons" : "Basic"} description={icons ? "The same form, with an icon in each field." : "Labels beside the fields: suits wide screens and short forms."}>
      <Form key={version} className="flex flex-col gap-5 p-4" onSubmit={send}>
        <Line label="Full name">{(id) => <Input name="name" aria-labelledby={id} placeholder="Your name" leadingIcon={icons ? UserIcon : undefined} autoComplete="name" isRequired />}</Line>
        <Line label="Company">{(id) => <Input name="company" aria-labelledby={id} placeholder="Fennel Goods" leadingIcon={icons ? BuildingIcon : undefined} />}</Line>
        <Line label="Email">{(id) => <Input name="email" type="email" aria-labelledby={id} placeholder="you@company.example" leadingIcon={icons ? MailIcon : undefined} hint="We reply to this address." autoComplete="email" isRequired />}</Line>
        <Line label="Handle">{(id) => <Input name="handle" aria-labelledby={id} placeholder="fennelgoods" leadingIcon={icons ? AtIcon : undefined} leadingAddon={icons ? undefined : "@"} />}</Line>
        <Line label="Message">{(id) => <Textarea name="message" aria-labelledby={id} placeholder="How can we help?" rows={3} isRequired />}</Line>
        <div className="grid gap-x-4 sm:grid-cols-4">
          <div className="sm:col-span-3 sm:col-start-2"><Button type="submit" variant="primary" leadingIcon={icons ? MessageIcon : undefined} isPending={busy}>Send</Button></div>
        </div>
      </Form>
    </Group>
  );
}

export function VerticalFormPage() {
  return <Columns><VerticalForm /><VerticalForm icons /></Columns>;
}

export function HorizontalFormPage() {
  return <Columns><HorizontalForm /><HorizontalForm icons /></Columns>;
}
