import type { ImgKey } from "../data/images";
import type { IconName } from "../components/ui/Icon";
import type { FaqPageKey } from "../data/faqPages";

export type Tone = "white" | "ivory" | "grey" | "navy" | "teal";
export type Link = [label: string, page: string, anchor?: string];

type Base = { tone?: Tone; eyebrow?: string; h?: string; d?: string };

export type Card = { icon?: IconName; img?: ImgKey; title: string; text: string; points?: string[]; link?: Link; tag?: string };
export type Panel = { label: string; tag?: string; title: string; text: string; points: string[]; img?: ImgKey; link?: Link };

export type Block = Base &
  (
    | { t: "intro"; lead: string; p: string[]; facts?: [string, string][]; img?: ImgKey }
    | { t: "cards"; items: Card[]; cols?: 2 | 3 | 4 }
    | { t: "tabs"; items: Panel[] }
    | { t: "explorer"; items: Panel[]; dynamicServices?: boolean }
    | { t: "accordion"; items: [string, string][]; faqPage?: FaqPageKey }
    | { t: "stats"; items: { value: number; suffix?: string; label: string; text?: string }[] }
    | { t: "process"; items: { title: string; text: string }[] }
    | { t: "feature"; img: ImgKey; quote: string; text?: string; points?: string[]; link?: Link }
    | { t: "split"; img: ImgKey; p: string[]; points?: string[]; link?: Link; reverse?: boolean }
    | { t: "tiers"; items: { name: string; tag: string; for: string; points: string[]; featured?: boolean; priceLabel?: string }[]; note?: string; dynamic?: boolean }
    | { t: "table"; head: string[]; rows: string[][]; note?: string }
    | { t: "form"; fields: string[]; groups?: [string, string[]][]; required?: string[]; cta: string; options?: Record<string, string[]>; aside?: { title: string; points: string[]; note?: string } }
    | { t: "list"; items: string[]; note?: string; files?: boolean }
    | { t: "partners"; emptyText?: string; link?: Link }
    | { t: "filter"; cats: string[]; items: { cat: string; title: string; text: string; meta?: string }[] }
    | { t: "marquee"; items: string[] }
    | { t: "columns"; items: { title: string; text: string }[]; link?: Link }
    | { t: "profile"; img: ImgKey; caption?: string; lead: string; p: string[];
        figures: { value: string; label: string; text: string }[];
        facts: { icon: IconName; title: string; text: string }[] }
  );
