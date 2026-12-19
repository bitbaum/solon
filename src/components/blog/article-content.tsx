import type { ContentBlock } from "@bitbaum/bip-kit";
import { ArticleBody } from "@bitbaum/bip-kit/react";
import { BarChart } from "@bitbaum/chartkit/react";
import ArticleDiagram from "./article-diagram";

/** A chart block whose spec parsed. bip-kit >=0.12 keeps an unparseable one with `spec: null`. */
type ChartBlock = Extract<ContentBlock, { type: "chart" }> & {
  spec: NonNullable<Extract<ContentBlock, { type: "chart" }>["spec"]>;
};

/**
 * A one-series bar chart is drawn by Solon's own charts; anything else keeps
 * bip-kit's, including a chart whose spec did not parse (bip-kit shows that).
 */
const ownChart = (b: ContentBlock): b is ChartBlock =>
  b.type === "chart" && b.spec !== null && b.spec.kind === "bar" && b.spec.series.length === 1;

/**
 * A long-form article (the blog, the whitepaper) in Solon's own look: the
 * text through bip-kit's renderer, bar charts as Solon's labelled horizontal
 * bars (large type, the value on each bar, readable on a phone), and diagrams
 * in Solon's colours.
 */
export default function ArticleContent({
  blocks,
  locale,
}: {
  blocks: readonly ContentBlock[];
  locale: string;
}) {
  // Consecutive blocks bip-kit draws go through it together; a chart of ours breaks the run.
  const segments: (ContentBlock[] | ChartBlock)[] = [];
  for (const block of blocks) {
    if (ownChart(block)) segments.push(block);
    else {
      const last = segments.at(-1);
      if (Array.isArray(last)) last.push(block);
      else segments.push([block]);
    }
  }
  return (
    <>
      {segments.map((segment, i) =>
        Array.isArray(segment) ? (
          <ArticleBody key={i} blocks={segment} components={{ mermaid: ArticleDiagram }} />
        ) : (
          <figure key={i} className="my-8">
            <BarChart
              caption={segment.spec.title ?? segment.spec.series[0]!.name}
              order="input"
              locale={locale}
              labels={{ value: segment.spec.yLabel ?? segment.spec.series[0]!.name }}
              rows={segment.spec.series[0]!.points.map(([label, value]) => ({
                label: String(label),
                value,
              }))}
            />
          </figure>
        ),
      )}
    </>
  );
}
