import { createElement, type ComponentType } from "react";
import { iconStore as store, useIconData } from "./icon-data";
import type { IconTone } from "./icon-usage";

/* Icons by name for the page chrome (the library's categories, My account's
   history), drawn from the same forge data as the library. Using the data
   rather than the 5,280 React components keeps those pages light: the data
   for one corner style is one file, fetched once. */

type IconProps = { size?: number | string; className?: string };

const cache = new Map<string, ComponentType<IconProps>>();

function make(tone: IconTone, names: string[]): ComponentType<IconProps> {
  const Icon = ({ size = 24, className }: IconProps) => {
    const name = names.find((n) => store[n]?.rounded) ?? names[0]!;
    const v = store[name]?.rounded?.[tone];
    const attrs = v ? Object.fromEntries(Object.entries(v.attrs).map(([k, x]) => [k.replace(/-(\w)/g, (_, c: string) => c.toUpperCase()), x])) : {};
    return createElement("svg", {
      xmlns: "http://www.w3.org/2000/svg",
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      "aria-hidden": true,
      className,
      ...attrs,
      dangerouslySetInnerHTML: { __html: v?.body ?? "" },
    });
  };
  Icon.displayName = `Icon(${names[0]})`;
  return Icon;
}

/** The component for an icon name, or the first of `names` that exists. Stable per name, so lists don't remount. */
export function iconNamed(tone: IconTone, ...names: string[]) {
  const key = `${tone}:${names.join("|")}`;
  let C = cache.get(key);
  if (!C) cache.set(key, (C = make(tone, names)));
  return C;
}

/** Subscribes a page to the icon data, so icons from iconNamed draw once it's in. */
export function useChromeIcons() {
  return useIconData("rounded");
}
