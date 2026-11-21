/**
 * A part of a page most readers do not need, closed until asked for: one line
 * that says what is inside, a 44px row to open it. Pages answer first and
 * fold the working away in these, so a phone reader scrolls past one line,
 * not a screen.
 */
export default function Disclosure({
  title,
  hint,
  children,
  open = false,
  id,
  className = "",
}: {
  /**
   * On the summary, so a link to `#id` lands on the row and opens it (the
   * browser opens a closed <details> around a fragment's target).
   */
  id?: string;
  title: React.ReactNode;
  /** What is inside, in a few words, shown under the title while it is closed. */
  hint?: React.ReactNode;
  children: React.ReactNode;
  open?: boolean;
  className?: string;
}) {
  return (
    <details
      open={open}
      className={`group rounded-surface border border-default bg-surface-base text-sm ${className}`}
    >
      <summary
        id={id}
        className="flex min-h-11 scroll-mt-24 cursor-pointer list-none items-center gap-3 px-4 py-2 sm:px-5 [&::-webkit-details-marker]:hidden"
      >
        <span
          aria-hidden
          className="text-fg-tertiary transition-transform group-open:rotate-90 motion-reduce:transition-none"
        >
          ›
        </span>
        <span className="min-w-0">
          <span className="block font-semibold text-fg-primary">{title}</span>
          {hint && <span className="block text-xs text-fg-tertiary">{hint}</span>}
        </span>
      </summary>
      <div className="space-y-6 border-t border-subtle px-4 py-5 sm:px-5">{children}</div>
    </details>
  );
}
