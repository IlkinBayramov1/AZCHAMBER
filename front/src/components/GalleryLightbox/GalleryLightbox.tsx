"use client";

import { useEffect } from "react";
import type { PublicGalleryItem } from "../../api/public.api";
import { IMG } from "../../data/images";
import type { ImgKey } from "../../data/images";
import { formatDate } from "../../utils";
import Icon from "../ui/Icon";
import "./GalleryLightbox.css";

/** Resolve uploaded gallery image URL with fallback to bundled IMG presets. */
export function resolveGalleryImageSrc(item: Pick<PublicGalleryItem, "imageUrl" | "imageKey">): string {
  return item.imageUrl || (IMG[item.imageKey as ImgKey] ?? IMG.conference).src;
}

export default function GalleryLightbox({
  items,
  activeIndex,
  onChangeIndex,
}: {
  items: PublicGalleryItem[];
  activeIndex: number | null;
  onChangeIndex: (index: number | null) => void;
}) {
  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onChangeIndex(null);
      else if (e.key === "ArrowRight") onChangeIndex((activeIndex + 1) % items.length);
      else if (e.key === "ArrowLeft") onChangeIndex((activeIndex - 1 + items.length) % items.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, items.length, onChangeIndex]);

  const activeItem = activeIndex !== null ? items[activeIndex] ?? null : null;
  if (!activeItem) return null;

  return (
    <div
      className="gallery-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={activeItem.title}
      onClick={() => onChangeIndex(null)}
    >
      <div className="gallery-lightbox__dialog" onClick={(e) => e.stopPropagation()}>
        <div className="gallery-lightbox__stage">
          <button
            type="button"
            className="gallery-lightbox__close"
            aria-label="Close photo viewer"
            onClick={() => onChangeIndex(null)}
          >
            ✕
          </button>
          {items.length > 1 && (
            <>
              <button
                type="button"
                className="gallery-lightbox__nav gallery-lightbox__nav--prev"
                aria-label="Previous photo"
                onClick={() => onChangeIndex(((activeIndex ?? 0) - 1 + items.length) % items.length)}
              >
                <Icon name="prev" size={22} />
              </button>
              <button
                type="button"
                className="gallery-lightbox__nav gallery-lightbox__nav--next"
                aria-label="Next photo"
                onClick={() => onChangeIndex(((activeIndex ?? 0) + 1) % items.length)}
              >
                <Icon name="next" size={22} />
              </button>
            </>
          )}
          <img src={resolveGalleryImageSrc(activeItem)} alt={activeItem.title} />
        </div>
        <div className="gallery-lightbox__meta">
          <div className="gallery-lightbox__kicker">
            <span>
              {activeItem.category} · {formatDate(activeItem.takenDate)}
              {activeItem.location ? ` · ${activeItem.location}` : ""}
            </span>
            <span>{(activeIndex ?? 0) + 1} / {items.length}</span>
          </div>
          <h2>{activeItem.title}</h2>
          {activeItem.caption && <p>{activeItem.caption}</p>}
        </div>
      </div>
    </div>
  );
}
