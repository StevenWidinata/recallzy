import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // Everything else needs an account, so there is nothing there to index.
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/auth/", "/dashboard", "/new", "/quiz/", "/flashcards/", "/settings"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
