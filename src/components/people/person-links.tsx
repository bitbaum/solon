import { Link } from "@/i18n/navigation";
import type { PersonName } from "@/lib/people/store";

export const personHref = (handle: string) => `/people/${handle}`;

/** Names people chose to show, each opening its profile. One shape on a proposal and on a place. */
export default function PersonLinks({ people }: { people: readonly PersonName[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5">
      {people.map((p) => (
        <li key={p.handle} className="min-w-0">
          <Link
            href={personHref(p.handle)}
            className="inline-flex min-h-11 items-center text-fg-primary underline [overflow-wrap:anywhere]"
          >
            {p.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
