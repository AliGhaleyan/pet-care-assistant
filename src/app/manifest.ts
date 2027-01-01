import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pet Care Assistant",
    short_name: "Pet Care",
    start_url: "/",
    display: "standalone",
    background_color: "#faf9f4",
    theme_color: "#10594f",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
