"use client";

import { useEffect } from "react";

/**
 * Opens the folded part a link points at. A `Disclosure` carries its id on
 * its summary, which the browser scrolls to but does not open; a reader who
 * tapped "26 places inside" came to see the places, not a closed row. Runs on
 * arrival and on every in-page jump. Rendered once per page that folds.
 */
export default function OpenOnHash() {
  useEffect(() => {
    const open = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      const details = target?.closest("details");
      if (details && !details.open) details.open = true;
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  return null;
}
