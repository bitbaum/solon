import type { LegendItem } from "./law-scale";

interface GlobeLegendProps {
  /** What the colours say, one line. */
  title: string;
  items: readonly LegendItem[];
}

/**
 * What each colour on the globe means, always under it: one swatch per class,
 * in the colour the places wear (read from the design tokens, as the map
 * reads them), so the key and the map can never disagree.
 */
export default function GlobeLegend({ title, items }: GlobeLegendProps) {
  return (
    <figure className="space-y-2" data-testid="globe-legend">
      <figcaption className="text-sm font-semibold text-fg-primary">{title}</figcaption>
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-fg-secondary">
        {items.map((item) => (
          <li key={item.label} className="flex items-center gap-2">
            <span
              aria-hidden
              className="inline-block h-3.5 w-6 shrink-0 rounded-control border border-default"
              // A token's colour, read at run time: the one value a class cannot name.
              style={{ backgroundColor: item.colour }}
            />
            {item.label}
          </li>
        ))}
      </ul>
    </figure>
  );
}
