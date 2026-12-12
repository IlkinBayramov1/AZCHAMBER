// Free Unsplash photos (unsplash.com/license). Before launch, replace non-Azerbaijan photos with licensed
// Azerbaijani photography: put files in /public/images and use e.g. src: "/images/port-alat.jpg".
const u = (id: string, w = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const IMG = {
  hero1: { src: u("photo-1785608150289-99a740c68e4f", 2400), alt: "Baku Flame Towers overlooking the Caspian Sea promenade" },
  hero2: { src: u("photo-1596306499300-0b7b1689b9f6", 2400), alt: "Aerial view of the Flame Towers in Baku" },
  hero3: { src: u("photo-1785608149335-fa1cd223097c", 2400), alt: "Baku cityscape reflected in calm water" },
  skyline: { src: u("photo-1596306499398-8d88944a5ec4"), alt: "Baku city skyline under a blue sky" },
  boulevard: { src: u("photo-1595980542930-9eea66620834"), alt: "Pedestrians near a glass building in Baku" },
  waterfront: { src: u("photo-1607207685777-0986a1eede0e"), alt: "Building on the Baku waterfront" },
  port: { src: u("photo-1691591765923-3bd6f12f4209"), alt: "Cargo ship and port cranes" },
  ship: { src: u("photo-1601311852860-1d8f42381551"), alt: "Cargo ship at sea" },
  containers: { src: u("photo-1559297434-fae8a1916a79"), alt: "Shipping containers at a logistics terminal" },
  conference: { src: u("photo-1540575467063-178a50c2df87"), alt: "Audience at a business conference" },
  stage: { src: u("photo-1587825140708-dfaf72ae4b04"), alt: "Speaker addressing a large audience" },
  meeting: { src: u("photo-1542744173-8e7e53415bb0"), alt: "Business presentation in a meeting room" },
  team: { src: u("photo-1556761175-b413da4baf72"), alt: "Business partners in discussion around a table" },
  office: { src: u("photo-1504384308090-c894fdcc538d"), alt: "Professionals working in an open office" },
  agriculture: { src: u("photo-1631641482600-b3448b29d17a"), alt: "Pomegranates growing on a tree" },
  wind: { src: u("photo-1508791290064-c27cc1ef7a9a"), alt: "Wind turbines on a green field" },
  factory: { src: u("photo-1581091212991-8891c7d4bd9b"), alt: "Engineers working in a manufacturing plant" },
  industry: { src: u("photo-1496247749665-49cf5b1022e9"), alt: "Interior of a large industrial facility" },
};

export type ImgKey = keyof typeof IMG;
