import type { ComponentPropsWithoutRef, ElementType } from "react";

type LabelProps<T extends ElementType> = {
  as?: T;
  tone?: "muted" | "default" | "accent";
} & ComponentPropsWithoutRef<T>;

const tones = {
  muted: "text-muted",
  default: "",
  accent: "text-accent-fg",
};

/** Small mono uppercase label — technical metadata, numbering, captions. */
export function Label<T extends ElementType = "span">({ as, tone = "muted", className = "", ...rest }: LabelProps<T>) {
  const Tag = as ?? "span";
  return <Tag className={`label ${tones[tone]} ${className}`} {...rest} />;
}
