import { site } from "@/content/site";

/** PIRMIN MATTLE® — the mark is set in mono and raised, so it reads as a detail, not a typo. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-start font-display font-medium uppercase tracking-[-0.04em] ${className}`}>
      {site.name}
      <span aria-hidden className="ml-[0.15em] font-mono text-[0.5em] leading-none tracking-normal">
        {site.brandMark}
      </span>
    </span>
  );
}
