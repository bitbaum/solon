import { describe, expect, it } from "vitest";
import {
  directory,
  httpsUrl,
  officeFromCityPage,
  officesFromDirectory,
  servicesFromRegister,
} from "../zurich/parse";

describe("reading Zürich's authorities", () => {
  it("keeps offices and their channels, never the people in them", () => {
    const desk = (phone: string) => ({ type: "authority", title: "Rechtsdienst", phone });
    const offices = directory(
      officesFromDirectory({
        rootOrganisations: [
          {
            type: "group",
            title: "Exekutive",
            organisations: [
              {
                type: "group",
                title: "Kantonale Verwaltung",
                organisations: [
                  {
                    type: "authority",
                    title: "Steueramt",
                    phone: "1",
                    members: [{ name: "Erika Muster" }],
                    organisations: [desk("2")],
                    electronicContacts: [
                      {
                        title: "Personalverfahren (HR)",
                        relevantChannel: { linkTitle: "IncaMail" },
                      },
                      {
                        title: "Eingaben",
                        relevantChannel: { linkTitle: "Zürikonto", link: "https://zh.ch/k" },
                      },
                    ],
                  },
                  {
                    type: "authority",
                    title: "Hochbauamt",
                    phone: "3",
                    organisations: [desk("4")],
                  },
                ],
              },
            ],
          },
        ],
      }),
    );
    expect(offices.map((o) => o.slug)).toEqual([
      "steueramt",
      "rechtsdienst-steueramt",
      "hochbauamt",
      "rechtsdienst-hochbauamt",
    ]);
    expect(offices[0]!.filing).toEqual([
      { title: "Eingaben", channel: "Zürikonto", channelUrl: "https://zh.ch/k" },
    ]);
    expect(JSON.stringify(offices)).not.toContain("Muster");
  });

  it("reads a city office's contact block", () => {
    const html = `<meta property="og:title" content="Bev&#246;lkerungsamt"><stzh-contact heading="x" street="[&quot;Stadthausquai 17&quot;]" postal-code="8001" location="Z&#252;rich" numbers="[{&quot;type&quot;:&quot;tel&quot;,&quot;number&quot;:&quot;+41 44&quot;}]"></stzh-contact>`;
    expect(officeFromCityPage(html, "https://www.stadt-zuerich.ch/de/prd/bva.html")).toMatchObject({
      name: "Bevölkerungsamt",
      code: "BVA",
      phone: "+41 44",
      address: ["Bevölkerungsamt", "Stadthausquai 17", "8001 Zürich"],
    });
  });

  it("offers only services a person can start, and only safe links", () => {
    const service = (id: string, url: string) => ({
      id: `eszh-leistung-${id}`,
      title: id,
      topic: ["t"],
      serviceUrls: [{ label: "Los", url }],
    });
    const out = servicesFromRegister(
      {
        services: [
          service("1", "/srv1"),
          service("2", "kein entry point"),
          service("3", "javascript:x"),
        ],
      },
      [{ serviceId: "eszh-leistung-1", agovLevel: "AGOV400", serviceDepartment: "Amt (bva)" }],
      [{ topicId: "t", title: "Wohnen" }],
    );
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({
      id: "1",
      office: "BVA",
      officeName: "Amt",
      login: 400,
      topics: ["Wohnen"],
      links: [{ url: "https://www.stadt-zuerich.ch/srv1" }],
    });
    expect(httpsUrl("javascript:alert(1)")).toBeUndefined();
  });
});
