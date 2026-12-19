"use client";

import Image, { type ImageLoaderProps, type ImageProps } from "next/image";

/**
 * next/image, minus Vercel's image optimiser for remote images that don't need it.
 *
 * - Beat covers from api.trevorbeats.com come from the API's own img.php, which
 *   makes cached WebP copies at fixed widths (see BACKEND_CHANGES.md in the
 *   backend repo).
 * - Spotify artwork is already sized and compressed by Spotify, so it loads as is.
 * - Everything else (the site's own images) still uses the Vercel optimiser.
 */

const COVER_URL =
  /^https:\/\/api\.trevorbeats\.com\/trevor\/uploads\/(covers\/[A-Za-z0-9_-]+\.(?:png|jpe?g|webp))$/i;

// Must match ALLOWED_WIDTHS in the backend's img.php.
const COVER_WIDTHS = [96, 256, 384, 640, 828, 1080];

function coverLoader({ src, width }: ImageLoaderProps) {
  const file = src.match(COVER_URL)?.[1];
  const snapped =
    COVER_WIDTHS.find((allowed) => allowed >= width) ??
    COVER_WIDTHS[COVER_WIDTHS.length - 1];
  return `https://api.trevorbeats.com/trevor/img.php?f=${file}&w=${snapped}`;
}

export default function SmartImage(props: ImageProps) {
  const { src } = props;

  if (typeof src === "string") {
    if (COVER_URL.test(src)) {
      return <Image {...props} loader={coverLoader} />;
    }
    if (src.startsWith("https://i.scdn.co/")) {
      return <Image {...props} unoptimized />;
    }
  }

  return <Image {...props} />;
}
