"use client";

import { useEffect, useId, useRef } from "react";

/** A CSS colour custom property as the browser resolves it (rgb), which Mermaid can parse. */
function resolveColor(host: HTMLElement, cssVar: string, fallback: string): string {
  const probe = document.createElement("span");
  probe.style.color = `var(${cssVar}, ${fallback})`;
  probe.style.display = "none";
  host.appendChild(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color || fallback;
}

/**
 * A diagram in an article, drawn in Solon's own colours: Mermaid's `base`
 * theme is the only one that takes custom colours (its presets ignore them,
 * which is why diagrams came out lavender), fed from the article's `--bp-*`
 * tokens so light and dark follow the site. Drawn to the column's width;
 * the source stays as the fallback until it is drawn.
 */
export default function ArticleDiagram({ code }: { code: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const draw = () => {
      const host = ref.current;
      if (!host) return;
      import("mermaid")
        .then(async ({ default: mermaid }) => {
          if (cancelled || !ref.current) return;
          const c = (v: string, f: string) => resolveColor(host, v, f);
          const fg = c("--bp-fg", "#1a1a18");
          const muted = c("--bp-fg-muted", "#5c5c58");
          const surface = c("--bp-surface", "#f6f6f4");
          const border = c("--bp-border", "#d9d9d5");
          const fontFamily = getComputedStyle(host).fontFamily;
          mermaid.initialize({
            startOnLoad: false,
            theme: "base",
            fontFamily,
            flowchart: { curve: "basis", padding: 14, nodeSpacing: 28, rankSpacing: 36 },
            themeVariables: {
              fontFamily,
              fontSize: "15px",
              background: "transparent",
              primaryColor: surface,
              primaryTextColor: fg,
              primaryBorderColor: muted,
              secondaryColor: surface,
              tertiaryColor: "transparent",
              lineColor: muted,
              textColor: fg,
              clusterBkg: "transparent",
              clusterBorder: border,
              titleColor: muted,
              edgeLabelBackground: surface,
            },
          });
          const { svg } = await mermaid.render(`article-diagram-${id}`, code);
          if (cancelled || !ref.current) return;
          ref.current.innerHTML = svg;
          const drawn = ref.current.querySelector("svg");
          if (drawn) {
            drawn.removeAttribute("height");
            drawn.style.maxWidth = "100%";
            drawn.style.height = "auto";
          }
        })
        .catch(() => {
          /* the source stays readable */
        });
    };
    draw();
    // Redraw when the reader switches between light and dark.
    const observer = new MutationObserver(draw);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [id, code]);

  return (
    <div
      ref={ref}
      className="my-8 flex justify-center rounded-surface border border-subtle bg-surface-base px-3 py-6 sm:px-6 [&_.label]:leading-snug"
    >
      <pre className="overflow-x-auto text-xs text-fg-tertiary">
        <code>{code}</code>
      </pre>
    </div>
  );
}
