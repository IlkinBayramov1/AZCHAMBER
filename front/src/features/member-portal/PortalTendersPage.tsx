"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "../../app/providers";
import {
  createPortalTender,
  deletePortalTender,
  getPortalTenders,
  STANDARD_SECTORS,
  TENDER_REQUEST_TYPES,
  updatePortalTenderStatus,
} from "../../api/portal.api";
import type { PortalTenderItem } from "../../api/portal.api";

export default function PortalTendersPage() {
  const { user } = useAuth();
  const [tenders, setTenders] = useState<PortalTenderItem[]>([]);
  const [mySector, setMySector] = useState<string | null>(null);
  const [tab, setTab] = useState<"inbox" | "mine">("inbox");
  const [onlyMySector, setOnlyMySector] = useState(false);

  const [title, setTitle] = useState("");
  const [requestType, setRequestType] = useState<string>(TENDER_REQUEST_TYPES[0]);
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);
  const [budgetOrScale, setBudgetOrScale] = useState("");
  const [deadline, setDeadline] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [description, setDescription] = useState("");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (user?.email && !contactEmail) {
      setContactEmail(user.email);
    }
  }, [user?.email, contactEmail]);

  useEffect(() => {
    getPortalTenders()
      .then((res) => {
        setTenders(res.tenders);
        setMySector(res.myCompanySector ?? null);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load tenders."));
  }, []);

  const toggleSector = (sector: string) => {
    setSelectedSectors((prev) =>
      prev.includes(sector) ? prev.filter((s) => s !== sector) : [...prev, sector],
    );
  };

  const myTenders = useMemo(
    () => tenders.filter((t) => t.authorUserId === user?.id),
    [tenders, user?.id],
  );

  const networkTenders = useMemo(
    () =>
      tenders.filter((t) => {
        if (t.status !== "OPEN" || !t.published) return false;
        if (onlyMySector && !t.matchesMySector) return false;
        return true;
      }),
    [tenders, onlyMySector],
  );

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!selectedSectors.length) {
      setError("Select at least one target sector so AZCHAM can notify matching member companies.");
      return;
    }

    setBusy(true);
    try {
      const res = await createPortalTender({
        title,
        requestType,
        targetSectors: selectedSectors,
        description,
        budgetOrScale: budgetOrScale || null,
        deadline: deadline || null,
        contactEmail,
      });
      setTenders((prev) => [res.tender, ...prev]);
      setNotice(
        `Published "${res.tender.title}". Bulk notification sent to ${res.notifiedCount} verified member ${res.notifiedCount === 1 ? "company" : "companies"} in the selected sectors.`,
      );
      setTitle("");
      setSelectedSectors([]);
      setBudgetOrScale("");
      setDeadline("");
      setDescription("");
      setTab("mine");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not publish tender request.");
    } finally {
      setBusy(false);
    }
  };

  const toggleStatus = async (t: PortalTenderItem) => {
    setError("");
    setNotice("");
    const nextStatus = t.status === "OPEN" ? "CLOSED" : "OPEN";
    try {
      const res = await updatePortalTenderStatus(t.id, nextStatus);
      setTenders((prev) => prev.map((x) => (x.id === t.id ? res.tender : x)));
      setNotice(`Tender marked as ${res.tender.status}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update tender status.");
    }
  };

  const onDelete = async (id: string) => {
    setError("");
    setNotice("");
    try {
      await deletePortalTender(id);
      setTenders((prev) => prev.filter((x) => x.id !== id));
      setNotice("Tender deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete tender.");
    }
  };

  const displayedList = tab === "mine" ? myTenders : networkTenders;

  return (
    <div>
      <div className="dash-head">
        <div>
          <h1>Tenders &amp; Partner Requests</h1>
          <p className="dash-card__label">
            Publish project tenders or partner requests and automatically notify all verified member companies in your target sectors.
          </p>
        </div>
        <div className="dash-badge">
          My sector: {mySector || "Not set"}{" "}
          {!mySector && (
            <>
              (<Link href="/portal/company">Set sector</Link>)
            </>
          )}
        </div>
      </div>

      {error && <p className="dash-error" style={{ marginBottom: "1rem" }}>{error}</p>}
      {notice && <p className="dash-ok" style={{ marginBottom: "1rem" }}>{notice}</p>}

      <div className="dash-card" style={{ marginBottom: "1.5rem" }}>
        <h2 style={{ marginTop: 0 }}>Post Tender / Send Bulk Sector Notification</h2>
        <form className="dash-form" onSubmit={onSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
            <label className="field">
              <span>Project / Tender Title</span>
              <input
                className="input"
                required
                minLength={3}
                maxLength={200}
                placeholder="e.g. Solar Substation EPC Contractor"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Request Type</span>
              <select className="input" value={requestType} onChange={(e) => setRequestType(e.target.value)}>
                {TENDER_REQUEST_TYPES.map((rt) => (
                  <option key={rt} value={rt}>{rt}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Direct Contact Email</span>
              <input
                className="input"
                type="email"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
              />
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
            <label className="field">
              <span>Estimated Budget or Scale (optional)</span>
              <input
                className="input"
                maxLength={120}
                placeholder="e.g. EUR 150,000 – 400,000"
                value={budgetOrScale}
                onChange={(e) => setBudgetOrScale(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Submission Deadline (optional)</span>
              <input className="input" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </label>
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
              <span style={{ fontSize: "0.875rem", fontWeight: 600 }}>Target Sectors (companies in checked sectors receive email alerts)</span>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button type="button" className="btn btn--secondary btn--sm" onClick={() => setSelectedSectors([...STANDARD_SECTORS])}>
                  Select all
                </button>
                <button type="button" className="btn btn--secondary btn--sm" onClick={() => setSelectedSectors([])}>
                  Clear
                </button>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "0.5rem" }}>
              {STANDARD_SECTORS.map((sec) => (
                <label
                  key={sec}
                  className="check"
                  style={{ padding: "0.4rem 0.6rem", border: "1px solid var(--color-border)", borderRadius: "var(--radius)" }}
                >
                  <input
                    type="checkbox"
                    checked={selectedSectors.includes(sec)}
                    onChange={() => toggleSector(sec)}
                  />
                  <span>{sec}</span>
                </label>
              ))}
            </div>
          </div>

          <label className="field">
            <span>Scope, Requirements &amp; Partner Criteria</span>
            <textarea
              className="input"
              rows={5}
              required
              minLength={10}
              maxLength={4000}
              placeholder="Describe the project scope, required deliverables, partnership model and expected timeline..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>

          <button type="submit" className="btn btn--primary btn--sm" style={{ alignSelf: "flex-start" }} disabled={busy}>
            {busy ? "Publishing & Sending Alerts…" : "Publish Tender & Notify Sectors"}
          </button>
        </form>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1rem" }}>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button
            type="button"
            className={`btn btn--sm ${tab === "inbox" ? "btn--primary" : "btn--secondary"}`}
            onClick={() => setTab("inbox")}
          >
            Open Network Tenders ({networkTenders.length})
          </button>
          <button
            type="button"
            className={`btn btn--sm ${tab === "mine" ? "btn--primary" : "btn--secondary"}`}
            onClick={() => setTab("mine")}
          >
            My Published Tenders ({myTenders.length})
          </button>
        </div>

        {tab === "inbox" && mySector && (
          <label className="check">
            <input type="checkbox" checked={onlyMySector} onChange={(e) => setOnlyMySector(e.target.checked)} />
            <span>Show only tenders targeting &ldquo;{mySector}&rdquo;</span>
          </label>
        )}
      </div>

      <div style={{ display: "grid", gap: "1rem" }}>
        {displayedList.map((t) => {
          const isMine = t.authorUserId === user?.id;
          return (
            <div key={t.id} className="dash-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap" }}>
                <div>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center", marginBottom: "0.4rem" }}>
                    <span className="dash-badge">{t.requestType}</span>
                    <span className="dash-badge">{t.status}</span>
                    {t.matchesMySector && <span className="dash-badge">Matches Your Sector</span>}
                    {isMine && (
                      <span className="dash-badge">
                        Sent to {t.notifiedCount} {t.notifiedCount === 1 ? "company" : "companies"}
                      </span>
                    )}
                  </div>
                  <h3 style={{ margin: "0 0 0.25rem" }}>{t.title}</h3>
                  <div style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>
                    Posted by <strong>{t.companyName}</strong>
                    {t.budgetOrScale ? ` · Scale: ${t.budgetOrScale}` : ""}
                    {t.deadline ? ` · Deadline: ${t.deadline}` : ""}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  <a
                    href={`mailto:${encodeURIComponent(t.contactEmail)}?subject=${encodeURIComponent(`RE: [AZCHAM Tender] ${t.title}`)}`}
                    className="btn btn--secondary btn--sm"
                  >
                    Respond by Email
                  </a>
                  {isMine && (
                    <>
                      <button type="button" className="btn btn--secondary btn--sm" onClick={() => toggleStatus(t)}>
                        {t.status === "OPEN" ? "Close Tender" : "Reopen"}
                      </button>
                      <button type="button" className="btn btn--secondary btn--sm" onClick={() => onDelete(t.id)}>
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>

              <p style={{ margin: "0.75rem 0", whiteSpace: "pre-line" }}>{t.description}</p>

              <div style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                <strong>Target sectors:</strong> {t.targetSectors.join(", ")}
              </div>
            </div>
          );
        })}

        {!displayedList.length && (
          <div className="dash-card">
            <p style={{ margin: 0, color: "var(--color-text-muted)" }}>
              {tab === "mine"
                ? "You have not posted any tender or partner requests yet."
                : "No open member tenders match the current filter."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
