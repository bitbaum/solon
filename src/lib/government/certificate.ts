/**
 * A Delaware certificate of incorporation or of formation, with what the statute asks for and
 * nothing more: 8 Del. C. § 102(a) and 6 Del. C. § 18-201(a). The words are English because the
 * office that files it reads English.
 */
import type { CertificateKind } from "@/lib/config/services/move";
import type { Paper } from "@/lib/law/amend/letter-pdf";

export interface CertificateInput {
  name: string;
  agent: string;
  agentAddress: string;
  /** A corporation: authorised shares, and the par value of each, empty for shares without one. */
  shares: string;
  par: string;
  /** The incorporator of a corporation, or the authorised person of an LLC. */
  signer: string;
  /** The incorporator's mailing address; an LLC's certificate asks for none. */
  signerAddress: string;
}

export const NO_CERTIFICATE: CertificateInput = {
  name: "",
  agent: "",
  agentAddress: "",
  shares: "",
  par: "",
  signer: "",
  signerAddress: "",
};

const CORPORATE_WORDS =
  /(?<!\p{L})(association|company|corporation|club|foundation|fund|incorporated|institute|society|union|syndicate|limited|co|corp|inc|ltd)(?!\p{L})/iu;
const LLC_WORDS = /limited liability company|(?<!\p{L})(l\.l\.c\.|llc)(?!\p{L})/iu;

/** Whether the name carries a word the statute asks for. */
export const nameFits = (kind: CertificateKind, name: string): boolean =>
  (kind === "llc" ? LLC_WORDS : CORPORATE_WORDS).test(name);

/** The fields the certificate cannot do without that are still empty. */
export function certificateGaps(
  kind: CertificateKind,
  input: CertificateInput,
): (keyof CertificateInput)[] {
  const needed: (keyof CertificateInput)[] =
    kind === "llc"
      ? ["name", "agent", "agentAddress", "signer"]
      : ["name", "agent", "agentAddress", "shares", "signer", "signerAddress"];
  return needed.filter((field) => !input[field].trim());
}

export function certificate(kind: CertificateKind, input: CertificateInput): Paper {
  const v = Object.fromEntries(
    Object.entries(input).map(([k, value]) => [k, value.trim().replace(/\s+/g, " ")]),
  ) as unknown as CertificateInput;
  // "Example Inc." ends the sentence itself.
  const named = `${v.name}${v.name.endsWith(".") ? "" : "."}`;
  const office = `The address of the registered office in the State of Delaware is ${v.agentAddress}. The name of the registered agent at that address is ${v.agent}.`;
  if (kind === "llc")
    return {
      title: "CERTIFICATE OF FORMATION",
      body: [
        {
          kind: "paragraph",
          text: `FIRST: The name of the limited liability company is ${named}`,
        },
        { kind: "paragraph", text: `SECOND: ${office}` },
      ],
      signatures: [[v.signer, "Authorized Person"]],
    };
  const stock = v.par
    ? `each with a par value of $${v.par.replace(/^\$/, "")}`
    : "without par value";
  return {
    title: "CERTIFICATE OF INCORPORATION",
    body: [
      { kind: "paragraph", text: `FIRST: The name of the corporation is ${named}` },
      { kind: "paragraph", text: `SECOND: ${office}` },
      {
        kind: "paragraph",
        text: "THIRD: The purpose of the corporation is to engage in any lawful act or activity for which corporations may be organized under the General Corporation Law of Delaware.",
      },
      {
        kind: "paragraph",
        text: `FOURTH: The total number of shares of stock which the corporation shall have authority to issue is ${v.shares}, of one class, ${stock}.`,
      },
      {
        kind: "paragraph",
        text: `FIFTH: The name and mailing address of the incorporator are ${v.signer}, ${v.signerAddress}.`,
      },
    ],
    signatures: [[v.signer, "Incorporator"]],
  };
}
