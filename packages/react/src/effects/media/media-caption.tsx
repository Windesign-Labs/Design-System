import type { ReactNode } from "react";
import { cx } from "../../utils/cx";

/**
 * MediaCaption: a caption on a picture, with its own dark gradient behind it,
 * so it reads on any image in both themes. Place it inside the picture's box
 * (the box needs `relative` and `overflow-hidden`). SwipeDeck and Coverflow
 * use it for their captions; never put text straight on an image.
 */
export interface MediaCaptionProps {
  children: ReactNode;
  size?: "sm" | "md";
  className?: string;
}

export function MediaCaption({ children, size = "md", className }: MediaCaptionProps) {
  return <span className={cx("media-caption", size === "md" ? "text-title-md-strong" : "text-body-md-strong", className)}>{children}</span>;
}
