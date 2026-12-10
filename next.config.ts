import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(fileURLToPath(import.meta.url));

const firebaseAuthHost =
  process.env.NEXT_PUBLIC_FIREBASE_AUTH_PROXY_HOST ||
  "passiondynamik.firebaseapp.com";

const nextConfig: NextConfig = {
  transpilePackages: ["@helios/sdk"],
  turbopack: {
    root,
    resolveAlias: {
      "@helios/sdk/next": "./vendor/helios-sdk/src/next.tsx",
      "@helios/sdk/react": "./vendor/helios-sdk/src/react.tsx",
      "@helios/sdk/auto": "./vendor/helios-sdk/src/auto.ts",
      "@helios/sdk/types": "./vendor/helios-sdk/src/types.ts",
      "@helios/sdk/adapter": "./vendor/helios-sdk/src/adapter.ts",
      "@helios/sdk": "./vendor/helios-sdk/src/index.ts",
    },
  },
  images: {
    // Keep srcset lean — 4K candidates hurt mobile decode for no visible gain.
    qualities: [60, 65, 70, 75, 85, 90],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "*.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
  /**
   * Firebase Google redirect needs a same-origin `/__/auth/*` helper.
   * Without this rewrite, Next serves a 404 and mobile Google sign-in breaks.
   * @see https://firebase.google.com/docs/auth/web/redirect-best-practices
   */
  async rewrites() {
    return [
      {
        source: "/__/auth/:path*",
        destination: `https://${firebaseAuthHost}/__/auth/:path*`,
      },
    ];
  },
};

export default nextConfig;
