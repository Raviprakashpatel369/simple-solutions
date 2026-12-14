import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Simple Solutions — Warangal Home Services",
    short_name: "Simple Solutions",
    description:
      "Verified local electricians, plumbers, AC technicians & handymen across Hanamkonda, Kazipet & Warangal.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#ea580c",
    orientation: "portrait",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
