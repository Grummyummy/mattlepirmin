import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

type Variant = "solid" | "outline" | "text";

type BaseProps = {
  variant?: Variant;
  /** Trailing glyph. Defaults to ↗ for external links, → otherwise. Pass null to hide. */
  icon?: ReactNode | null;
  children: ReactNode;
  className?: string;
};

type AsLink = BaseProps & { href: string; external?: boolean; externalLabel?: string } & Omit<ComponentPropsWithoutRef<"a">, "href" | "children" | "className">;
type AsButton = BaseProps & { href?: undefined } & Omit<ComponentPropsWithoutRef<"button">, "children" | "className">;

const base =
  "group/btn relative inline-flex items-center gap-3 select-none whitespace-nowrap font-sans text-[0.9375rem] font-medium tracking-[-0.01em] transition-[color,background-color,border-color] duration-(--duration-base) ease-(--ease-out-expo) disabled:pointer-events-none disabled:opacity-40";

const variants: Record<Variant, string> = {
  solid:
    "h-12 rounded-full bg-bone px-6 text-obsidian hover:bg-lime [[data-theme=light]_&]:bg-obsidian [[data-theme=light]_&]:text-bone [[data-theme=light]_&]:hover:bg-lime [[data-theme=light]_&]:hover:text-obsidian",
  outline:
    "h-12 rounded-full border border-line-strong px-6 hover:border-bone hover:bg-bone hover:text-obsidian [[data-theme=light]_&]:border-obsidian/30 [[data-theme=light]_&]:hover:bg-obsidian [[data-theme=light]_&]:hover:text-bone",
  text: "h-auto py-1",
};

/** Text that rolls up on hover — a duplicated line slides into place. */
function RollText({ children }: { children: ReactNode }) {
  return (
    <span className="relative block overflow-hidden">
      <span className="block transition-transform duration-(--duration-base) ease-(--ease-out-expo) group-hover/btn:-translate-y-full motion-reduce:transform-none">
        {children}
      </span>
      <span
        aria-hidden
        className="absolute inset-0 block translate-y-full transition-transform duration-(--duration-base) ease-(--ease-out-expo) group-hover/btn:translate-y-0 motion-reduce:hidden"
      >
        {children}
      </span>
    </span>
  );
}

function Inner({ variant, icon, children }: { variant: Variant; icon: ReactNode; children: ReactNode }) {
  return (
    <>
      <RollText>{children}</RollText>
      {icon !== null ? (
        <span
          aria-hidden
          className="inline-block font-mono text-[0.95em] transition-transform duration-(--duration-base) ease-(--ease-out-expo) group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
        >
          {icon}
        </span>
      ) : null}
      {variant === "text" ? (
        <span
          aria-hidden
          className="absolute inset-x-0 -bottom-0.5 h-px origin-right scale-x-100 bg-current transition-transform duration-(--duration-base) ease-(--ease-out-expo) group-hover/btn:origin-left group-hover/btn:animate-[underline_700ms_var(--ease-out-expo)]"
        />
      ) : null}
    </>
  );
}

/**
 * The one interactive primitive for CTAs. Renders <a>/<Link> with href, <button> without.
 * `data-cursor="magnetic"` is the hook for the magnetic cursor in Phase 04.
 */
export function Button(props: AsLink | AsButton) {
  const { variant = "solid", icon, children, className = "" } = props;
  const classes = `${base} ${variants[variant]} ${className}`;

  if (props.href !== undefined) {
    const { href, external, externalLabel, variant: _v, icon: _i, children: _c, className: _cl, ...rest } = props;
    const glyph = icon === undefined ? (external ? "↗" : "→") : icon;
    const content = (
      <>
        <Inner variant={variant} icon={glyph}>{children}</Inner>
        {external && externalLabel ? <span className="sr-only"> ({externalLabel})</span> : null}
      </>
    );
    const isHttp = /^https?:\/\//.test(href);
    if (external || isHttp || href.startsWith("mailto:") || href.startsWith("tel:")) {
      return (
        <a href={href} className={classes} data-cursor="magnetic" {...(isHttp ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
          {content}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} data-cursor="magnetic" {...rest}>
        {content}
      </Link>
    );
  }

  const { variant: _v, icon: _i, children: _c, className: _cl, type = "button", ...rest } = props;
  return (
    <button type={type} className={classes} data-cursor="magnetic" {...rest}>
      <Inner variant={variant} icon={icon === undefined ? "→" : icon}>{children}</Inner>
    </button>
  );
}
