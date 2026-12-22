"use client";

import { useEffect, useMemo, useState } from "react";
import {
  createAdminGalleryItem,
  deleteAdminGalleryItem,
  getAdminGallery,
  updateAdminGalleryItem,
} from "../../api/admin.api";
import type { AdminGalleryItem } from "../../api/admin.api";
import { IMG } from "../../data/images";
import type { ImgKey } from "../../data/images";
import { validateCoverImage } from "../../utils/richBody";

const ALL = "all";
const CATEGORIES = ["Events", "Conferences", "Trade Missions", "Meetings", "Baku & Budapest"] as const;
const IMAGE_KEYS = Object.keys(IMG) as ImgKey[];
const MAX_GALLERY_BYTES = 10 * 1024 * 1024;

function buildGalleryFormData(fields: {
  title: string;
  category: string;
  caption?: string | null;
  location?: string | null;
  takenDate: string;
  imageKey: string;
  sortOrder: number;
  published: boolean;
  removeImage?: boolean;
  image?: File | null;
}) {
  const fd = new FormData();
  fd.append("title", fields.title.trim());
  fd.append("category", fields.category);
  if (fields.caption?.trim()) fd.append("caption", fields.caption.trim());
  if (fields.location?.trim()) fd.append("location", fields.location.trim());
  fd.append("takenDate", fields.takenDate);
  fd.append("imageKey", fields.imageKey);
  fd.append("sortOrder", String(fields.sortOrder));
  fd.append("published", String(fields.published));
  fd.append("removeImage", String(Boolean(fields.removeImage)));
  if (fields.image) fd.append("image", fields.image);
  return fd;
}

export default function GalleryPage() {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [items, setItems] = useState<AdminGalleryItem[]>([]);
  const [filterCat, setFilterCat] = useState<string>(ALL);
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingExistingUrl, setEditingExistingUrl] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [location, setLocation] = useState("Budapest");
  const [takenDate, setTakenDate] = useState(todayIso);
  const [caption, setCaption] = useState("");
  const [imageKey, setImageKey] = useState<string>("conference");
  const [sortOrder, setSortOrder] = useState<number>(0);
  const [published, setPublished] = useState(true);
  const [removeImage, setRemoveImage] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileKey, setFileKey] = useState(0);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getAdminGallery()
      .then((res) => setItems(res.items))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load gallery."));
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

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => {
        if (filterCat !== ALL && item.category !== filterCat) return false;
        if (!q) return true;
        return `${item.title} ${item.location ?? ""} ${item.caption ?? ""}`.toLowerCase().includes(q);
      })
      .sort((a, b) => a.sortOrder - b.sortOrder || b.takenDate.localeCompare(a.takenDate));
  }, [items, filterCat, query]);

  const resetForm = (nextCat = filterCat === ALL ? CATEGORIES[0] : filterCat) => {
    setEditingId(null);
    setEditingExistingUrl(null);
    setTitle("");
    setCategory(nextCat);
    setLocation("Budapest");
    setTakenDate(todayIso);
    setCaption("");
    setImageKey("conference");
    setSortOrder(0);
    setPublished(true);
    setRemoveImage(false);
    setImageFile(null);
    setFileKey((k) => k + 1);
  };

  const startEdit = (item: AdminGalleryItem) => {
    setError("");
    setNotice("");
    setEditingId(item.id);
    setEditingExistingUrl(item.imageUrl ?? null);
    setTitle(item.title);
    setCategory(CATEGORIES.includes(item.category as typeof CATEGORIES[number]) ? item.category : CATEGORIES[0]);
    setLocation(item.location ?? "");
    setTakenDate(item.takenDate || todayIso);
    setCaption(item.caption ?? "");
    setImageKey(item.imageKey in IMG ? item.imageKey : "conference");
    setSortOrder(item.sortOrder);
    setPublished(item.published);
    setRemoveImage(false);
    setImageFile(null);
    setFileKey((k) => k + 1);
  };

  const onImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const picked = e.target.files?.[0] ?? null;
    if (!picked) {
      setImageFile(null);
      return;
    }
    const validationError = validateCoverImage(picked, MAX_GALLERY_BYTES);
    if (validationError) {
      setError(validationError);
      setImageFile(null);
      setFileKey((k) => k + 1);
      return;
    }
    setRemoveImage(false);
    setImageFile(picked);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const fd = buildGalleryFormData({
        title,
        category,
        caption,
        location,
        takenDate,
        imageKey,
        sortOrder,
        published,
        removeImage,
        image: imageFile,
      });

      if (editingId) {
        const res = await updateAdminGalleryItem(editingId, fd);
        setItems((prev) => prev.map((it) => (it.id === editingId ? res.item : it)));
        setNotice(`Photo "${res.item.title}" updated.`);
        resetForm(res.item.category);
      } else {
        const res = await createAdminGalleryItem(fd);
        setItems((prev) => [res.item, ...prev]);
        setNotice(`Photo "${res.item.title}" added to gallery.`);
        resetForm(res.item.category);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save gallery photo.");
    } finally {
      setBusy(false);
    }
  };

  const togglePublished = async (item: AdminGalleryItem) => {
    setError("");
    try {
      const fd = buildGalleryFormData({
        title: item.title,
        category: item.category,
        caption: item.caption,
        location: item.location,
        takenDate: item.takenDate,
        imageKey: item.imageKey,
        sortOrder: item.sortOrder,
        published: !item.published,
      });
      const res = await updateAdminGalleryItem(item.id, fd);
      setItems((prev) => prev.map((it) => (it.id === item.id ? res.item : it)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update photo visibility.");
    }
  };

  const onDelete = async (id: string) => {
    setError("");
    setNotice("");
    try {
      await deleteAdminGalleryItem(id);
      setItems((prev) => prev.filter((it) => it.id !== id));
      if (editingId === id) resetForm();
      setNotice("Gallery photo deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete gallery photo.");
    }
  };

  const presetImgSrc = (IMG[imageKey as ImgKey] ?? IMG.conference).src;
  const activePreviewUrl = imagePreview || (!removeImage && editingExistingUrl ? editingExistingUrl : presetImgSrc);

  return (
    <div>
      <div className="dash-head">
        <h1>Gallery (/gallery)</h1>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
          <input
            type="search"
            aria-label="Search gallery"
            placeholder="Search title, city or caption…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ padding: "0.5rem 0.75rem", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius)" }}
          />
          <select
            aria-label="Filter by category"
            value={filterCat}
            onChange={(e) => {
              const next = e.target.value;
              setFilterCat(next);
              if (!editingId && next !== ALL) setCategory(next);
            }}
            style={{ padding: "0.5rem 0.75rem", border: "1px solid var(--color-border-strong)", borderRadius: "var(--radius)" }}
          >
            <option value={ALL}>All categories ({items.length})</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c} ({items.filter((it) => it.category === c).length})
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <p className="dash-error" style={{ marginBottom: "1rem" }}>{error}</p>}
      {notice && <p className="dash-ok" style={{ marginBottom: "1rem" }}>{notice}</p>}

      <div className="dash-card" style={{ marginBottom: "1.5rem" }}>
        <h2>{editingId ? "Edit Gallery Photo" : "Upload Gallery Photo"}</h2>
        <form className="dash-form" onSubmit={onSubmit}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <label className="field" style={{ flex: "2 1 260px" }}>
              <span>Photo Title</span>
              <input
                className="input"
                required
                minLength={2}
                maxLength={200}
                placeholder="e.g. AZCHAM Plenary Session in Budapest"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "1 1 180px" }}>
              <span>Category</span>
              <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <label className="field" style={{ flex: "1 1 160px" }}>
              <span>City / Location</span>
              <input
                className="input"
                maxLength={120}
                placeholder="e.g. Budapest or Baku"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "1 1 150px" }}>
              <span>Photo Date</span>
              <input className="input" type="date" value={takenDate} onChange={(e) => setTakenDate(e.target.value)} />
            </label>
            <label className="field" style={{ flex: "1 1 110px" }}>
              <span>Sort Order</span>
              <input
                className="input"
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
              />
            </label>
            <label className="field" style={{ flex: "1 1 160px" }}>
              <span>Fallback Photo Preset</span>
              <select className="input" value={imageKey} onChange={(e) => setImageKey(e.target.value)}>
                {IMAGE_KEYS.map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </label>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem" }}>
            <label className="field" style={{ flex: "1 1 260px" }}>
              <span>{editingId ? "Upload Replacement Photo (optional)" : "Upload Photo File (recommended)"}</span>
              <input
                key={fileKey}
                type="file"
                className="input input--file"
                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                onChange={onImageChange}
              />
              <span className="field__hint">PNG, JPG or WEBP up to 10 MB. If omitted, the fallback preset photo is used.</span>
            </label>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <img
                src={activePreviewUrl}
                alt="Gallery photo preview"
                style={{ width: 96, height: 64, objectFit: "cover", border: "1px solid var(--color-border)", borderRadius: "var(--radius)" }}
              />
              {editingExistingUrl && !imagePreview && (
                <label className="check" style={{ margin: 0 }}>
                  <input type="checkbox" checked={removeImage} onChange={(e) => setRemoveImage(e.target.checked)} />
                  <span>Use preset instead</span>
                </label>
              )}
            </div>
          </div>

          <label className="field">
            <span>Caption / Description (optional)</span>
            <textarea
              className="input"
              rows={2}
              maxLength={600}
              placeholder="Short description shown under the photo and inside the lightbox."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
            />
          </label>

          <label className="check">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            <span>Published (visible on /gallery)</span>
          </label>

          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
              {busy ? "Saving…" : editingId ? "Save Changes" : "Add Photo"}
            </button>
            {editingId && (
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => resetForm()}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="dash-table-wrap">
        <table className="dash-table">
          <thead>
            <tr>
              <th>Photo</th>
              <th>Category &amp; Date</th>
              <th>Order</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => {
              const thumb = item.imageUrl || (IMG[item.imageKey as ImgKey] ?? IMG.conference).src;
              return (
                <tr key={item.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
                      <img
                        src={thumb}
                        alt=""
                        style={{ width: 84, height: 56, objectFit: "cover", borderRadius: "var(--radius)", border: "1px solid var(--color-border)", flexShrink: 0 }}
                      />
                      <div>
                        <strong>{item.title}</strong>
                        <div style={{ marginTop: "0.2rem", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                          {item.caption || item.location || "—"}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <span className="dash-badge">{item.category}</span>
                    <div style={{ marginTop: "0.25rem", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                      {item.takenDate}{item.location ? ` · ${item.location}` : ""}
                    </div>
                  </td>
                  <td>{item.sortOrder}</td>
                  <td>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => togglePublished(item)}>
                      {item.published ? "Published" : "Hidden"}
                    </button>
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => startEdit(item)}>
                      Edit
                    </button>{" "}
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => onDelete(item.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
            {!visible.length && <tr><td colSpan={5}>No gallery photos found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
