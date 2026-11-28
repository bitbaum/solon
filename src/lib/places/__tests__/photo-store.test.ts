import { describe, expect, it, vi } from "vitest";
import { crosswalked } from "@/lib/config/places/crosswalks";
import {
  commonsUrl,
  photoBytes,
  photoStep,
  photoUrl,
  legacyObjectKeyFor,
  objectKeyFor,
  placePhotoBase,
  shownWidths,
  type PhotoBytes,
  type PhotoKeep,
} from "../photo-store";
import type { PlacePhoto } from "../place-photo";

const photo: PlacePhoto = {
  file: "Cervino cloud.jpg",
  page: "https://commons.wikimedia.org/wiki/File:Cervino_cloud.jpg",
  src: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Cervino_cloud.jpg/1920px-Cervino_cloud.jpg",
  width: 1920,
  height: 1280,
  author: "A",
  license: "CC BY-SA 4.0",
  licenseUrl: null,
  shape: "photo",
};

/** A keep in memory. */
function memoryKeep() {
  const rows = new Map<string, PhotoBytes>();
  const keep: PhotoKeep = {
    get: async (key) => rows.get(key) ?? null,
    put: async (key, _url, read) => void rows.set(key, read),
  };
  return { keep, rows };
}

describe("photo addresses", () => {
  const inBucket = new Set<string>();
  const has = (key: string) => inBucket.has(key);

  it("serves through Solon's route while no public base is set", () => {
    expect(placePhotoBase(undefined, undefined)).toBeNull();
    expect(photoUrl(photo, 960, null, () => true)).toBe("/api/place-photo/960/Cervino%20cloud.jpg");
  });

  it("uses the route for a photograph the bucket is not known to hold", () => {
    const base = placePhotoBase("https://media.example/", undefined);
    expect(base).toBe("https://media.example");
    expect(photoUrl(photo, 1000, base, has)).toBe("/api/place-photo/1280/Cervino%20cloud.jpg");
  });

  it("points straight at the bucket once it holds that photograph at that width", () => {
    inBucket.add(objectKeyFor("Cervino cloud.jpg@1280"));
    const url = photoUrl(photo, 1000, "https://media.example", has);
    expect(url).toBe(`https://media.example/${objectKeyFor("Cervino cloud.jpg@1280")}`);
    // Another width of the same photograph is not there yet.
    expect(photoUrl(photo, 1920, "https://media.example", has)).toMatch(/^\/api\/place-photo\//);
  });

  it("keeps every photograph on the route with the kill switch", () => {
    expect(placePhotoBase("https://media.example", "0")).toBeNull();
  });

  it("names objects so the public address needs no decoding", () => {
    for (const file of ["Cervino cloud.jpg", "Zürich @ night (1).jpg", "100%_ü+é.png"]) {
      const key = objectKeyFor(`${file}@960`);
      expect(key).toMatch(/^place-photos\/v2\/[0-9a-f]{24}\/960$/);
      expect(encodeURI(key)).toBe(key);
    }
    expect(objectKeyFor("a.jpg@960")).not.toBe(objectKeyFor("b.jpg@960"));
    // The width is the part after the LAST @: a file name may hold one.
    expect(objectKeyFor("x@y.jpg@500")).toMatch(/\/500$/);
    expect(legacyObjectKeyFor("Cervino cloud.jpg@960")).toBe("place-photos/Cervino cloud.jpg@960");
  });

  it("names the widths a page draws, which the bucket must hold", () => {
    expect(shownWidths(photo)).toEqual([960, 1920]);
    expect(shownWidths({ shape: "banner" })).toEqual([1920]);
  });
});

describe("photo store", () => {
  it("serves a request at the next width Wikimedia keeps", () => {
    expect(photoStep(400)).toBe(500);
    expect(photoStep(960)).toBe(960);
    expect(photoStep(3000)).toBe(1920);
    expect(photoUrl(photo, 1000)).toBe("/api/place-photo/1280/Cervino%20cloud.jpg");
    expect(commonsUrl(photo, 500)).toMatch(/\/500px-Cervino_cloud\.jpg$/);
  });

  it("reads Commons once, then answers from the store", async () => {
    const { keep, rows } = memoryKeep();
    const fetchImpl = vi.fn(
      async () =>
        new Response(new Uint8Array([1, 2, 3]), { headers: { "content-type": "image/jpeg" } }),
    );
    const first = await photoBytes(keep, photo, 960, fetchImpl as unknown as typeof fetch);
    expect(first?.bytes.length).toBe(3);
    expect(rows.has("Cervino cloud.jpg@960")).toBe(true);
    await photoBytes(keep, photo, 960, fetchImpl as unknown as typeof fetch);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("does not keep what is not an image", async () => {
    const { keep, rows } = memoryKeep();
    const fetchImpl = async () =>
      new Response("<html>", { headers: { "content-type": "text/html" } });
    expect(await photoBytes(keep, photo, 500, fetchImpl as unknown as typeof fetch)).toBeNull();
    expect(rows.size).toBe(0);
  });
});

describe("identifier crosswalks", () => {
  it("reads a canton's FSO number as its ISO 3166-2 code", () => {
    expect(crosswalked("bfs_canton:1")).toEqual(["iso_3166_2:CH-ZH"]);
    expect(crosswalked("bfs_canton:26")).toEqual(["iso_3166_2:CH-JU"]);
    expect(crosswalked("iso_3166_2:CH-ZH")).toEqual([]);
  });
});
