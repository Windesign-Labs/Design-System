import type { SVGProps } from "react";

export interface IconProps extends SVGProps<SVGSVGElement> {
  /** Width and height. A number is pixels. Defaults to 24, the grid the icons are drawn on. */
  size?: number | string;
}

/**
 * The frame every generated icon draws in: a 24 by 24 grid that takes the
 * colour of the text around it. Icons are decorative unless they get a label,
 * so they are hidden from assistive technology by default.
 */
export function IconBase({ size = 24, children, ...props }: IconProps) {
  const labelled = props["aria-label"] != null || props["aria-labelledby"] != null;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden={labelled ? undefined : true}
      role={labelled ? "img" : undefined}
      {...props}
    >
      {children}
    </svg>
  );
}
