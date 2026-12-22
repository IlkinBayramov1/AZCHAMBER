"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { getPublicMembers } from "../../api/public.api";
import type { PublicMemberItem } from "../../api/public.api";
import { SECTOR_ICON } from "../../data/members";
import type { Sector } from "../../data/members";
import Icon from "../../components/ui/Icon";
import Select from "../../components/ui/Select";
import PageMeta from "../../components/ui/PageMeta";
import "./Members.css";

const ALL = "All";

function MemberTileContent({ m }: { m: PublicMemberItem }) {
  if (m.logoUrl) {
    return <img src={m.logoUrl} alt={m.name} loading="lazy" decoding="async" />;
  }
  const icon = (m.sector && m.sector in SECTOR_ICON ? SECTOR_ICON[m.sector as Sector] : "building");
  return (
    <span className="logo-tile__fallback">
      <Icon name={icon} size={22} />
      <strong>{m.name}</strong>
      <small>{[m.sector, m.city || m.country].filter(Boolean).join(" · ")}</small>
    </span>
  );
}

export default function Members() {
  const router = useRouter();
  const pathname = usePathname() ?? "/members";
  const params = useSearchParams();
  const fromUrl = params?.get("sector") ?? null;

  const [members, setMembers] = useState<PublicMemberItem[] | null>(null);
  const [query, setQuery] = useState(params?.get("q") ?? "");
  const [sector, setSector] = useState(fromUrl || ALL);

  useEffect(() => {
    let active = true;
    getPublicMembers()
      .then((res) => {
        if (active) setMembers(res.members);
      })
      .catch(() => {
        if (active) setMembers([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const usedSectors = useMemo(() => {
    if (!members) return [] as string[];
    return Array.from(
      new Set(members.map((m) => m.sector?.trim()).filter((x): x is string => Boolean(x)))
    ).sort((a, b) => a.localeCompare(b));
  }, [members]);

  const effectiveSector = sector !== ALL && members !== null && !usedSectors.includes(sector) ? ALL : sector;

  const pickSector = (s: string) => {
    setSector(s);
    const next = new URLSearchParams(params?.toString() ?? "");
    if (s === ALL) next.delete("sector");
    else next.set("sector", s);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const list = useMemo(() => {
    if (!members) return [] as PublicMemberItem[];
    const q = query.trim().toLowerCase();
    return members
      .filter((m) => {
        const matchesSector = effectiveSector === ALL || m.sector === effectiveSector;
        const haystack = `${m.name} ${m.sector ?? ""} ${m.country} ${m.city ?? ""}`.toLowerCase();
        return matchesSector && (!q || haystack.includes(q));
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [members, query, effectiveSector]);

  return (
    <div className="page page--members">
      <PageMeta
        title="All members"
        description="Hungarian, Azerbaijani and other companies and organisations that are members of AZCHAM, the Azerbaijan Chamber of Commerce in Hungary."
      />
      <div className="wrap members">
        <h1 className="visually-hidden">All members</h1>

        <div className="members-bar" role="search">
          <label className="members-search">
            <span className="visually-hidden">Search members</span>
            <Icon name="search" size={20} />
            <input
              type="search"
              className="input"
              placeholder="Search members by name, sector or country"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <Select
            className="members-filter"
            label="Filter by sector"
            value={effectiveSector}
            onChange={pickSector}
            options={[{ value: ALL, label: "All sectors" }, ...usedSectors]}
          />
        </div>

        <p className="visually-hidden" aria-live="polite">{list.length} members shown</p>

        {members === null ? (
          <p className="members-empty">Loading verified members…</p>
        ) : !members.length ? (
          <p className="members-empty">No verified member companies are published yet.</p>
        ) : list.length ? (
          <ul className="logo-grid" key={effectiveSector}>
            {list.map((m, i) => (
              <li key={m.id} className="logo-tile" title={m.name} style={{ ["--i" as string]: Math.min(i, 18) }}>
                {m.website ? (
                  <a href={m.website} target="_blank" rel="noreferrer" aria-label={`${m.name} (opens in a new tab)`}>
                    <MemberTileContent m={m} />
                  </a>
                ) : (
                  <div className="logo-tile__inner">
                    <MemberTileContent m={m} />
                  </div>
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
