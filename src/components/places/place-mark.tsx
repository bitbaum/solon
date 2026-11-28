/** A compared place's number in its series colour: the same mark wherever /compare shows the place. */
export default function PlaceMark({ index, label }: { index: number; label?: string }) {
  return (
    <span
      data-series={index + 1}
      className="place-mark"
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
    >
      {index + 1}
    </span>
  );
}
