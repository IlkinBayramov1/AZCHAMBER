export type MapConfigInput = {
  address?: string | null;
  mapQuery?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  zoom?: number | null;
};

/**
 * Build Google Maps embed, search, and directions URLs from address and optional GPS coordinates.
 * Uses Google Maps Embed API v1 when NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY is configured, otherwise
 * falls back to Google Maps standard iframe embed without requiring a browser API key.
 */
export function buildGoogleMapsUrls(cfg: MapConfigInput) {
  const hasCoords =
    typeof cfg.latitude === "number"
    && Number.isFinite(cfg.latitude)
    && typeof cfg.longitude === "number"
    && Number.isFinite(cfg.longitude);

  const rawAddress = (cfg.mapQuery || cfg.address || "Budapest, Hungary").trim();
  const displayPlace = rawAddress || "Budapest, Hungary";
  const queryTarget = hasCoords ? `${cfg.latitude},${cfg.longitude}` : displayPlace;
  const z = typeof cfg.zoom === "number" && cfg.zoom >= 1 && cfg.zoom <= 20
    ? cfg.zoom
    : cfg.mapQuery || cfg.address || hasCoords
      ? 16
      : 12;

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_KEY?.trim();
  const embedUrl = apiKey
    ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(apiKey)}&q=${encodeURIComponent(queryTarget)}&zoom=${z}`
    : `https://www.google.com/maps?q=${encodeURIComponent(queryTarget)}&z=${z}&output=embed`;

  const searchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryTarget)}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(queryTarget)}`;

  return { displayPlace, queryTarget, zoom: z, embedUrl, searchUrl, directionsUrl, hasCoords };
}
