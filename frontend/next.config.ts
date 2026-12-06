import type { NextConfig } from "next";

// Für next/image (Server-seitige Optimierung) müssen erlaubte Strapi-Hosts
// beim *Build* bekannt sein — daher über ENV in der Build-Umgebung setzen.
// Default passt für lokale Entwicklung und docker-compose (Service-Name „strapi“).
const strapiPort = process.env.STRAPI_PORT || "1337";
const strapiHosts = (process.env.STRAPI_HOSTS || "localhost,strapi,host.docker.internal")
  .split(",")
  .map((h) => h.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  images: {
    remotePatterns: strapiHosts.map((hostname) => ({
      protocol: "http" as const,
      hostname,
      port: strapiPort,
    })),
  },
};

export default nextConfig;
