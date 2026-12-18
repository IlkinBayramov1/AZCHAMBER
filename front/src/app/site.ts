/**
 * Site-wide settings. Fill these in before launch.
 * Social links with an empty URL are not shown anywhere on the site.
 */
export const SITE = {
  name: "AZCHAM",
  fullName: "Azerbaijan Chamber of Commerce in Hungary",
  url: "https://www.azchamber.az", // TODO: confirm the production domain
  defaultDescription:
    "AZCHAM is an independent business association in Budapest. It helps Hungarian and Azerbaijani companies find partners, trade and invest in each other's markets.",
  /** Contact details shown on the Contact page. Empty values show "To be announced". */
  contact: {
    address: "Hieronica Kft. office address: Törökvész út 12/B, 2. em. 1. ajtó, H-1022",
    mapQuery: "",
    phone: "+447577353212", // e.g. "+36 1 000 0000"
    email: "contact@azchamber.hu",
    hours: "Monday–Friday",
    languages: "English, Hungarian, Azerbaijani",
  },
  social: [
    { label: "LinkedIn", url: "" },
    { label: "Facebook", url: "" },
    { label: "Instagram", url: "" },
    { label: "YouTube", url: "" },
  ],
} as const;
