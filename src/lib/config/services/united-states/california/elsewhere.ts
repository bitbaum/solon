/** Registering a company in another state while working in California. Official pages, read once. */
import type { ElsewhereByWant } from "../../elsewhere";
import type { TaskText } from "../../types";

const en = (text: string): TaskText => ({ en: text });
const link = (label: string, url: string) => ({ label: en(label), url });

export const CALIFORNIA_ELSEWHERE: ElsewhereByWant = {
  start: {
    readOn: "2026-12-31",
    stays: en(
      "Registering in another state does not take you out of California. While the company works here it also registers in California ($100 for a corporation, $70 for an LLC), pays California at least $800 a year (a new corporation is excused the first year), and registers with the city. You pay both states.",
    ),
    options: [
      {
        place: en("Delaware"),
        move: "delaware",
        cost: en(
          "Corporation: from $109 to form, then at least $225 a year. LLC: $110 to form, then $400 a year. You also need a registered agent there.",
        ),
        known: en(
          "Lawyers and commentators write that venture investors usually expect a Delaware corporation. That is their view, not an official rule.",
        ),
        links: [
          link("Delaware fees", "https://corpfiles.delaware.gov/Fee_Schedule/AugustFee2026.pdf"),
          link("Delaware yearly tax", "https://corp.delaware.gov/frtax/"),
          link(
            "What one lawyer writes on investors",
            "https://theinnovationattorney.com/dexit-in-2026-the-reincorporation-question-for-a-venture-backed-startup/",
          ),
        ],
      },
      {
        place: en("Texas"),
        cost: en(
          "Corporation or LLC: $300 to form. No franchise tax up to $2,650,000 of yearly revenue. You also need a registered agent there.",
        ),
        links: [
          link("Texas fees", "https://www.sos.texas.gov/business/fee-schedule"),
          link("Texas franchise tax", "https://comptroller.texas.gov/taxes/franchise/"),
        ],
      },
      {
        place: en("Nevada"),
        links: [link("Nevada Secretary of State", "https://www.nvsos.gov/")],
      },
      {
        place: en("Wyoming"),
        links: [link("Wyoming Secretary of State", "https://sos.wyo.gov/")],
      },
    ],
  },
};
