import type { MetadataRoute } from "next";
import { listArticles } from "@/lib/insights";
import { listPublishedServices } from "@/lib/catalogue";
import { listPublishedProjectCaseStudies } from "@/lib/project-case-studies";

const base = "https://ecohealth.rw";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, services, projects] = await Promise.all([
    listArticles(false),
    listPublishedServices(),
    listPublishedProjectCaseStudies(),
  ]);
  const now = new Date();

  const staticRoutes = [
    { path: "/", priority: 1 },
    { path: "/about", priority: 0.8 },
    { path: "/projects", priority: 0.7 },
    { path: "/training", priority: 0.8 },
    { path: "/car-rental", priority: 0.8 },
    { path: "/insights", priority: 0.7 },
    { path: "/contact", priority: 0.9 },
  ];

  return [
    ...staticRoutes.map((route) => ({
      url: `${base}${route.path}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: route.priority,
    })),
    ...services.map((service) => ({
      url: `${base}/services/${service.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...articles.map((article) => ({
      url: `${base}/insights/${article.slug}`,
      lastModified: new Date(article.published),
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
    ...projects.map((project) => ({
      url: `${base}/projects/${project.slug}`,
      lastModified: new Date(project.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
