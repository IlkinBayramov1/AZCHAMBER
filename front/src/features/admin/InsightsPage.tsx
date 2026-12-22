"use client";

import { useEffect, useMemo, useState } from "react";
import {
  createAdminInsight,
  deleteAdminInsight,
  getAdminInsights,
  updateAdminInsight,
} from "../../api/admin.api";
import type { AdminInsightBlock, AdminInsightItem } from "../../api/admin.api";
import { IMG } from "../../data/images";
import type { ImgKey } from "../../data/images";
import {
  buildInsightFormData,
  richBodyToText,
  textToRichBodyJson,
  validateCoverImage,
} from "../../utils/richBody";

const ALL = "all";
const CATEGORIES = ["News", "Analysis", "Research", "Press"] as const;
const IMAGE_KEYS = Object.keys(IMG) as ImgKey[];

export default function InsightsPage() {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [articles, setArticles] = useState<AdminInsightItem[]>([]);
  const [filterCat, setFilterCat] = useState<string>(ALL);
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingExistingCover, setEditingExistingCover] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [date, setDate] = useState(todayIso);
  const [imageKey, setImageKey] = useState<string>("conference");
  const [bodyText, setBodyText] = useState("");
  const [published, setPublished] = useState(true);
  const [removeImage, setRemoveImage] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileKey, setFileKey] = useState(0);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    getAdminInsights()
      .then((res) => setArticles(res.articles))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load insights."));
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
    return articles
      .filter((a) => (filterCat === ALL || a.category === filterCat) && (!q || `${a.title} ${a.slug}`.toLowerCase().includes(q)))
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [articles, filterCat, query]);

  const resetForm = (nextCat = filterCat === ALL ? CATEGORIES[0] : filterCat) => {
    setEditingId(null);
    setEditingExistingCover(null);
    setTitle("");
    setSlug("");
    setCategory(nextCat);
    setDate(todayIso);
    setImageKey("conference");
    setBodyText("");
    setPublished(true);
    setRemoveImage(false);
    setImageFile(null);
    setFileKey((k) => k + 1);
  };

  const startEdit = (item: AdminInsightItem) => {
    setError("");
    setNotice("");
    setEditingId(item.id);
    setEditingExistingCover(item.coverImageUrl ?? null);
    setTitle(item.title);
    setSlug(item.slug);
    setCategory(item.category);
    setDate(item.date || todayIso);
    setImageKey(item.imageKey in IMG ? item.imageKey : "conference");
    setBodyText(richBodyToText(item.body));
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
    const validationError = validateCoverImage(picked);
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

    const bodyJson = textToRichBodyJson(bodyText);
    if (bodyJson === "[]") {
      setError("Please write at least one paragraph for the article body.");
      return;
    }

    setBusy(true);
    try {
      const fd = buildInsightFormData({
        title,
        slug,
        category,
        date,
        imageKey,
        bodyJson,
        published,
        removeImage,
        image: imageFile,
      });

      if (editingId) {
        const res = await updateAdminInsight(editingId, fd);
        setArticles((prev) => prev.map((a) => (a.id === editingId ? res.article : a)));
        setNotice(`Article "${res.article.title}" updated.`);
        resetForm(res.article.category);
      } else {
        const res = await createAdminInsight(fd);
        setArticles((prev) => [res.article, ...prev]);
        setNotice(`Article "${res.article.title}" published.`);
        resetForm(res.article.category);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save article.");
    } finally {
      setBusy(false);
    }
  };

  const togglePublished = async (item: AdminInsightItem) => {
    setError("");
    try {
      const fd = buildInsightFormData({
        title: item.title,
        slug: item.slug,
        category: item.category,
        date: item.date,
        imageKey: item.imageKey,
        bodyJson: JSON.stringify(item.body),
        published: !item.published,
      });
      const res = await updateAdminInsight(item.id, fd);
      setArticles((prev) => prev.map((a) => (a.id === item.id ? res.article : a)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update article status.");
    }
  };

  const onDelete = async (id: string) => {
    setError("");
    setNotice("");
    try {
      await deleteAdminInsight(id);
      setArticles((prev) => prev.filter((a) => a.id !== id));
      if (editingId === id) resetForm();
      setNotice("Article deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete article.");
    }
  };

  const presetImgSrc = (IMG[imageKey as ImgKey] ?? IMG.conference).src;
  const activePreviewUrl = imagePreview || (!removeImage && editingExistingCover ? editingExistingCover : presetImgSrc);

  return (
    <div>
      <div className="dash-head">
        <h1>News &amp; Insights (/insights)</h1>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
          <input
            type="search"
            aria-label="Search articles"
            placeholder="Search title or slug…"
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
            <option value={ALL}>All types ({articles.length})</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c} ({articles.filter((a) => a.category === c).length})
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <p className="dash-error" style={{ marginBottom: "1rem" }}>{error}</p>}
      {notice && <p className="dash-ok" style={{ marginBottom: "1rem" }}>{notice}</p>}

      <div className="dash-card" style={{ marginBottom: "1.5rem" }}>
        <h2>{editingId ? "Edit News / Insight Article" : "Publish New Article"}</h2>
        <form className="dash-form" onSubmit={onSubmit}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <label className="field" style={{ flex: "2 1 260px" }}>
              <span>Headline / Title</span>
              <input
                className="input"
                required
                minLength={3}
                maxLength={240}
                placeholder="e.g. Budapest–Baku Business Forum 2027"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "1 1 180px" }}>
              <span>URL Slug (optional)</span>
              <input
                className="input"
                maxLength={200}
                placeholder="Auto-generated if blank"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
              />
            </label>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <label className="field" style={{ flex: "1 1 150px" }}>
              <span>Category</span>
              <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="field" style={{ flex: "1 1 150px" }}>
              <span>Publish Date</span>
              <input
                className="input"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <label className="field" style={{ flex: "1 1 180px" }}>
              <span>Fallback Cover Photo Preset</span>
              <select className="input" value={imageKey} onChange={(e) => setImageKey(e.target.value)}>
                {IMAGE_KEYS.map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </label>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem" }}>
            <label className="field" style={{ flex: "1 1 260px" }}>
              <span>{editingId ? "Upload Custom Cover Image (optional replacement)" : "Custom Cover Image (optional)"}</span>
              <input
                key={fileKey}
                type="file"
                className="input input--file"
                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                onChange={onImageChange}
              />
              <span className="field__hint">PNG, JPG or WEBP up to 5 MB. If omitted, the selected preset cover image is used.</span>
            </label>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <img
                src={activePreviewUrl}
                alt="Article cover preview"
                style={{ width: 96, height: 60, objectFit: "cover", border: "1px solid var(--color-border)", borderRadius: "var(--radius)" }}
              />
              {editingExistingCover && !imagePreview && (
                <label className="check" style={{ margin: 0 }}>
                  <input
                    type="checkbox"
                    checked={removeImage}
                    onChange={(e) => setRemoveImage(e.target.checked)}
                  />
                  <span>Use preset instead</span>
                </label>
              )}
            </div>
          </div>

          <label className="field">
            <span>Article Body (separate paragraphs with a blank line)</span>
            <textarea
              className="input"
              rows={8}
              required
              placeholder={"First paragraph...\n\nSecond paragraph..."}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
            />
          </label>

          <label className="check">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            <span>Published (visible on /insights)</span>
          </label>

          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
              {busy ? "Saving…" : editingId ? "Save Changes" : "Publish Article"}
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
              <th>Article</th>
              <th>Category &amp; Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((a) => {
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
                        {a.authorName && (
                          <div style={{ marginTop: "0.2rem" }}>
                            <span className="dash-badge">Member: {a.authorName}</span>
                          </div>
                        )}
                        <div style={{ marginTop: "0.2rem", fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                          /insights/{a.slug}
                          {a.published && (
                            <>
                              {" · "}
                              <a href={`/insights/${a.slug}`} target="_blank" rel="noopener noreferrer">Open article</a>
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
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => togglePublished(a)}
                    >
                      {a.published ? "Published" : "Hidden"}
                    </button>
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
            {!visible.length && <tr><td colSpan={4}>No articles found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
