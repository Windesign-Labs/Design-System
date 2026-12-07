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
export function IconBase({ size = 24, children, style, ...props }: IconProps) {
  const labelled = props["aria-label"] != null || props["aria-labelledby"] != null;
  // Outline icons are drawn at 1.5 but set in the interface at
  // --ds-icon-stroke (2 by default), the weight the components were designed
  // around. Set the variable, or pass style.strokeWidth, to change it.
  const outline = props.stroke != null && Number(props.strokeWidth) === 1.5;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden={labelled ? undefined : true}
      role={labelled ? "img" : undefined}
      {...props}
      style={outline ? { strokeWidth: "var(--ds-icon-stroke, 2)", ...style } : style}
    >
      {children}
    </svg>
  );
}
