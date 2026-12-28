import { describe, expect, it } from "vitest";
import { addDays, inOrder, readFile, reminder, stateOf, today, type Case } from "../my-file";

const sent = (over: Partial<Case> = {}): Case => ({
  id: "a",
  title: "Building permit",
  subject: "Baubewilligung",
  office: "Amt für Baubewilligungen",
  recipient: ["Amt für Baubewilligungen", "8001 Zürich"],
  sentOn: "2026-12-25",
  dueOn: "2027-01-24",
  ...over,
});

describe("a person's own file", () => {
  it("reads back what it kept", () => {
    const writer = { name: "A B", street: "Weg 1", town: "8004 Zürich", email: "" };
    expect(readFile(JSON.stringify({ writer, cases: [sent()] }))).toEqual({
      writer,
      cases: [sent()],
      plans: [],
    });
  });

  it("leaves out what is broken and never fails", () => {
    for (const json of [null, undefined, "", "[]", "{", '{"cases":3}', "null"])
      expect(readFile(json)).toEqual({ writer: null, cases: [], plans: [] });
    const bad = [sent({ dueOn: "soon" }), { id: "b" }, null, sent({ recipient: [3 as never] })];
    expect(readFile(JSON.stringify({ writer: { name: 1 }, cases: bad }))).toEqual({
      writer: null,
      cases: [],
      plans: [],
    });
  });

  it("knows when to ask", () => {
    expect(addDays("2026-12-25", 30)).toBe("2027-01-24");
    expect(stateOf(sent(), "2027-01-24")).toBe("waiting");
    expect(stateOf(sent(), "2027-01-25")).toBe("late");
    expect(stateOf(sent({ answeredOn: "2027-01-02" }), "2028-01-01")).toBe("answered");
    expect(today(new Date(2026, 11, 5))).toBe("2026-12-05");
  });

  it("puts the next answer due first and the answered last", () => {
    const list = [
      sent({ id: "done", answeredOn: "2027-01-01", dueOn: "2026-12-30" }),
      sent({ id: "late", dueOn: "2027-03-01" }),
      sent({ id: "soon" }),
    ];
    expect(inOrder(list).map((c) => c.id)).toEqual(["soon", "late", "done"]);
  });

  it("makes a calendar entry for the whole day, with its text escaped", () => {
    const text = reminder(sent({ office: "Amt; A, B" }), "Ask");
    expect(text).toContain("DTSTART;VALUE=DATE:20270124\r\nDTEND;VALUE=DATE:20270125");
    expect(text).toContain("Amt\\; A\\, B");
  });
});
