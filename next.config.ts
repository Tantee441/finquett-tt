import type { NextConfig } from "next";

// PREVIEW_EXPORT=1 builds a static copy with relative asset paths (used only for the hosted preview).
const preview = process.env.PREVIEW_EXPORT === "1";

const nextConfig: NextConfig = preview
  ? { output: "export", distDir: ".preview-build", assetPrefix: "/__PFX__", images: { unoptimized: true }, trailingSlash: true }
  : {
      async redirects() {
        return [
          { source: "/legal/privacy", destination: "/privacy", permanent: false },
          { source: "/legal/terms", destination: "/terms", permanent: false },
        ];
      },
    };

export default nextConfig;
