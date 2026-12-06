import type { IconTone } from "./icon-usage";
import { svgString, type Corner, type Variant } from "./icon-data";

/* The code the library hands out for an icon, in each format. Ported from the
   icon forge's page (tools/icon-forge/showcase.template.html), so both give the
   same files. */

export const FRAMEWORKS = ["SVG", "React", "React Native", "Vue", "Svelte", "Angular", "Astro", "Flutter", "Swift"] as const;
export type Framework = (typeof FRAMEWORKS)[number];
export const MONO: Record<Framework, string> = { SVG: "</>", React: "Re", "React Native": "RN", Vue: "Vu", Svelte: "Sv", Angular: "Ng", Astro: "As", Flutter: "Fl", Swift: "Sw" };
export const NOTES: Partial<Record<Framework, string>> = {
  "React Native": "Needs the react-native-svg package.",
  Flutter: "Needs the flutter_svg package.",
  Swift: "SwiftUI has no inline SVG, so the icon goes in as a template image asset.",
};
const EXT: Record<Framework, string> = { SVG: "svg", React: "jsx", "React Native": "jsx", Vue: "vue", Svelte: "svelte", Angular: "component.ts", Astro: "astro", Flutter: "dart", Swift: "svg" };

export const pascal = (s: string) => s.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase());
const camelAttr = (k: string) => k.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());

export interface CodeInput {
  name: string;
  variant: Variant;
  corner: Corner;
  tone: IconTone;
  stroke: number;
  /** The icon's motion, when it has one and the tone is stroke. */
  motion?: { inner: string; style: string } | null;
}

function attrsOf(v: Variant, stroke: number) {
  const a = { ...v.attrs };
  if (a["stroke-width"]) a["stroke-width"] = String(stroke);
  return a;
}
const bodyLines = (v: Variant, pad: string) =>
  v.body
    .replace(/></g, ">\n<")
    .split("\n")
    .map((l) => pad + l)
    .join("\n");

export function snippet(fw: Framework, { name, variant: v, corner, tone, stroke, motion: an }: CodeInput): string {
  const a = attrsOf(v, stroke);
  const Name = pascal(name) + "Icon";
  const html = Object.entries(a).map(([k, x]) => `${k}="${x}"`).join(" ");
  const jsx = Object.entries(a).map(([k, x]) => `${camelAttr(k)}="${x}"`).join(" ");
  const file = `wd.${name}.${corner}.${tone}`;
  if (an && fw === "SVG") return `<svg xmlns="http://www.w3.org/2000/svg" class="wd-anim" width="24" height="24" viewBox="0 0 24 24" ${html} style="overflow:visible">\n  <style>${an.style}</style>\n  ${an.inner}\n</svg>`;
  if (an && fw === "React") {
    const key = (k: string) => (k.startsWith("--") ? `"${k}"` : camelAttr(k));
    const body = an.inner
      .replace(/ class="/g, ` className="`)
      .replace(/ style="([^"]+)"/g, (_, st: string) => ` style={{ ${st.split(";").map((x) => { const i = x.indexOf(":"); return `${key(x.slice(0, i))}: "${x.slice(i + 1)}"`; }).join(", ")} }}`)
      .replace(/\/>/g, " />")
      .replace(/></g, ">\n      <");
    return `const motion = \`${an.style}\`;\n\n/** Plays when the icon, or the button or link around it, is hovered. */\nexport function ${Name}({ size = 24, className = "", ...props }) {\n  return (\n    <svg xmlns="http://www.w3.org/2000/svg" className={\`wd-anim \${className}\`} width={size} height={size} viewBox="0 0 24 24" ${jsx} style={{ overflow: "visible" }} aria-hidden="true" {...props}>\n      <style>{motion}</style>\n      ${body}\n    </svg>\n  );\n}`;
  }
  switch (fw) {
    case "SVG":
      return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" ${html}>\n${bodyLines(v, "  ")}\n</svg>`;
    case "React":
      return `export function ${Name}({ size = 24, ...props }) {\n  return (\n    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" ${jsx} aria-hidden="true" {...props}>\n${bodyLines(v, "      ")}\n    </svg>\n  );\n}`;
    case "React Native": {
      const rn = jsx.replace(/"currentColor"/g, "{color}");
      const body = bodyLines(v, "      ").replace(/<path/g, "<Path").replace(/"currentColor"/g, "{color}");
      return `import Svg, { Path } from "react-native-svg";\n\nexport function ${Name}({ size = 24, color = "#000", ...props }) {\n  return (\n    <Svg width={size} height={size} viewBox="0 0 24 24" ${rn} {...props}>\n${body}\n    </Svg>\n  );\n}`;
    }
    case "Vue":
      return `<script setup>\ndefineProps({ size: { type: [Number, String], default: 24 } });\n</script>\n\n<template>\n  <svg xmlns="http://www.w3.org/2000/svg" :width="size" :height="size" viewBox="0 0 24 24" ${html} aria-hidden="true">\n${bodyLines(v, "    ")}\n  </svg>\n</template>`;
    case "Svelte":
      return `<script>\n  export let size = 24;\n</script>\n\n<svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" ${html} aria-hidden="true" {...$$restProps}>\n${bodyLines(v, "  ")}\n</svg>`;
    case "Angular":
      return `import { Component, Input } from "@angular/core";\n\n@Component({\n  selector: "wd-${name}-icon",\n  standalone: true,\n  template: \`\n    <svg xmlns="http://www.w3.org/2000/svg" [attr.width]="size" [attr.height]="size" viewBox="0 0 24 24" ${html} aria-hidden="true">\n${bodyLines(v, "      ")}\n    </svg>\n  \`,\n})\nexport class ${Name}Component {\n  @Input() size: number | string = 24;\n}`;
    case "Astro":
      return `---\nconst { size = 24, ...props } = Astro.props;\n---\n\n<svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" ${html} aria-hidden="true" {...props}>\n${bodyLines(v, "  ")}\n</svg>`;
    case "Flutter": {
      const raw = svgString(v, 24, stroke).replace(/currentColor/g, "#000");
      const fn = name.replace(/-(\w)/g, (_, c: string) => c.toUpperCase()) + "Icon";
      return `import 'package:flutter/widgets.dart';\nimport 'package:flutter_svg/flutter_svg.dart';\n\nconst _svg = '''${raw}''';\n\nWidget ${fn}({double size = 24, Color color = const Color(0xFF000000)}) {\n  return SvgPicture.string(\n    _svg,\n    width: size,\n    height: size,\n    colorFilter: ColorFilter.mode(color, BlendMode.srcIn),\n  );\n}`;
    }
    case "Swift":
      return `// 1. Save the SVG below as ${file}.svg in Assets.xcassets.\n//    Set Render As to Template Image and turn on Preserve Vector Data.\n// 2. Use it in SwiftUI:\n\nImage("${file}")\n    .resizable()\n    .frame(width: 24, height: 24)\n    .foregroundStyle(.primary)\n\n/*\n${svgString(v, 24, stroke).replace(/currentColor/g, "#000")}\n*/`;
  }
}

/** The file a download gives for one icon in the chosen format: [name, text]. */
export function fileFor(fw: Framework, input: CodeInput): [string, string] {
  const { name, corner, tone, variant, stroke } = input;
  const asSvg = fw === "SVG" || fw === "Swift";
  const stem = asSvg ? `wd-${name}-${corner}-${tone}` : fw === "Angular" ? `${name}-icon` : fw === "Flutter" ? `${name.replace(/-/g, "_")}_icon` : `${pascal(name)}Icon`;
  const text = fw === "Swift" ? svgString(variant, 24, stroke) : snippet(fw, input);
  return [`${stem}.${EXT[fw]}`, text + "\n"];
}
