/** One place with a value for a statistic on the globe (its `metric` layer). */
export interface MapValue {
  /** The outline's id on the map: `countries:<ISO numeric>`. */
  feature: string;
  name: string;
  /** The value in the metric's own terms, as a number for shading. */
  value: number;
  /** The value as the reader sees it ("22 %"). */
  text: string;
  /** The year the value describes; left out for a value that is not a figure (a verdict). */
  year?: number;
  /** On a layer with `categories`: which one this place is in, by index. */
  category?: number;
  /** The place's own page for this statistic, without the locale (the router adds it). */
  href: string;
}
