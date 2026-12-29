export default function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://safari254.vercel.app";
  const now = new Date();

  const routes = [
    { path: "/", priority: 1 },
    { path: "/flights", priority: 0.9 },
    { path: "/hotels", priority: 0.9 },
    { path: "/support", priority: 0.5 },
    { path: "/privacy-policy", priority: 0.3 },
    { path: "/terms-of-service", priority: 0.3 },
  ];

  return routes.map(({ path, priority }) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority,
  }));
}
