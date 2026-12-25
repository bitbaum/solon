import { describe, expect, it, vi } from "vitest";
import { kept } from "../kept";

describe("kept", () => {
  it("answers with what it has while it fetches the next one, once", async () => {
    let time = 0;
    let n = 0;
    const load = vi.fn(async () => ++n);
    const get = kept(load, 100, () => time);
    expect(await Promise.all([get(), get()])).toEqual([1, 1]);
    time = 101;
    expect(await Promise.all([get(), get()])).toEqual([1, 1]);
    await vi.waitFor(async () => expect(await get()).toBe(2));
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("keeps the old answer when a refresh fails, and never a failed first one", async () => {
    let time = 0;
    const load = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValueOnce("a")
      .mockRejectedValue(new Error("down"));
    const get = kept(load, 100, () => time);
    await expect(get()).rejects.toThrow("down");
    expect(await get()).toBe("a");
    time = 101;
    expect(await get()).toBe("a");
    await Promise.resolve();
    expect(await get()).toBe("a");
  });
});
