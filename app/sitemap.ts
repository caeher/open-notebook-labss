import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absoluteUrl("/landing"),
      changeFrequency: "monthly",
      priority: 1,
      images: [absoluteUrl("/landing/opengraph-image")],
    },
    { url: absoluteUrl("/"), changeFrequency: "monthly", priority: 0.6 },
  ];
}
