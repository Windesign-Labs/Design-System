import { FACT_ICONS } from "./chat-widgets";
import type { Compared, Detail, Place, PlacesProps } from "./chat-widgets";
import type { ViewId } from "./data";

/* What each sample chat holds: the question, the answer, and what the answer shows.
   Alderwick is a made-up town; every place, street, rating and price is invented. */

const place = (id: string, name: string, kind: string, rating: number, reviews: number, address: string, x: number, y: number, extra: Partial<Place> = {}): Place => ({ id, name, kind, rating, reviews, address, x, y, ...extra });

const DINNER: Place[] = [
  place("ember", "Ember & Oak", "Wood-fired grill", 4.8, 412, "14 Tanner's Row, Old town", 28, 38, { tags: ["Open Sunday", "Private room", "Step-free"] }),
  place("saltmarsh", "Saltmarsh Grill", "Seafood", 4.7, 388, "3 Harbour Walk, Quayside", 72, 52, { tags: ["Open Sunday", "Outdoor seating", "Step-free"] }),
  place("copper", "The Copper Pan", "Bistro", 4.6, 296, "27 Wren Street, Old town", 40, 24, { tags: ["Vegetarian menu", "Private room"] }),
  place("juniper", "Juniper Table", "Seasonal small plates", 4.6, 241, "8 Lantern Yard, Old town", 20, 52, { tags: ["Open Sunday", "Vegetarian menu", "Step-free"] }),
  place("lowtide", "Low Tide Kitchen", "Fish and chips", 4.4, 530, "41 Quay Road, Quayside", 84, 36, { tags: ["Open Sunday", "Outdoor seating"] }),
  place("fig", "Fig & Fennel", "Vegetarian", 4.7, 207, "5 Mill Lane, Northbank", 56, 14, { tags: ["Open Sunday", "Vegetarian menu", "Step-free", "Outdoor seating"] }),
  place("brindle", "Brindle House", "Sunday roasts", 4.5, 344, "19 Brindle Street, Old town", 44, 44, { tags: ["Open Sunday", "Private room", "Step-free"] }),
  place("pickle", "The Pickled Pear", "Wine bar and plates", 4.3, 178, "2 Ropewalk, Quayside", 62, 62, { tags: ["Vegetarian menu", "Outdoor seating"] }),
  place("alder", "Alder Room", "Tasting menu", 4.9, 126, "33 Alder Road, Northbank", 70, 20, { tags: ["Private room", "Step-free"] }),
  place("noodle", "Nine Bowls", "Noodle bar", 4.4, 462, "11 Fenwick Square, Old town", 34, 60, { tags: ["Open Sunday", "Vegetarian menu"] }),
  place("lakehouse", "Lakehouse Hall", "Lakeside dining room", 4.6, 219, "Lakeside Drive, The lake", 16, 70, { tags: ["Open Sunday", "Private room", "Outdoor seating", "Step-free"] }),
  place("market", "Market Street Oven", "Pizza", 4.5, 615, "60 Wren Street, Old town", 48, 30, { tags: ["Open Sunday", "Vegetarian menu", "Outdoor seating"] }),
  place("heron", "The Heron", "Pub kitchen", 4.2, 281, "7 Northbank Terrace, Northbank", 86, 12, { tags: ["Open Sunday", "Outdoor seating", "Step-free"] }),
];
const pick = (ids: string[], notes: Record<string, Partial<Place>> = {}) => ids.map((id) => ({ ...DINNER.find((p) => p.id === id)!, ...notes[id] }));

const VENUES: Place[] = [
  place("v1", "Lakehouse Hall", "Hall for 80, on the water", 4.6, 219, "Lakeside Drive, The lake", 18, 70, { note: "Free on both dates, $1,900 a day" }),
  place("v2", "The Boat Shed", "Workshop space for 40", 4.7, 96, "Jetty Lane, The lake", 30, 84, { note: "Free on the 18th only, $1,200 a day" }),
  place("v3", "Reedbank Barn", "Barn with a garden", 4.5, 143, "Reedbank Road, The lake", 8, 58, { note: "Free on both dates, $1,450 a day" }),
  place("v4", "Glasshouse at the Park", "Bright room for 60", 4.4, 188, "Park Row, Old town", 22, 42, { note: "Free on the 19th only, $1,600 a day" }),
  place("v5", "The Old Sail Loft", "Loft with a kitchen", 4.8, 74, "9 Harbour Walk, Quayside", 66, 56, { note: "Free on both dates, $2,100 a day" }),
];
const HOTELS: Place[] = [
  place("h1", "The Heron Inn", "Inn, 22 rooms", 4.5, 310, "7 Northbank Terrace, Northbank", 84, 14, { pin: "$128", note: "$128 a night, breakfast included" }),
  place("h2", "Quay House", "Hotel, 48 rooms", 4.6, 524, "12 Quay Road, Quayside", 74, 40, { pin: "$164", note: "$164 a night, 12 rooms free" }),
  place("h3", "Lantern Yard Rooms", "Guest house, 9 rooms", 4.8, 147, "4 Lantern Yard, Old town", 24, 50, { pin: "$142", note: "$142 a night, whole house free" }),
  place("h4", "Lakeside Lodge", "Lodge, 30 rooms", 4.4, 402, "Lakeside Drive, The lake", 14, 72, { pin: "$119", note: "$119 a night, 5 minutes from the hall" }),
  place("h5", "The Mill", "Hotel, 36 rooms", 4.3, 268, "20 Mill Lane, Northbank", 54, 16, { pin: "$136", note: "$136 a night, free parking" }),
];
const FILMS: Place[] = [
  place("f1", "The Lantern Picturehouse", "Two screens, a bar", 4.8, 356, "1 Lantern Yard, Old town", 26, 46, { note: "Tonight at 18:40 and 20:15" }),
  place("f2", "Quayside Screen", "Five screens", 4.3, 612, "30 Quay Road, Quayside", 78, 46, { note: "Tonight at 19:00 and 21:30" }),
  place("f3", "The Roxwell", "One screen, classics", 4.7, 189, "52 Wren Street, Old town", 44, 28, { note: "Tonight at 19:30" }),
  place("f4", "Northbank Open Air", "Outdoor screen", 4.5, 97, "Mill Lane Green, Northbank", 60, 10, { note: "Tonight at 21:00, bring a coat" }),
];
const SATURDAY: Place[] = [
  place("s1", "Reedbank Boardwalk", "Walk, 3 km loop", 4.7, 208, "Reedbank Road, The lake", 10, 62, { note: "Quietest before 10:00" }),
  place("s2", "Alderwick Print Room", "Small museum", 4.6, 132, "16 Wren Street, Old town", 36, 22, { note: "Open 10:00 to 16:00, free" }),
  place("s3", "The Walled Garden", "Garden and tea room", 4.8, 174, "Park Row, Old town", 18, 40, { note: "Open 09:00 to 17:00" }),
  place("s4", "Rowboats at the Jetty", "Boat hire", 4.4, 88, "Jetty Lane, The lake", 28, 82, { note: "$14 an hour, no booking" }),
  place("s5", "Ropewalk Makers' Market", "Market, 30 stalls", 4.5, 251, "Ropewalk, Quayside", 64, 60, { note: "Saturdays 09:00 to 14:00" }),
  place("s6", "Northbank Viewpoint", "Hill walk", 4.6, 119, "Top of Alder Road, Northbank", 72, 8, { note: "25 minutes up, clear by noon" }),
];
const OFFICES: Place[] = [
  place("o1", "Tanner's Yard, floor 2", "14 desks, 2 rooms", 4.5, 18, "14 Tanner's Row, Old town", 30, 36, { pin: "$4.2k", note: "$4,200 a month, 4 minutes to the station" }),
  place("o2", "The Sail Works", "20 desks, 3 rooms", 4.7, 26, "6 Harbour Walk, Quayside", 70, 54, { pin: "$5.8k", note: "$5,800 a month, 9 minutes to the station" }),
  place("o3", "Wren Street Studios", "10 desks, 1 room", 4.3, 31, "44 Wren Street, Old town", 46, 26, { pin: "$3.1k", note: "$3,100 a month, 2 minutes to the station" }),
  place("o4", "Mill Lane Works", "16 desks, 2 rooms", 4.6, 12, "18 Mill Lane, Northbank", 56, 12, { pin: "$4.6k", note: "$4,600 a month, 7 minutes to the station" }),
  place("o5", "Fenwick House", "24 desks, 4 rooms", 4.4, 22, "3 Fenwick Square, Old town", 36, 58, { pin: "$6.4k", note: "$6,400 a month, 6 minutes to the station" }),
];
const GYMS: Place[] = [
  place("g1", "Ironworks Gym", "Weights and classes", 4.6, 418, "22 Quay Road, Quayside", 80, 38, { pin: "$12", note: "Day pass $12, open 06:00 to 22:00" }),
  place("g2", "The Climbing Shed", "Bouldering", 4.8, 263, "Jetty Lane, The lake", 26, 80, { pin: "$15", note: "Day pass $15, shoes included" }),
  place("g3", "Old Town Baths", "Pool and sauna", 4.5, 507, "9 Fenwick Square, Old town", 34, 56, { pin: "$9", note: "Day pass $9, lanes until 21:00" }),
  place("g4", "Northbank Studio", "Yoga and pilates", 4.7, 151, "12 Alder Road, Northbank", 68, 18, { pin: "$14", note: "Drop-in class $14" }),
];

const COMPARE: Compared[] = [
  { place: DINNER[0]!, pick: true, price: "$48", hours: "17:00 to 23:00", days: "Tuesday to Sunday", area: "Old town", known: "Whole fish over the fire and a long shared table.", say: "Book the back room; the kitchen will pace a set menu for a group.", badges: { rating: "Best rated" } },
  { place: DINNER[1]!, price: "$42", hours: "12:00 to 22:00", days: "Every day", area: "Quayside", known: "Oysters, grilled catch of the day, a view of the boats.", say: "Loud by nine. Ask for the terrace if the evening is dry.", badges: { hours: "Open longest" } },
  { place: DINNER[2]!, price: "$36", hours: "18:00 to 22:30", days: "Wednesday to Saturday", area: "Old town", known: "A short menu that changes weekly and a good cellar.", say: "Small rooms, so a party of twelve fills the upstairs.", badges: { price: "Lowest price" } },
];
const SINGLE: Detail = {
  place: DINNER[8]!,
  about: "A quiet dining room above Alder Road with eight tables and one seating at lunch. The set menu runs to five courses and takes about ninety minutes, which fits the gap between the two board sessions.",
  facts: [
    { icon: FACT_ICONS.hours, top: "12:30 to 14:30", note: "Lunch, Tuesday to Friday" },
    { icon: FACT_ICONS.price, top: "$64", note: "Set lunch per person" },
    { icon: FACT_ICONS.menu, top: "5 courses", note: "Vegetarian on request" },
    { icon: FACT_ICONS.walk, top: "6 minutes", note: "On foot from the office" },
  ],
  why: [
    { text: "Tables are far enough apart to talk about numbers without the next table joining in.", source: "From 38 reviews that mention business lunches" },
    { text: "The kitchen keeps to time. Every review that mentions a schedule says they were out within ninety minutes.", source: "From 21 reviews that mention timing" },
  ],
  others: [DINNER[2]!, DINNER[5]!, DINNER[3]!],
};

export type Panel =
  | { kind: "code"; files: { name: string; language?: string; code: string }[]; branch: string; context: number }
  | { kind: "gallery"; prompts: string[]; styles: { name: string; note: string }[] };
export type Widget =
  | ({ kind: "places" } & PlacesProps)
  | { kind: "compare"; label: string; items: Compared[] }
  | { kind: "single"; detail: Detail }
  | { kind: "image"; prompt: string };
export type ChatSpec = { ask: string; answer: string; widget?: Widget; after?: string; follow: string[]; reply: string; panel?: Panel };

const HERO = `import { Button } from "@agenticuix/react";

export function Hero() {
  return (
    <section className="flex flex-col items-center gap-6 py-24 text-center">
      <h1 className="text-display-lg text-fg">Plan the week. Ship the work.</h1>
      <p className="max-w-xl text-body-lg text-fg-secondary">
        One place for your team's projects, numbers and conversations.
      </p>
      <div className="flex gap-3">
        <Button>Start free</Button>
        <Button variant="secondary">See a demo</Button>
      </div>
    </section>
  );
}`;
const COPY = `{
  "hero": {
    "title": "Plan the week. Ship the work.",
    "body": "One place for your team's projects, numbers and conversations.",
    "primary": "Start free",
    "secondary": "See a demo"
  },
  "proof": {
    "title": "Teams ship a day sooner each week",
    "source": "Sample figure for this demo"
  }
}`;
const PRICING = `import { Badge, Button, Card } from "@agenticuix/react";
import { PLANS } from "./plans";

export function Pricing() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {PLANS.map((plan) => (
        <Card key={plan.id} className="flex flex-col gap-4 p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-title-sm-strong text-fg">{plan.name}</h3>
            {plan.popular && <Badge color="primary">Most popular</Badge>}
          </div>
          <p className="text-display-sm tabular-nums text-fg">\${plan.price}</p>
          <ul className="flex flex-col gap-2 text-body-sm text-fg-secondary">
            {plan.includes.map((line) => <li key={line}>{line}</li>)}
          </ul>
          <Button variant={plan.popular ? "primary" : "secondary"}>Choose {plan.name}</Button>
        </Card>
      ))}
    </div>
  );
}`;
const PLANS = `export const PLANS = [
  { id: "starter", name: "Starter", price: 0, includes: ["3 projects", "2 seats", "Community help"] },
  { id: "team", name: "Team", price: 24, popular: true, includes: ["Unlimited projects", "20 seats", "Automations"] },
  { id: "scale", name: "Scale", price: 60, includes: ["Everything in Team", "Single sign-on", "A named contact"] },
];`;

const NEARBY = "This is a sample chat, so I can't look up anything new. In a real workspace I would search again with that in mind and redraw the map and the list.";

export const CHATS: Partial<Record<ViewId, ChatSpec>> = {
  "chat-copy": {
    ask: "Tighten the hero on the landing page. Keep the headline under eight words and say what the product does in one line.",
    answer: "Done. I cut the headline from fourteen words to six and moved the detail into the line below it.\n\n- **Headline:** Plan the week. Ship the work.\n- **Body:** one sentence, no adjectives.\n- **Buttons:** the main one says what happens next, the second offers a look first.\n\nThe words live in `copy.json`, so the marketing team can change them without touching the component. Both files are open in the panel.",
    follow: ["Give me two more headlines", "Make the body shorter", "Write the meta description"],
    reply: "This is a sample chat, so I can't change the files. In a real workspace I would edit `hero.tsx`, show the diff in the panel and wait for you to accept it.",
    panel: { kind: "code", branch: "launch/landing-copy", context: 38, files: [{ name: "hero.tsx", language: "tsx", code: HERO }, { name: "copy.json", language: "json", code: COPY }] },
  },
  "chat-hero": {
    ask: "Four ideas for the hero image: a small team around a table, warm morning light, nothing staged.",
    answer: "Here is the first one. The other three are in the gallery, each with a different crop. They are placeholders drawn from the words of the prompt, not photographs.",
    widget: { kind: "image", prompt: "A small team around a table in warm morning light" },
    after: "Pick a style in the panel to redraw all four the same way.",
    follow: ["Make it wider", "Try evening light", "Fewer people"],
    reply: "This is a sample chat, so no new image is drawn. In a real workspace the picture would redraw here and join the gallery.",
    panel: {
      kind: "gallery",
      prompts: ["A small team around a table in warm morning light", "Two people at a whiteboard, soft window light", "Hands over a laptop and a notebook, close crop", "An empty meeting room just after sunrise", "A long desk with plants, seen from above", "A team laughing in a doorway, late afternoon"],
      styles: [{ name: "Warm film", note: "Soft grain, amber light" }, { name: "Clean studio", note: "Even light, pale walls" }, { name: "Ink sketch", note: "Line drawing, one colour" }, { name: "Paper cut", note: "Flat shapes, soft shadow" }, { name: "Blueprint", note: "White line on deep blue" }],
    },
  },
  "chat-pricing": {
    ask: "Build a pricing table with three plans. The middle one should stand out.",
    answer: "Here is a three-plan table. The plans sit in their own file so the numbers can change without touching the layout.\n\n```tsx\n" + PRICING + "\n```\n\nThe middle plan gets the badge and the filled button; the other two stay quiet so the eye lands in one place.",
    follow: ["Add a yearly switch", "Add a comparison row", "Make it four plans"],
    reply: "This is a sample chat, so I can't change the files. In a real workspace I would update `pricing.tsx` and show the new version in the panel.",
    panel: { kind: "code", branch: "launch/pricing-table", context: 22, files: [{ name: "pricing.tsx", language: "tsx", code: PRICING }, { name: "plans.ts", language: "ts", code: PLANS }] },
  },
  "chat-venues": {
    ask: "Find a venue by the lake for the offsite. Forty people, the 18th and 19th, with somewhere to eat outside.",
    answer: "Five places near the water can hold forty. Three are free on both days. The Old Sail Loft is the best rated but sits on the quay, a short walk from the lake itself.",
    widget: { kind: "places", label: "Venues by the lake", places: VENUES, actions: ["route", "call", "web", "share"] },
    after: "Lakehouse Hall is the safest choice: free on both days, a terrace, and the lodge next door for rooms.",
    follow: ["Only the ones free on both days", "Which has the best kitchen?", "Hold Lakehouse Hall"],
    reply: NEARBY,
  },
  "chat-hotels": {
    ask: "Hotels for two nights near the venue, under $170 a night, enough rooms for the whole team.",
    answer: "Five hotels fit the budget. The pins show the price per night. Lakeside Lodge is closest to the hall; Lantern Yard Rooms is the best rated and we could take the whole house.",
    widget: { kind: "places", label: "Hotels for two nights", places: HOTELS, actions: ["book", "route", "call", "web"] },
    after: "Splitting the team between the lodge and Quay House keeps everyone within a ten minute walk.",
    follow: ["Only places with breakfast", "Closest to the hall", "Hold 20 rooms at the lodge"],
    reply: NEARBY,
  },
  "chat-films": {
    ask: "What's on for the last evening? Somewhere we can take over a row or two.",
    answer: "Four screens have a showing tonight. The Lantern Picturehouse is small enough that twenty seats is most of a screen, and it has a bar for afterwards.",
    widget: { kind: "places", label: "Films for the last evening", places: FILMS, actions: ["tickets", "route", "web", "share"] },
    follow: ["Anything after 21:00?", "Which has the biggest screen?", "Hold 20 seats at the Lantern"],
    reply: NEARBY,
  },
  "chat-saturday": {
    ask: "Things to do on Saturday morning that won't be crowded. Outdoors if the weather holds.",
    answer: "Six ideas, most of them quiet before ten. The boardwalk and the walled garden are a short walk apart, so they make an easy pair.",
    widget: { kind: "places", label: "A Saturday without crowds", places: SATURDAY, actions: ["route", "web", "share"] },
    follow: ["Only free ones", "What if it rains?", "Plan a route through three"],
    reply: NEARBY,
  },
  "chat-table": {
    ask: "A table for eight tomorrow at 19:00, somewhere we can hear each other.",
    answer: "Four places have a table for eight at 19:00 tomorrow. I left out the ones that reviews call loud.",
    widget: {
      kind: "places", label: "Tables for eight tomorrow", actions: ["book", "route", "call", "web"],
      places: pick(["ember", "juniper", "copper", "alder"], { ember: { note: "Table at 19:00, back room" }, juniper: { note: "Table at 19:00, by the window" }, copper: { note: "Table at 19:15, upstairs" }, alder: { note: "Table at 19:00, set menu only" } }),
    },
    after: "Ember & Oak can give us the back room, which is the quietest of the four.",
    follow: ["Try 20:00 instead", "Only with a vegetarian menu", "Book Ember & Oak"],
    reply: NEARBY,
  },
  "chat-sunday": {
    ask: "Where can the team eat on a Sunday? Show me everything and let me narrow it down.",
    answer: "Thirteen places in town take groups. Use the chips to narrow them; the map and the list follow.",
    widget: { kind: "places", label: "Places for a team meal", places: DINNER, actions: ["book", "route", "call"], filters: ["Open Sunday", "Vegetarian menu", "Step-free", "Private room", "Outdoor seating"] },
    follow: ["Which is best for twelve?", "Only in the old town", "Compare the top three"],
    reply: NEARBY,
  },
  "chat-friday": {
    ask: "Plan a day of food for Friday: breakfast to a late drink, all on foot.",
    answer: "Five stops, in order, with no walk longer than twelve minutes. The dotted line on the map is the route.",
    widget: {
      kind: "places", label: "A day of food on Friday", ordered: true, actions: ["route", "web", "share"],
      places: pick(["fig", "market", "juniper", "saltmarsh", "pickle"], { fig: { note: "09:00, breakfast" }, market: { note: "12:30, lunch, 9 minutes on foot" }, juniper: { note: "15:30, coffee and cake, 8 minutes on foot" }, saltmarsh: { note: "19:00, dinner, 12 minutes on foot" }, pickle: { note: "21:30, a last drink, 4 minutes on foot" } }),
    },
    after: "The whole loop is about 2.6 km. Dinner is the only stop that needs a booking.",
    follow: ["Start later", "Swap lunch for noodles", "Send the route to the team"],
    reply: NEARBY,
  },
  "chat-compare": {
    ask: "Compare the three best places for the launch dinner. Twelve of us, a set menu, somewhere we can stay late.",
    answer: "Here are the three side by side. Ember & Oak wins on rating and has a room of its own; the Copper Pan is the cheapest but closes on Sundays.",
    widget: { kind: "compare", label: "Three places for the launch dinner", items: COMPARE },
    follow: ["Add a fourth", "Which is quietest?", "Book our pick for twelve"],
    reply: NEARBY,
  },
  "chat-single": {
    ask: "One place for lunch with the board on Thursday. Quiet, close, done in ninety minutes.",
    answer: "I would book the Alder Room. Here is everything about it in one place.",
    widget: { kind: "single", detail: SINGLE },
    follow: ["Is there parking?", "What is on the menu?", "Book for six at 12:30"],
    reply: NEARBY,
  },
  "chat-offices": {
    ask: "Offices near the station for a team of fourteen, under $6,500 a month.",
    answer: "Five offices fit. The pins show the rent per month. Wren Street Studios is closest but tight for fourteen; Tanner's Yard is the best balance of space, price and walk.",
    widget: { kind: "places", label: "Offices near the station", places: OFFICES, actions: ["book", "route", "call", "web"] },
    after: "Booking here asks the agent for a viewing; it does not commit to anything.",
    follow: ["Only with two meeting rooms", "Sort by walk to the station", "Book viewings for the top two"],
    reply: NEARBY,
  },
  "chat-gyms": {
    ask: "Gyms near the new office that sell day passes, so people can try before they join.",
    answer: "Four places sell a pass at the door. The pins show the price for a day.",
    widget: { kind: "places", label: "Gyms with day passes", places: GYMS, actions: ["route", "call", "web", "share"] },
    follow: ["Only ones open before 07:00", "Which has a pool?", "Is there a team rate?"],
    reply: NEARBY,
  },
};

export const STARTERS = ["Summarise this week's numbers for the team update", "Draft a reply to the open support requests", "Find a room for Thursday's planning session", "Turn the launch checklist into tickets"];
export const NEW_REPLY = "This is a sample workspace, so the agent has nothing real to work on. In a real one it would read your projects and numbers, do the work, and show each step here for you to check.";
