import { marksIn } from "@/lib/law/models/choices";

/**
 * A provision's text with the choices it still leaves open set apart: what is
 * to be decided and, where the template gives them, the options. By weight
 * and a line, never by colour alone. A text without marks reads as it is.
 */
export default function ChoiceText({
  text,
  className = "",
  only,
}: {
  text: string;
  className?: string;
  /** The one mark to set apart, by its place among the text's marks; all of them without. */
  only?: number;
}) {
  const marks = marksIn(text);
  const parts: React.ReactNode[] = [];
  let at = 0;
  marks.forEach((mark, i) => {
    if (mark.start > at) parts.push(text.slice(at, mark.start));
    const strong = only === undefined || only === i;
    parts.push(
      <mark
        key={i}
        className={
          strong
            ? "bg-transparent font-semibold text-fg-primary underline decoration-2 underline-offset-4"
            : "bg-transparent text-inherit underline decoration-dotted underline-offset-4"
        }
      >
        {mark.options.length > 0 ? mark.options.join(" / ") : `[${mark.label}]`}
      </mark>,
    );
    at = mark.end;
  });
  if (at < text.length) parts.push(text.slice(at));
  return <p className={`whitespace-pre-line [overflow-wrap:anywhere] ${className}`}>{parts}</p>;
}
