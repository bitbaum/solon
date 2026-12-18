import { SpendSafety } from "@bitbaum/adminkit/react";
import { OfficeFrame, gate } from "@/components/manage/office";
import { brand } from "@/lib/brand/brand";
import { solonSpendSafety } from "@/lib/money/spend";

export const dynamic = "force-dynamic";
export const metadata = {
  title: `Spending safety — Manage ${brand.name}`,
  robots: { index: false },
};

const PATHS = {
  "paid-models": {
    name: "Paid models",
    what: `${brand.name} passes no paid model to any chain and its daily paid allowance is zero, so no call can be billed to it. This changes only when a plan is sold.`,
  },
  chat: {
    name: "Chat and law answers",
    what: "Free models only, through Groq and OpenRouter. On a free plan nothing is billed; whether an account is on a paid plan is not visible from here.",
  },
  search: {
    name: "Web research for the law chat",
    what: "Brave or Tavily, when a key is set. SearXNG on the box costs nothing.",
  },
  mail: { name: "Email", what: "Sign-in codes and replies through Resend." },
  photos: {
    name: "Place photographs",
    what: "Stored on Cloudflare R2 when its keys are set; the account's plan decides what is billed.",
  },
  "own-key": {
    name: "A reader's own key",
    what: `Billed to the reader by their provider, never to ${brand.name}.`,
  },
};

const num = (n: number) => n.toLocaleString("en-GB");
const line = (c: { calls: number; inputTokens: number; outputTokens: number }) =>
  `${num(c.calls)} calls · ${num(c.inputTokens)} tokens in · ${num(c.outputTokens)} tokens out`;

/** Can anything cost this app money today? Read from the running settings; names, never values. */
export default async function ManageSpendSafety() {
  const editor = await gate("money");
  const s = solonSpendSafety();
  return (
    <OfficeFrame
      current="money"
      editor={editor}
      lead={`Every way ${brand.name} could run up a bill, read from its settings right now.`}
    >
      <SpendSafety
        product={brand.name}
        safety={s}
        paths={PATHS}
        caps={[
          { label: brand.name, line: line(s.caps.solon) },
          { label: "All apps together", line: line(s.caps.fleet) },
        ]}
        capsNote={`Both must have room before a paid call is made; a call over a cap is not made. ${brand.name}'s is zero.`}
        free={[
          `A reader's model choice: a request can only reorder ${brand.name}'s free models, never add a paid one.`,
        ]}
      />
    </OfficeFrame>
  );
}
