/** One place with a value for a statistic on the globe (its `metric` layer). */
export interface MapValue {
  /** The outline's id on the map: `countries:<ISO numeric>`. */
  feature: string;
  name: string;
  /** The value in the metric's own terms, as a number for shading. */
  value: number;
  /** The value as the reader sees it ("22 %"). */
  text: string;
  year: number;
  /** The place's own page for this statistic, without the locale (the router adds it). */
  href: string;
}
