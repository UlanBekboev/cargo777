import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/auth", "/track/"],
        disallow: ["/dashboard", "/admin", "/api/"],
      },
    ],
    sitemap: "https://cargo777.kg/sitemap.xml",
  };
}
