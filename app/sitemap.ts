import type { MetadataRoute } from "next";
import { categories } from "@/data/categories";
import { terms } from "@/data/terms";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://ai-decoded.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE_URL}/stack`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/map`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/quizzes`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE_URL}/search`, changeFrequency: "weekly", priority: 0.8 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((cat) => ({
    url: `${BASE_URL}/${cat.slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const termRoutes: MetadataRoute.Sitemap = terms.map((term) => ({
    url: `${BASE_URL}/terms/${term.slug}`,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...categoryRoutes, ...termRoutes];
}
