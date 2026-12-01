import { Label } from "./Label";

type Props = {
  index: string;
  label: string;
  /** Extra metadata on the right edge, e.g. a count or year range. */
  meta?: string;
  className?: string;
};

/**
 * Section opener: "01 / WORK ———————— META".
 * A hairline rule ties the numbering system together across sections.
 */
export function SectionHeader({ index, label, meta, className = "" }: Props) {
  return (
    <div className={`flex items-center gap-4 border-t hairline pt-4 ${className}`}>
      <Label tone="accent">{index}</Label>
      <Label tone="default">/ {label}</Label>
      {meta ? <Label className="ml-auto">{meta}</Label> : null}
    </div>
  );
}
