import { describe, expect, it } from "vitest";
import { routesByReach, routesOfAuthority } from "@/lib/config/law/routes";
import { chainOf } from "../places";

const keys = (authority: string) => routesByReach(routesOfAuthority(authority)).map((r) => r.key);

describe("the ways open to a person, nearest to them first", () => {
  it("puts what anyone may do before what voters and members may start", () => {
    expect(keys("bfs261")).toEqual([
      "bfs261-petition",
      "bfs261-single-initiative",
      "bfs261-popular-initiative",
      "bfs261-motion",
    ]);
    expect(keys("li")[0]).toBe("li-petition");
    expect(keys("zh")[0]).toBe("zh-petition");
    expect(keys("ch")[0]).toBe("ch-petition");
    expect(keys("eu")).toEqual(["eu-petition", "eu-citizens-initiative"]);
  });

  it("does not say no number is needed where the city sets one", () => {
    const route = routesOfAuthority("ru-se-vladikavkaz")[0]!;
    expect(route.signatures).toBeNull();
    expect(route.barSetElsewhere).toBe(true);
  });

  it("knows a way at every level for Zürich, Vaduz, Tallinn and Vladikavkaz", () => {
    const ways = (key: string) => chainOf(key).map((a) => [a.key, keys(a.key).length > 0]);
    expect(ways("bfs261")).toEqual([
      ["bfs261", true],
      ["zh", true],
      ["ch", true],
    ]);
    expect(ways("li7001")).toEqual([
      ["li7001", true],
      ["li", true],
    ]);
    expect(ways("ee0784").slice(0, 2)).toEqual([
      ["ee0784", true],
      ["ee", true],
    ]);
    expect(ways("ru-se-vladikavkaz")).toEqual([
      ["ru-se-vladikavkaz", true],
      ["ru-se", true],
      ["ru", true],
    ]);
  });
});
