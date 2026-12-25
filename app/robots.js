export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://safari254.vercel.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/user/", "/success", "/coming-soon"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
