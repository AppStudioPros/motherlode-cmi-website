import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    const fieldCase = {
      source: "/atlas/field-depth.html",
      destination: "/demo/depth",
      permanent: false,
    };
    return [
      // Old links opened directly should use the site's public demo layout.
      { ...fieldCase, has: [{ type: "header", key: "sec-fetch-dest", value: "document" }] },
      // Keep frames working in clients that omit fetch-metadata headers.
      { ...fieldCase, missing: [{ type: "query", key: "embed", value: "(?:1|page)" }] },
    ];
  },
};

export default nextConfig;
