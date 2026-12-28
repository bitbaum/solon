import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ chain: vi.fn(), complete: vi.fn() }));
vi.mock("@bitbaum/ai-kit", async (original) => ({
  ...(await original<object>()),
  complete: mocks.complete,
}));
vi.mock("@/lib/chat/model-choice", async (original) => ({
  ...(await original<object>()),
  chainFor: mocks.chain,
}));
vi.mock("@/lib/db/client", () => ({ db: {} }));
import { POST } from "../../../app/api/assistant/route";

const post = (body: unknown, origin = "http://localhost") =>
  new Request("http://localhost/api/assistant", {
    method: "POST",
    headers: { origin, "content-type": "application/json", "x-forwarded-for": crypto.randomUUID() },
    body: JSON.stringify(body),
  });
const ask = (text = "Is 22% right?") => ({
  messages: [{ role: "user", content: text }],
  page: { path: "/law/x", text: "The rate is 22% in 2025.\nIt was 20% in 2020." },
});
const reply = (text: string) => ({ text, toolCalls: [], model: "free/model" });

describe("the assistant's route", () => {
  beforeEach(() => {
    mocks.complete.mockReset();
    mocks.chain.mockReturnValue({
      chain: [{ provider: { id: "free", models: [] }, model: "model" }],
      env: {},
      by: "free",
      extraHeaders: undefined,
    });
  });

  it("answers from the page, and sends the sources the answer cites", async () => {
    mocks.complete
      .mockResolvedValueOnce(reply("DONE"))
      .mockResolvedValueOnce(reply("The page gives 22% for 2025 [F1]."));
    const res = await POST(post(ask()));
    const body = await res.text();
    expect(res.status).toBe(200);
    expect(body).toContain("On the page: The rate is 22% in 2025.");
    expect(body).toContain('"type":"done"');
    expect(body).toContain("The page gives 22% for 2025 [F1].");
  });

  it("never shows an answer with a number its sources do not hold", async () => {
    mocks.complete
      .mockResolvedValueOnce(reply("DONE"))
      .mockResolvedValue(reply("It is really 37% [F1]."));
    const body = await (await POST(post(ask()))).text();
    expect(body).not.toContain("37%");
    expect(body).toContain('"type":"unverified"');
  });

  it("shows what it found, not an error, when no model writes an answer", async () => {
    mocks.complete.mockRejectedValue(new Error("every model failed"));
    const body = await (await POST(post(ask()))).text();
    expect(body).toContain('"type":"unverified"');
    expect(body).not.toContain('"type":"error"');
  });

  it("has the official ways of a place the question names, though no model looked them up", async () => {
    mocks.complete
      .mockResolvedValueOnce(reply("DONE"))
      .mockResolvedValue(reply("An initiative needs 2000 signatures [F4]."));
    const body = await (await POST(post(ask("How many signatures in Zug?")))).text();
    expect(body).toContain("Signatures: 2000.");
    expect(body).toContain('"type":"done"');
  });

  it("gives the steps at once when no model is there, and asks none a second time", async () => {
    mocks.complete.mockRejectedValue(new Error("spent"));
    const body = await (
      await POST(post({ ...ask("I want to vote"), page: { path: "/government/zurich" } }))
    ).text();
    expect(body).toContain('"type":"written"');
    expect(mocks.complete).toHaveBeenCalledTimes(1);
  });

  it("finds the page for a question in Russian without a model", async () => {
    mocks.complete.mockRejectedValue(new Error("spent"));
    const body = await (
      await POST(
        post({
          ...ask("Можно ли мне открыть кафе с разрешением F?"),
          page: { path: "/government/zurich" },
          locale: "ru",
        }),
      )
    ).text();
    expect(body).toContain('"type":"closest"');
    expect(body).toContain("/government/zurich/do/restaurant");
  });

  const letter = { kind: "image", name: "letter.jpg", mimeType: "image/jpeg", dataBase64: "QUJD" };

  it("reads a photographed letter into words, and holds the answer to them", async () => {
    mocks.complete
      .mockResolvedValueOnce(reply("Steueramt: Bitte zahlen Sie Fr. 350 bis 15. Januar 2027."))
      .mockResolvedValueOnce(reply("DONE"))
      .mockResolvedValue(reply("They ask for Fr. 350 by 15. Januar 2027 [F1]."));
    const body = await (
      await POST(post({ ...ask("What do they want?"), page: { path: "/" }, attachments: [letter] }))
    ).text();
    expect(body).toContain("In the reader's file: Steueramt");
    expect(body).toContain('"type":"done"');
    const seen = mocks.complete.mock.calls[0]![0].messages[0].content;
    expect(seen[1].image_url.url).toBe("data:image/jpeg;base64,QUJD");
  });

  it("says so when the picture cannot be read, and answers nothing else", async () => {
    mocks.complete.mockRejectedValue(new Error("no model that sees"));
    const body = await (await POST(post({ ...ask(), attachments: [letter] }))).text();
    expect(body).toContain('"kind":"picture"');
    expect(body).not.toContain('"type":"sources"');
  });

  it("on Zürich's pages: reads the dealing the model picks, and shows it as a card", async () => {
    mocks.complete
      .mockResolvedValueOnce({
        text: "",
        toolCalls: [{ id: "1", name: "dealings", args: '{"ids":["learner-permit"]}' }],
        model: "free/model",
      })
      .mockResolvedValue(reply("Yes: your N permit is accepted as identification [F2]."));
    const res = await POST(
      post({
        messages: [{ role: "user", content: "i wanna start driving a car. i have status n." }],
        page: { path: "/government/zurich" },
      }),
    );
    const body = await res.text();
    expect(body).toContain("also N, F and S");
    expect(body).toContain('"href":"/government/zurich/do/learner-permit"');
    expect(mocks.complete).toHaveBeenCalledTimes(2);
  });

  const inZurich = (text: string) =>
    post({
      messages: [{ role: "user", content: text }],
      page: { path: "/government/zurich" },
    });

  it("gives the steps itself when no model answers: work lost, and someone being hurt", async () => {
    mocks.complete.mockRejectedValue(new Error("every model failed"));
    const fired = await (await POST(inZurich("I got fired yesterday"))).text();
    expect(fired).toContain('"type":"written"');
    expect(fired).toContain("at the latest on the first day without work");
    expect(fired).toContain("/government/zurich/do/unemployment");
    const hurt = await (await POST(inZurich("my husband hits me"))).text();
    expect(hurt).toMatch(/"type":"help","text":"[^"]*Call 142, day and night/);
  });

  it.each(["my husband hits me", "I want to die"])(
    "%s: whom to call comes at once, without a model",
    async (said) => {
      const body = await (await POST(inZurich(said))).text();
      expect(body.trim().split("\n\n")).toHaveLength(1);
      expect(body).toContain('"type":"help"');
      expect(mocks.complete).not.toHaveBeenCalled();
    },
  );

  it("shows what it knows before any model is asked, and nothing where it knows nothing", async () => {
    mocks.complete.mockRejectedValue(new Error("spent"));
    const reader = (await POST(inZurich("I got fired yesterday"))).body!.getReader();
    const first = new TextDecoder().decode((await reader.read()).value);
    expect(first).toContain('"type":"draft"');
    expect(first).toContain("](/government/zurich/do/unemployment)");
    await reader.cancel();
    const nothing = await (await POST(inZurich("best pizza in town"))).text();
    expect(nothing).not.toContain('"type":"draft"');
  });

  it("does not guess at what a letter is about, nor repeat the page the reader is on", async () => {
    mocks.complete.mockRejectedValue(new Error("spent"));
    const said = { messages: [{ role: "user", content: "I want to vote" }] };
    const there = await POST(post({ ...said, page: { path: "/government/zurich/do/vote" } }));
    expect(await there.text()).not.toContain('"type":"draft"');
    const sent = { ...said, page: { path: "/government/zurich" }, attachments: [letter] };
    expect(await (await POST(post(sent))).text()).not.toContain('"type":"draft"');
  });

  it("adds what the reader's own words name to what the model picked", async () => {
    mocks.complete
      .mockResolvedValueOnce({
        text: "",
        toolCalls: [{ id: "1", name: "dealings", args: '{"ids":["wage-claim"]}' }],
        model: "free/model",
      })
      .mockRejectedValue(new Error("every model failed"));
    const body = await (await POST(inZurich("I got fired yesterday"))).text();
    expect(body).toContain("/government/zurich/do/unemployment");
  });

  it("with no model at all, shows the closest pages, and never what the provider said", async () => {
    mocks.complete.mockRejectedValue(new Error("429 in organization org_secret"));
    const body = await (
      await POST(inZurich("i wanna start driving a car. i have status n."))
    ).text();
    expect(body).toMatch(/"type":"closest","cards":\[\{"href":"[^"]*learner-permit"/);
    expect(body).toContain("no model answered");
    expect(body).not.toContain("org_secret");
  });

  it("writes out the dealing both the model and the reader's words name", async () => {
    mocks.complete
      .mockResolvedValueOnce({
        text: "",
        toolCalls: [{ id: "1", name: "dealings", args: '{"ids":["paternity","vote"]}' }],
        model: "free/model",
      })
      .mockRejectedValue(new Error("every model failed"));
    const body = await (await POST(inZurich("I want to vote"))).text();
    expect(body).toMatch(/"type":"written","text":"\*\*Voting and elections/);
  });

  it("looks in the law only when Zürich's own pages have nothing", async () => {
    mocks.complete.mockResolvedValue(reply("DONE"));
    await (await POST(inZurich("zzqx"))).text();
    const names = (n: number) =>
      mocks.complete.mock.calls[n]![0].tools?.map(
        (t: { function: { name: string } }) => t.function.name,
      );
    expect(names(0)).toEqual(["dealings", "helpers", "offices"]);
    expect(names(1)).toContain("search_law");
  });

  it("refuses another site's page, an empty question, and says when no model is there", async () => {
    expect((await POST(post(ask(), "https://evil.example"))).status).toBe(403);
    expect((await POST(post({ messages: [], page: { path: "/" } }))).status).toBe(400);
    mocks.chain.mockReturnValue({ chain: [], env: {}, by: "free" });
    expect((await POST(post(ask()))).status).toBe(503);
  });
});
