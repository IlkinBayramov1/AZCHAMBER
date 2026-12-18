"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MEMBERS, SECTORS } from "../../data/members";
import type { Member } from "../../data/members";
import Icon from "../../components/ui/Icon";
import Select from "../../components/ui/Select";
import PageMeta from "../../components/ui/PageMeta";
import "./Members.css";

const ALL = "All";
const USED_SECTORS = SECTORS.filter((s) => MEMBERS.some((m) => m.logo && m.sector === s));

/** Only members with a logo file are listed. */
const WITH_LOGO = MEMBERS.filter((m) => m.logo);

function Logo({ m }: { m: Member }) {
  return <img src={m.logo} alt={m.name} loading="lazy" decoding="async" />;
}

export default function Members() {
  const router = useRouter();
  const pathname = usePathname() ?? "/members";
  const params = useSearchParams();
  const [query, setQuery] = useState(params?.get("q") ?? "");
  const fromUrl = params?.get("sector") ?? null;
  const [sector, setSector] = useState(fromUrl && USED_SECTORS.some((s) => s === fromUrl) ? fromUrl : ALL);

  const pickSector = (s: string) => {
    setSector(s);
    const next = new URLSearchParams(params?.toString() ?? "");
    if (s === ALL) next.delete("sector");
    else next.set("sector", s);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WITH_LOGO.filter((m) => (sector === ALL || m.sector === sector) && (!q || m.name.toLowerCase().includes(q)))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [query, sector]);

  return (
    <div className="page page--members">
      <PageMeta title="All members" description="Hungarian, Azerbaijani and other companies and organisations that are members of AZCHAM, the Azerbaijan Chamber of Commerce in Hungary." />
      <div className="wrap members">
        <h1 className="visually-hidden">All members</h1>

        <div className="members-bar" role="search">
          <label className="members-search">
            <span className="visually-hidden">Search members</span>
            <Icon name="search" size={20} />
            <input
              type="search"
              className="input"
              placeholder="Search members by name"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <Select
            className="members-filter"
            label="Filter by sector"
            value={sector}
            onChange={pickSector}
            options={[{ value: ALL, label: "All sectors" }, ...USED_SECTORS]}
          />
        </div>

        <p className="visually-hidden" aria-live="polite">{list.length} members shown</p>

        {list.length ? (
          <ul className="logo-grid" key={sector}>
            {list.map((m, i) => (
              <li key={m.name} className="logo-tile" title={m.name} style={{ ["--i" as string]: Math.min(i, 18) }}>
                {m.website ? (
                  <a href={m.website} target="_blank" rel="noreferrer" aria-label={`${m.name} (opens in a new tab)`}>
                    <Logo m={m} />
                  </a>
                ) : (
                  <Logo m={m} />
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="members-empty">No members match your search. Try another name or sector.</p>
        )}
      </div>
    </div>
  );
}
