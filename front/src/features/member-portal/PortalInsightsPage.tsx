"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  createPortalInsight,
  deletePortalInsight,
  getPortalInsights,
  updatePortalInsight,
} from "../../api/portal.api";
import type { PortalInsightItem } from "../../api/portal.api";
import { IMG } from "../../data/images";
import type { ImgKey } from "../../data/images";
import {
  buildInsightFormData,
  richBodyToText,
  textToRichBodyJson,
  validateCoverImage,
} from "../../utils/richBody";

const CATEGORIES = ["News", "Analysis", "Research", "Press"] as const;
const IMAGE_KEYS = Object.keys(IMG) as ImgKey[];

export default function PortalInsightsPage() {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [articles, setArticles] = useState<PortalInsightItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingExistingCover, setEditingExistingCover] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [date, setDate] = useState(todayIso);
  const [imageKey, setImageKey] = useState<string>("conference");
  const [bodyText, setBodyText] = useState("");
  const [removeImage, setRemoveImage] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileKey, setFileKey] = useState(0);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getPortalInsights()
      .then((res) => setArticles(res.articles))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load your published news."));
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

  const sorted = useMemo(
    () => [...articles].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
    [articles],
  );

  const resetForm = () => {
    setEditingId(null);
    setEditingExistingCover(null);
    setTitle("");
    setSlug("");
    setCategory(CATEGORIES[0]);
    setDate(todayIso);
    setImageKey("conference");
    setBodyText("");
    setRemoveImage(false);
    setImageFile(null);
    setImagePreview(null);
    setFileKey((k) => k + 1);
  };

  const startEdit = (a: PortalInsightItem) => {
    setEditingId(a.id);
    setEditingExistingCover(a.coverImageUrl ?? null);
    setTitle(a.title);
    setSlug(a.slug);
    setCategory(a.category);
    setDate(a.date || todayIso);
    setImageKey(a.imageKey || "conference");
    setBodyText(richBodyToText(a.body));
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

    const bodyJson = textToRichBodyJson(bodyText);
    if (bodyJson === "[]") {
      setError("Please enter at least one paragraph for your news article.");
      return;
    }
    if (imageFile) {
      const imgErr = validateCoverImage(imageFile);
      if (imgErr) {
        setError(imgErr);
        return;
      }
    }

    setBusy(true);
    try {
      const fd = buildInsightFormData({
        title,
        slug: slug || undefined,
        category,
        date,
        imageKey,
        bodyJson,
        published: true,
        removeImage,
        image: imageFile,
      });

      if (editingId) {
        const res = await updatePortalInsight(editingId, fd);
        setArticles((prev) => prev.map((x) => (x.id === editingId ? res.article : x)));
        setNotice("Your article has been updated.");
      } else {
        const res = await createPortalInsight(fd);
        setArticles((prev) => [res.article, ...prev]);
        setNotice("Your article is now live on the public News & Insights page.");
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save article.");
    } finally {
      setBusy(false);
    }
  };

  const onDelete = async (id: string) => {
    setError("");
    setNotice("");
    try {
      await deletePortalInsight(id);
      setArticles((prev) => prev.filter((x) => x.id !== id));
      if (editingId === id) resetForm();
      setNotice("Article deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete article.");
    }
  };

  const activePreview =
    imagePreview ||
    (!removeImage && editingExistingCover) ||
    (IMG[imageKey as ImgKey] ?? IMG.conference).src;

  return (
    <div>
      <div className="dash-head">
        <div>
          <h1>Publish Company News &amp; Insights</h1>
          <p className="dash-card__label">
            Share announcements, project milestones and sector updates. Articles appear on{" "}
            <Link href="/insights">/insights</Link> attributed to your company name.
          </p>
        </div>
      </div>

      {error && <p className="dash-error" style={{ marginBottom: "1rem" }}>{error}</p>}
      {notice && <p className="dash-ok" style={{ marginBottom: "1rem" }}>{notice}</p>}

      <div className="dash-card" style={{ marginBottom: "1.5rem" }}>
        <h2 style={{ marginTop: 0 }}>{editingId ? "Edit News Article" : "Publish New Article"}</h2>
        <form className="dash-form" onSubmit={onSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
            <label className="field">
              <span>Headline / Title</span>
              <input className="input" required minLength={3} maxLength={240} value={title} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label className="field">
              <span>URL Slug (optional)</span>
              <input className="input" maxLength={200} placeholder="auto-generated-from-title" value={slug} onChange={(e) => setSlug(e.target.value)} />
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem" }}>
            <label className="field">
              <span>Category</span>
              <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Publication Date</span>
              <input className="input" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            <label className="field">
              <span>Default Visual Preset</span>
              <select className="input" value={imageKey} onChange={(e) => setImageKey(e.target.value)}>
                {IMAGE_KEYS.map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Upload Cover Photo (PNG/JPG/WEBP, max 5 MB)</span>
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

          <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
            <img
              src={activePreview}
              alt="Article cover preview"
              style={{ width: 120, height: 74, objectFit: "cover", borderRadius: "var(--radius)", border: "1px solid var(--color-border)" }}
            />
            {editingExistingCover && !imageFile && (
              <label className="check">
                <input type="checkbox" checked={removeImage} onChange={(e) => setRemoveImage(e.target.checked)} />
                <span>Remove uploaded cover photo</span>
              </label>
            )}
          </div>

          <label className="field">
            <span>Article Body (separate paragraphs with a blank line)</span>
            <textarea
              className="input"
              rows={7}
              required
              placeholder={"First paragraph summarizing your news...\n\nSecond paragraph with key details..."}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
            />
          </label>

          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
              {busy ? "Saving…" : editingId ? "Save Changes" : "Publish News"}
            </button>
            {editingId && (
              <button type="button" className="btn btn--secondary btn--sm" onClick={resetForm}>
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
              <th>My Published Articles</th>
              <th>Category &amp; Date</th>
              <th>Visibility</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((a) => {
              const thumb = a.coverImageUrl || (IMG[a.imageKey as ImgKey] ?? IMG.conference).src;
              return (
                <tr key={a.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
                      <img
                        src={thumb}
                        alt=""
                        style={{ width: 72, height: 48, objectFit: "cover", borderRadius: "var(--radius)", border: "1px solid var(--color-border)", flexShrink: 0 }}
                      />
                      <div>
                        <strong>{a.title}</strong>
                        <div style={{ marginTop: "0.2rem", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                          /insights/{a.slug}
                          {a.published && (
                            <>
                              {" · "}
                              <a href={`/insights/${a.slug}`} target="_blank" rel="noopener noreferrer">Open public page</a>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <span className="dash-badge">{a.category}</span>
                    <div style={{ marginTop: "0.25rem", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>{a.date}</div>
                  </td>
                  <td>
                    <span className="dash-badge">{a.published ? "Live on /insights" : "Hidden by Admin"}</span>
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => startEdit(a)}>
                      Edit
                    </button>{" "}
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => onDelete(a.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })}
            {!sorted.length && (
              <tr>
                <td colSpan={4}>You have not published any news articles yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
