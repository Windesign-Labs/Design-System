import { Checkbox, Link, ProgressCircle, Radio, RadioGroup, Rating, Slider, Switch, Tag, TagGroup, Text } from "@agenticuix/react";

/** A few controls that read the accent, to watch them re-tint. */
export function AccentSpecimen() {
  return (
    <div className="grid grid-cols-1 gap-5 rounded-surface border border-line bg-surface p-5 sm:grid-cols-2">
      <div className="flex flex-col gap-3">
        <Checkbox defaultSelected>Checked box</Checkbox>
        <Switch defaultSelected>Switch on</Switch>
        <RadioGroup aria-label="Plan" defaultValue="team" orientation="horizontal" className="flex gap-4">
          <Radio value="solo">Solo</Radio>
          <Radio value="team">Team</Radio>
        </RadioGroup>
      </div>
      <div className="flex flex-col gap-3">
        <Slider aria-label="Volume" defaultValue={62} />
        <div className="flex items-center gap-4">
          <ProgressCircle aria-label="Upload" value={64} tone="accent" showValue />
          <Rating aria-label="Rating" defaultValue={4} />
        </div>
        <TagGroup aria-label="Topics" selectionMode="multiple" defaultSelectedKeys={["design"]} size="sm">
          <Tag id="design">Design</Tag>
          <Tag id="code">Code</Tag>
        </TagGroup>
      </div>
      <Text size="sm" tone="secondary" className="sm:col-span-2">
        Tab through these to see the focus ring take the accent too. <Link href="#/components/theming">How theming works</Link>
      </Text>
    </div>
  );
}
