import { describe, expect, it } from "vitest";
import { PLACE_ADMINISTRATIONS, PLACE_TASKS, administrationFor, tasksFor, textIn } from "..";

describe("what people in a place most often need", () => {
  it("gives Witikon and every quarter the City of Zürich's list, and nothing to the canton", () => {
    const city = "switzerland/zurich/bezirk-zurich/zurich";
    expect(tasksFor(city)?.path).toBe(city);
    expect(tasksFor(`${city}/kreis-7/witikon`)?.path).toBe(city);
    expect(tasksFor("switzerland/zurich")).toBeNull();
    expect(tasksFor("switzerland/zurich/bezirk-zurich/zurichberg")).toBeNull();
  });

  it("names the office and the page every fact was read from, with links only over https", () => {
    for (const list of PLACE_TASKS)
      for (const task of list.tasks) {
        expect(task.office, task.id).toBeTruthy();
        expect(task.source, task.id).toMatch(/^https:\/\//);
        expect(task.links.length, task.id).toBeGreaterThan(0);
        for (const link of task.links) expect(link.url, task.id).toMatch(/^https:\/\//);
      }
  });

  it("speaks the reader's language, and English where a text has no other", () => {
    const task = tasksFor("switzerland/zurich/bezirk-zurich/zurich")!.tasks[0]!;
    expect(textIn(task.title, "de")).toMatch(/Umzug/);
    expect(textIn(task.title, "ru")).toMatch(/Переезд/);
    expect(textIn({ en: "Not translated" }, "ru")).toBe("Not translated");
  });
});

describe("the City of Amsterdam", () => {
  it("gives the city and every place in it its tasks and who runs it, in Dutch and English", () => {
    const city = "netherlands/noord-holland/amsterdam";
    expect(tasksFor(`${city}/centrum`)?.path).toBe(city);
    expect(textIn(tasksFor(city)!.tasks[0]!.title, "nl")).toMatch(/Verhuizing/);
    const admin = administrationFor(city)!;
    expect(admin.departments[0]!.name).toMatch(/^Burgemeester /);
    expect(admin.departments.some((d) => d.id === "gemeenteraad")).toBe(true);
  });
});

describe("who runs a place", () => {
  it("lists the City of Zürich's departments for the city and Witikon, each with its page and offices", () => {
    const admin = administrationFor("switzerland/zurich/bezirk-zurich/zurich/kreis-7/witikon")!;
    expect(admin.departments.length).toBe(11);
    const finance = admin.departments.find((d) => d.id === "fd")!;
    expect(finance.units.map((u) => u.name)).toContain("Steueramt");
    for (const d of admin.departments)
      expect(d.url, d.id).toMatch(/^https:\/\/www\.stadt-zuerich\.ch\//);
    for (const a of PLACE_ADMINISTRATIONS)
      for (const d of a.departments) {
        expect(d.url, d.id).toMatch(/^https:\/\//);
        for (const u of d.units) expect(u.url, d.id).toMatch(/^https:\/\//);
      }
    expect(administrationFor("switzerland/zurich")).toBeNull();
  });
});
