import type { MetadataRoute } from "next";

const SITE_URL = "https://www.trevorbeats.com";
const LOCALES = ["en", "fr"] as const;
const PUBLIC_ROUTES = [
  "",
  "/beats",
  "/works",
  "/services",
  "/services/mixing-and-mastering",
  "/services/beat-customization",
  "/services/studio-booking",
  "/services/songwriting",
  "/services/music-promotion",
  "/licensing",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return LOCALES.flatMap((locale) =>
    PUBLIC_ROUTES.map((route) => ({
      url: `${SITE_URL}/${locale}${route}`,
      lastModified,
      changeFrequency:
        route === "" || route === "/beats" || route === "/works"
          ? "daily"
          : "monthly",
      priority:
        route === ""
          ? 1
          : route === "/beats" || route === "/works"
            ? 0.9
            : 0.7,
    }))
  );
}
