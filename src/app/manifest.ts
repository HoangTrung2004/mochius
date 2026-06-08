import type { MetadataRoute } from "next";
import { appSeo } from "@/lib/metadata";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: appSeo.name,
    short_name: "MoChiUS",
    description: appSeo.description,
    start_url: "/login",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0f172a",
    lang: "vi"
  };
}
