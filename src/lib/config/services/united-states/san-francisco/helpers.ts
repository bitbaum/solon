/**
 * Organisations that help in San Francisco beside the authorities. Facts from
 * each one's own page, read on 2026-12-31; what a page does not say is left out.
 */
import type { Helper, NeedId } from "../../help";
import { en } from "../dealing";

const help = (
  id: string,
  name: string,
  needs: readonly NeedId[],
  url: string,
  does: string,
  more: { terms?: string; when?: string; where?: string; phone?: string; official?: true } = {},
): Helper => {
  const { terms, when, ...rest } = more;
  return {
    id: `help-sf-${id}`,
    name,
    needs,
    does: en(does),
    url,
    source: url,
    ...rest,
    ...(terms ? { terms: en(terms) } : {}),
    ...(when ? { when: en(when) } : {}),
  };
};

export const SAN_FRANCISCO_HELPERS: readonly Helper[] = [
  help(
    "glide",
    "GLIDE daily free meals",
    ["food"],
    "https://www.glide.org/programs/daily-free-meals/",
    "Free breakfast, lunch and dinner.",
    {
      terms: "Anyone. No form.",
      when: "Every day: 7:30 to 9:00, 11:30 to 1:00 and 3:30 to 5:00.",
      where: "330 Ellis St.",
    },
  ),
  help(
    "st-anthony-dining",
    "St. Anthony's Dining Room",
    ["food"],
    "https://www.stanthonysf.org/services/dining-room/",
    "Free meals, and free clothing and help getting an ID or birth certificate.",
    {
      when: "Every day: breakfast from 7:00, lunch 10:00 to 1:30.",
      where: "Golden Gate Ave. (the page gives both 121 and 150; ask)",
      phone: "(415) 241-2600",
    },
  ),
  help(
    "food-bank",
    "SF-Marin Food Bank",
    ["food"],
    "https://www.sfmfoodbank.org/find-food/",
    "Weekly free groceries, boxes for people 60 and over, and one-time emergency food.",
    {
      terms: "Help is given whatever your status; it is not asked.",
      phone: "415-282-1900",
    },
  ),
  help(
    "meals-on-wheels",
    "Meals on Wheels San Francisco",
    ["food", "age"],
    "https://www.mowsf.org/",
    "Meals for older people, brought home.",
    {
      where: "2230 Jerrold Ave.",
      phone: "415-920-1111",
    },
  ),
  help(
    "family-access",
    "Family Access Points (Hamilton Families)",
    ["sleep"],
    "https://hamiltonfamilies.org/get-help",
    "The way into shelter for a family with a child under 18. Compass: 37 Grove St.; also 2871 Mission St. and 1641 LaSalle Ave.",
    {
      when: "Monday to Friday. Call first: the hours differ between pages.",
      where: "37 Grove St.",
      phone: "415-644-0151",
    },
  ),
  help(
    "larkin",
    "Larkin Street Youth Services",
    ["sleep", "food"],
    "https://larkinstreetyouth.org/get-help/",
    "For people aged 18 to 24: drop-in with meals, showers and a way into shelter.",
    {
      where: "134 Golden Gate Ave.",
      phone: "(415) 673-0911",
    },
  ),
  help(
    "svdp",
    "St. Vincent de Paul Society of San Francisco",
    ["sleep", "violence"],
    "https://svdp-sf.org/",
    "Runs shelters, and for people fleeing violence at home the Riley Center with a shelter.",
    {
      when: "The violence help line answers day and night.",
      where: "1175 Howard St.",
      phone: "415-255-0165",
    },
  ),
  help(
    "gubbio",
    "The Gubbio Project",
    ["sleep"],
    "https://www.thegubbioproject.org/",
    "A quiet place to rest and sleep in the daytime, in a church.",
    {
      when: "Monday to Friday, 7 am to 7 pm.",
      where: "1661 15th St.",
      phone: "415-861-5848",
    },
  ),
  help(
    "clinic-by-the-bay",
    "Clinic by the Bay",
    ["doctor"],
    "https://www.clinicbythebay.org/",
    "Free primary and dental care for adults without insurance, by volunteers.",
    {
      terms: "By appointment only.",
      where: "35 Onondaga Ave.",
      phone: "(415) 405-0222",
    },
  ),
  help(
    "st-anthony-medical",
    "St. Anthony's Medical Clinic",
    ["doctor"],
    "https://www.stanthonysf.org/services/medical-clinic/",
    "A medical clinic with some drop-in hours.",
    {
      when: "Monday, Tuesday, Thursday, Friday 8:00 to 4:30, Wednesday 8 to 12.",
      where: "150 Golden Gate Ave., 2nd floor",
      phone: "(415) 241-8320",
    },
  ),
  help(
    "eviction-defense",
    "Eviction Defense Collaborative",
    ["rent"],
    "https://evictiondefense.org/legal-assistance-services/",
    "Free lawyers for people facing eviction. With court papers, go at once.",
    {
      when: "Drop-in Monday, Tuesday, Wednesday and Friday, 10 to 11:30 and 1 to 2:30.",
      where: "976 Mission St.",
      phone: "(415) 659-9184",
    },
  ),
  help(
    "tenants-union",
    "San Francisco Tenants Union",
    ["rent"],
    "https://sftu.org/drop-in-clinic/",
    "A drop-in clinic where tenants help each other understand their rights. Not legal advice, and not for court summons.",
    {
      terms: "Members and others are welcome.",
      where: "558 Capp St.",
      phone: "(415) 282-6622",
    },
  ),
  help(
    "housing-rights",
    "Housing Rights Committee of San Francisco",
    ["rent"],
    "https://www.hrcsf.org/",
    "Advice for tenants, for now only by phone and online.",
    {
      phone: "415-703-8644",
    },
  ),
  help(
    "open-door-legal",
    "Open Door Legal",
    ["rent", "money", "papers"],
    "https://opendoorlegal.org/",
    "Free legal help on housing, income, family and immigration.",
    {
      when: "10 to 12 and 1 to 4.",
      where: "374 Ellis St.",
      phone: "(415) 735-4124",
    },
  ),
  help(
    "oceia",
    "Office of Civic Engagement and Immigrant Affairs",
    ["papers"],
    "https://www.sf.gov/get-immigration-legal-help",
    "The city's office that points to free immigration legal help.",
    {
      official: true,
      phone: "415-554-0600",
    },
  ),
  help(
    "catholic-charities",
    "Catholic Charities San Francisco",
    ["papers", "money", "age"],
    "https://catholiccharitiessf.org/",
    "Legal help with immigration and services for older people. It warns people about scams.",
    {
      where: "990 Eddy St.",
      phone: "(415) 972-1200",
    },
  ),
  help(
    "woman-inc",
    "W.O.M.A.N., Inc.",
    ["violence"],
    "https://www.womaninc.org/",
    "A help line for people facing violence at home.",
    {
      when: "Day and night.",
      phone: "877-384-3578",
    },
  ),
  help(
    "asian-womens-shelter",
    "Asian Women's Shelter",
    ["violence"],
    "https://www.sfaws.org/",
    "Help and shelter at a secret address, in many languages, also for people who were trafficked.",
    {
      when: "Day and night.",
      phone: "1-877-751-0880",
    },
  ),
  help(
    "cuav",
    "CUAV",
    ["safety", "violence"],
    "https://www.cuav.org/",
    "For LGBTQ people who have faced violence: peer counselling and safety planning.",
    {
      where: "427 South Van Ness Ave.",
      phone: "(415) 777-5500",
    },
  ),
  help(
    "suicide-prevention",
    "San Francisco Suicide Prevention",
    ["talk"],
    "https://www.sfsuicide.org/",
    "A crisis line. Text 415-200-2920.",
    {
      terms: "Free.",
      when: "Day and night.",
      phone: "(415) 781-0500",
    },
  ),
  help(
    "friendship-line",
    "Friendship Line",
    ["talk", "age"],
    "https://www.ioaging.org/friendship-line/",
    "A line to talk, for people 60 and over, adults with disabilities and carers. Other languages have their own numbers on the page.",
    {
      terms: "Free.",
      when: "Day and night.",
      phone: "888-670-1360",
    },
  ),
  help(
    "legal-aid-at-work",
    "Legal Aid at Work",
    ["work"],
    "https://legalaidatwork.org/",
    "Free help for workers with their rights at work.",
    {
      where: "180 Montgomery St., Suite 600",
      phone: "415-864-8848",
    },
  ),
  help(
    "openhouse",
    "Openhouse",
    ["age"],
    "https://www.openhousesf.org/",
    "Services for older LGBTQ people, also help finding housing.",
    {
      where: "65 Laguna St.",
      phone: "415-296-8995",
    },
  ),
];
