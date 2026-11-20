/**
 * A part of a statistics page most readers do not need, closed until asked
 * for: one line that says what is inside, a 44px row to open it.
 */
export default function Disclosure({
  title,
  hint,
  children,
  open = false,
}: {
  title: string;
  /** What is inside, in a few words, shown beside the title while it is closed. */
  hint?: string;
  children: React.ReactNode;
  open?: boolean;
}) {
  return (
    <details
      open={open}
      className="group rounded-surface border border-default bg-surface-base text-sm"
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 px-4 py-2 sm:px-5 [&::-webkit-details-marker]:hidden">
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
      <div className="space-y-8 border-t border-subtle px-4 py-5 sm:px-5">{children}</div>
    </details>
  );
}
