"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../app/providers";
import {
  createPortalOffer,
  deletePortalOffer,
  getPortalOffers,
  updatePortalOffer,
} from "../../api/portal.api";
import type { PortalOfferItem } from "../../api/portal.api";
import { validateCoverImage } from "../../utils/richBody";

export default function PortalOffersPage() {
  const { user } = useAuth();
  const [offers, setOffers] = useState<PortalOfferItem[]>([]);
  const [tab, setTab] = useState<"all" | "mine">("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingExistingImg, setEditingExistingImg] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [productOrService, setProductOrService] = useState("");
  const [discountLabel, setDiscountLabel] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [removeImage, setRemoveImage] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileKey, setFileKey] = useState(0);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getPortalOffers()
      .then((res) => setOffers(res.offers))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load member offers."));
  }, []);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const myOffers = useMemo(() => offers.filter((o) => o.authorUserId === user?.id), [offers, user?.id]);
  const visible = tab === "mine" ? myOffers : offers.filter((o) => o.published);

  const resetForm = () => {
    setEditingId(null);
    setEditingExistingImg(null);
    setTitle("");
    setProductOrService("");
    setDiscountLabel("");
    setPromoCode("");
    setValidUntil("");
    setWebsite("");
    setDescription("");
    setRemoveImage(false);
    setImageFile(null);
    setImagePreview(null);
    setFileKey((k) => k + 1);
  };

  const startEdit = (o: PortalOfferItem) => {
    setEditingId(o.id);
    setEditingExistingImg(o.imageUrl ?? null);
    setTitle(o.title);
    setProductOrService(o.productOrService);
    setDiscountLabel(o.discountLabel);
    setPromoCode(o.promoCode ?? "");
    setValidUntil(o.validUntil ?? "");
    setWebsite(o.website ?? "");
    setDescription(o.description);
    setRemoveImage(false);
    setImageFile(null);
    setFileKey((k) => k + 1);
    setError("");
    setNotice("");
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (imageFile) {
      const imgErr = validateCoverImage(imageFile);
      if (imgErr) {
        setError(imgErr);
        return;
      }
    }

    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("title", title.trim());
      fd.append("productOrService", productOrService.trim());
      fd.append("discountLabel", discountLabel.trim());
      if (promoCode.trim()) fd.append("promoCode", promoCode.trim());
      if (validUntil) fd.append("validUntil", validUntil);
      if (website.trim()) fd.append("website", website.trim());
      fd.append("description", description.trim());
      fd.append("removeImage", String(removeImage));
      if (imageFile) fd.append("image", imageFile);

      if (editingId) {
        const res = await updatePortalOffer(editingId, fd);
        setOffers((prev) => prev.map((x) => (x.id === editingId ? res.offer : x)));
        setNotice("Exclusive offer updated.");
      } else {
        const res = await createPortalOffer(fd);
        setOffers((prev) => [res.offer, ...prev]);
        setNotice("Your exclusive member deal has been published to the Member Portal.");
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save offer.");
    } finally {
      setBusy(false);
    }
  };

  const onDelete = async (id: string) => {
    setError("");
    setNotice("");
    try {
      await deletePortalOffer(id);
      setOffers((prev) => prev.filter((x) => x.id !== id));
      if (editingId === id) resetForm();
      setNotice("Offer deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete offer.");
    }
  };

  const activePreview = imagePreview || (!removeImage ? editingExistingImg : null);

  return (
    <div>
      <div className="dash-head">
        <div>
          <h1>Exclusive Member Campaigns &amp; Discounts</h1>
          <p className="dash-card__label">
            Share exclusive B2B pricing, product bundles, or service discounts exclusively for fellow AZCHAM member companies.
          </p>
        </div>
      </div>

      {error && <p className="dash-error" style={{ marginBottom: "1rem" }}>{error}</p>}
      {notice && <p className="dash-ok" style={{ marginBottom: "1rem" }}>{notice}</p>}

      <div className="dash-card" style={{ marginBottom: "1.5rem" }}>
        <h2 style={{ marginTop: 0 }}>{editingId ? "Edit Member Deal" : "Share Exclusive Member Deal"}</h2>
        <form className="dash-form" onSubmit={onSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
            <label className="field">
              <span>Campaign Title</span>
              <input
                className="input"
                required
                minLength={3}
                maxLength={200}
                placeholder="e.g. 20% Off Corporate Logistics Audit"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Product or Service</span>
              <input
                className="input"
                required
                minLength={2}
                maxLength={160}
                placeholder="e.g. Customs & Cold-Chain Consulting"
                value={productOrService}
                onChange={(e) => setProductOrService(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Discount Badge</span>
              <input
                className="input"
                required
                minLength={2}
                maxLength={80}
                placeholder="e.g. 20% OFF / Free 30-day trial"
                value={discountLabel}
                onChange={(e) => setDiscountLabel(e.target.value)}
              />
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem" }}>
            <label className="field">
              <span>Promo Code (optional)</span>
              <input className="input" maxLength={60} placeholder="e.g. AZCHAM20" value={promoCode} onChange={(e) => setPromoCode(e.target.value)} />
            </label>
            <label className="field">
              <span>Valid Until (optional)</span>
              <input className="input" type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
            </label>
            <label className="field">
              <span>Landing URL (optional)</span>
              <input className="input" type="url" maxLength={255} placeholder="https://yourcompany.com/offer" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </label>
            <label className="field">
              <span>Product / Promo Image (PNG/JPG/WEBP, max 5 MB)</span>
              <input
                key={fileKey}
                type="file"
                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  setImageFile(e.target.files?.[0] ?? null);
                  if (e.target.files?.[0]) setRemoveImage(false);
                }}
              />
            </label>
          </div>

          {activePreview && (
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
              <img
                src={activePreview}
                alt="Offer visual preview"
                style={{ width: 120, height: 74, objectFit: "cover", borderRadius: "var(--radius)", border: "1px solid var(--color-border)" }}
              />
              {editingExistingImg && !imageFile && (
                <label className="check">
                  <input type="checkbox" checked={removeImage} onChange={(e) => setRemoveImage(e.target.checked)} />
                  <span>Remove uploaded image</span>
                </label>
              )}
            </div>
          )}

          <label className="field">
            <span>Offer Terms &amp; Description</span>
            <textarea
              className="input"
              rows={4}
              required
              minLength={10}
              maxLength={2000}
              placeholder="Explain the product/service included, eligibility terms, and how fellow members can redeem this deal..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>

          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
              {busy ? "Saving…" : editingId ? "Save Deal Changes" : "Publish Exclusive Deal"}
            </button>
            {editingId && (
              <button type="button" className="btn btn--secondary btn--sm" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
        <button
          type="button"
          className={`btn btn--sm ${tab === "all" ? "btn--primary" : "btn--secondary"}`}
          onClick={() => setTab("all")}
        >
          All Member Deals ({offers.filter((o) => o.published).length})
        </button>
        <button
          type="button"
          className={`btn btn--sm ${tab === "mine" ? "btn--primary" : "btn--secondary"}`}
          onClick={() => setTab("mine")}
        >
          My Campaigns ({myOffers.length})
        </button>
      </div>

      <div className="dash-grid">
        {visible.map((o) => {
          const isMine = o.authorUserId === user?.id;
          return (
            <div key={o.id} className="dash-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "0.75rem" }}>
              <div>
                {o.imageUrl && (
                  <img
                    src={o.imageUrl}
                    alt={o.title}
                    style={{ width: "100%", height: 150, objectFit: "cover", borderRadius: "var(--radius)", marginBottom: "0.75rem", border: "1px solid var(--color-border)" }}
                  />
                )}
                <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "0.45rem" }}>
                  <span className="dash-badge">{o.discountLabel}</span>
                  {!o.published && <span className="dash-badge">Hidden by Admin</span>}
                  {o.promoCode && <span className="dash-badge">Code: {o.promoCode}</span>}
                </div>
                <h3 style={{ margin: "0 0 0.2rem" }}>{o.title}</h3>
                <div style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", marginBottom: "0.5rem" }}>
                  {o.productOrService} · Offered by <strong>{o.companyName}</strong>
                  {o.validUntil ? ` · Valid until ${o.validUntil}` : ""}
                </div>
                <p style={{ margin: 0, fontSize: "0.9rem", whiteSpace: "pre-line" }}>{o.description}</p>
              </div>

              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", paddingTop: "0.5rem", borderTop: "1px solid var(--color-border-subtle)" }}>
                {o.website && (
                  <a href={o.website} target="_blank" rel="noopener noreferrer" className="btn btn--secondary btn--sm">
                    View Offer Website
                  </a>
                )}
                {isMine && (
                  <>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => startEdit(o)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => onDelete(o.id)}>
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!visible.length && (
        <div className="dash-card">
          <p style={{ margin: 0, color: "var(--color-text-muted)" }}>
            {tab === "mine" ? "You have not published any exclusive deals yet." : "No exclusive member deals have been shared yet."}
          </p>
        </div>
      )}
    </div>
  );
}
