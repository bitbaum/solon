import { TextBox } from "@/components/chat/text-box";
import { CAPABILITY_MAP_PAGE } from "@/lib/config/capabilities";

/**
 * The door: one question in, a drafted proposal out. A plain GET form to
 * /propose, which already reads `title` from its query (proposal-draft.ts) and
 * carries it through sign-in and joining — so the question survives everything
 * between typing it and signing it.
 */
export default function TheDoor({ className = "" }: { className?: string }) {
  const { door } = CAPABILITY_MAP_PAGE;
  return (
    <form
      action="/propose"
      method="get"
      role="search"
      aria-label={door.prompt}
      className={className}
    >
      <div className="flex items-end gap-2">
        <TextBox
          id="the-door"
          name="title"
          label={door.prompt}
          multiline={false}
          defaultValue=""
          required
          maxLength={200}
          inputProps={{ minLength: 3, autoComplete: "off" }}
          placeholder={door.placeholder}
          className="min-w-0 flex-1"
        />
        <button type="submit" className="btn-frame-accent min-h-11">
          {door.button}
        </button>
      </div>
    </form>
  );
}
