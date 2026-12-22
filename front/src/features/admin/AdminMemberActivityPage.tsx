"use client";

import { useEffect, useState } from "react";
import {
  deleteAdminOffer,
  deleteAdminTender,
  getAdminOffers,
  getAdminTenders,
  moderateAdminOffer,
  moderateAdminTender,
} from "../../api/admin.api";
import type { AdminOfferItem, AdminTenderItem } from "../../api/admin.api";

export default function AdminMemberActivityPage() {
  const [tab, setTab] = useState<"tenders" | "offers">("tenders");
  const [tenders, setTenders] = useState<AdminTenderItem[]>([]);
  const [offers, setOffers] = useState<AdminOfferItem[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    Promise.all([getAdminTenders(), getAdminOffers()])
      .then(([tRes, oRes]) => {
        setTenders(tRes.tenders);
        setOffers(oRes.offers);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load member activity."));
  }, []);

  const toggleTenderPublish = async (t: AdminTenderItem) => {
    setError("");
    setNotice("");
    try {
      const res = await moderateAdminTender(t.id, { published: !t.published });
      setTenders((prev) => prev.map((x) => (x.id === t.id ? res.tender : x)));
      setNotice(`Tender visibility set to ${res.tender.published ? "Visible" : "Hidden"}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update tender.");
    }
  };

  const toggleTenderStatus = async (t: AdminTenderItem) => {
    setError("");
    setNotice("");
    try {
      const res = await moderateAdminTender(t.id, { status: t.status === "OPEN" ? "CLOSED" : "OPEN" });
      setTenders((prev) => prev.map((x) => (x.id === t.id ? res.tender : x)));
      setNotice(`Tender status set to ${res.tender.status}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update tender status.");
    }
  };

  const onDeleteTender = async (id: string) => {
    setError("");
    setNotice("");
    try {
      await deleteAdminTender(id);
      setTenders((prev) => prev.filter((x) => x.id !== id));
      setNotice("Tender deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete tender.");
    }
  };

  const toggleOfferPublish = async (o: AdminOfferItem) => {
    setError("");
    setNotice("");
    try {
      const res = await moderateAdminOffer(o.id, !o.published);
      setOffers((prev) => prev.map((x) => (x.id === o.id ? res.offer : x)));
      setNotice(`Offer visibility set to ${res.offer.published ? "Visible" : "Hidden"}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to moderate offer.");
    }
  };

  const onDeleteOffer = async (id: string) => {
    setError("");
    setNotice("");
    try {
      await deleteAdminOffer(id);
      setOffers((prev) => prev.filter((x) => x.id !== id));
      setNotice("Member offer deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete offer.");
    }
  };

  return (
    <div>
      <div className="dash-head">
        <div>
          <h1>Member Tenders &amp; Exclusive Deals Moderation</h1>
          <p className="dash-card__label">Monitor member-posted tenders, sector notifications, and member-to-member discount campaigns.</p>
        </div>
      </div>

      {error && <p className="dash-error" style={{ marginBottom: "1rem" }}>{error}</p>}
      {notice && <p className="dash-ok" style={{ marginBottom: "1rem" }}>{notice}</p>}

      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
        <button
          type="button"
          className={`btn btn--sm ${tab === "tenders" ? "btn--primary" : "btn--secondary"}`}
          onClick={() => setTab("tenders")}
        >
          Tenders &amp; Partner Requests ({tenders.length})
        </button>
        <button
          type="button"
          className={`btn btn--sm ${tab === "offers" ? "btn--primary" : "btn--secondary"}`}
          onClick={() => setTab("offers")}
        >
          Exclusive Member Deals ({offers.length})
        </button>
      </div>

      {tab === "tenders" ? (
        <div className="dash-table-wrap">
          <table className="dash-table">
            <thead>
              <tr>
                <th>Company &amp; Tender</th>
                <th>Sectors &amp; Reach</th>
                <th>Status &amp; Visibility</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tenders.map((t) => (
                <tr key={t.id}>
                  <td>
                    <span className="dash-badge">{t.requestType}</span>
                    <div style={{ marginTop: "0.35rem" }}><strong>{t.title}</strong></div>
                    <div style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                      By {t.companyName} · {t.contactEmail}
                    </div>
                  </td>
                  <td>
                    <div>{t.targetSectors.join(", ")}</div>
                    <div style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginTop: "0.2rem" }}>
                      Notified: {t.notifiedCount} members
                    </div>
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => toggleTenderStatus(t)}>
                      {t.status}
                    </button>{" "}
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => toggleTenderPublish(t)}>
                      {t.published ? "Visible" : "Hidden"}
                    </button>
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => onDeleteTender(t.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {!tenders.length && <tr><td colSpan={4}>No member tenders posted yet.</td></tr>}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="dash-table-wrap">
          <table className="dash-table">
            <thead>
              <tr>
                <th>Deal &amp; Company</th>
                <th>Discount &amp; Expiry</th>
                <th>Visibility</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {offers.map((o) => (
                <tr key={o.id}>
                  <td>
                    <div style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
                      {o.imageUrl && (
                        <img
                          src={o.imageUrl}
                          alt=""
                          style={{ width: 64, height: 48, objectFit: "cover", borderRadius: "var(--radius)", border: "1px solid var(--color-border)" }}
                        />
                      )}
                      <div>
                        <strong>{o.title}</strong>
                        <div style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                          {o.productOrService} · By {o.companyName}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <span className="dash-badge">{o.discountLabel}</span>
                    {o.promoCode && <span className="dash-badge" style={{ marginLeft: "0.35rem" }}>{o.promoCode}</span>}
                    {o.validUntil && (
                      <div style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginTop: "0.2rem" }}>
                        Until {o.validUntil}
                      </div>
                    )}
                  </td>
                  <td>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => toggleOfferPublish(o)}>
                      {o.published ? "Visible" : "Hidden"}
                    </button>
                  </td>
                  <td>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => onDeleteOffer(o.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {!offers.length && <tr><td colSpan={4}>No member deals published yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
