import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import viteCompression from "vite-plugin-compression";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      injectRegister: false,
      registerType: "prompt",
      includeAssets: ["favicon.ico"],
      manifest: {
        name: "Amanotes Lijiang Trip 2026",
        short_name: "Lijiang 2026",
        description: "Companion app for Amanotes Lijiang Trip 2026",
        theme_color: "#083344",
        background_color: "#f8fafc",
        display: "standalone",
        icons: [
          {
            src: "favicon.ico",
            sizes: "64x64 32x32 24x24 16x16",
            type: "image/x-icon"
          }
        ]
      },
      workbox: {
        globPatterns: ["**/*.{js,css,ico,png,svg,woff2}"],
        globIgnores: ["version.json"],
        navigateFallback: null,
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024
      }
    }),
    viteCompression({
      verbose: false,
      threshold: 10240,
      algorithm: "gzip",
      ext: ".gz",
      deleteOriginFile: false
    }),
    viteCompression({
      verbose: false,
      threshold: 10240,
      algorithm: "brotliCompress",
      ext: ".br",
      deleteOriginFile: false
    })
  ],
  server: {
    port: parseInt(process.env.PORT || "3000", 10),
    host: true,
    strictPort: false
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src")
    }
  },
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react-router",
      "@supabase/supabase-js",
      "@refinedev/core"
    ],
    exclude: ["@refinedev/devtools"]
  },
  build: {
    outDir: "dist",
    target: "esnext",
    cssMinify: "lightningcss",
    cssCodeSplit: true,
    modulePreload: {
      resolveDependencies(_url, deps, context) {
        if (context.hostType !== "html") {
          return deps;
        }

        return deps.filter((dependency) => !dependency.includes("analytics-vendor"));
      }
    },
    chunkSizeWarningLimit: 1200,
    minify: "esbuild",
    sourcemap: false,
    rollupOptions: {
      output: {
        entryFileNames: "assets/[name]-[hash].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash].[ext]",
        manualChunks(id) {
          if (!id.includes("node_modules")) {
            return undefined;
          }

          if (id.includes("react-leaflet") || id.includes("/leaflet/")) {
            return "maps-vendor";
          }

          if (id.includes("@tiptap/") || id.includes("prosemirror") || id.includes("/remark-") || id.includes("react-markdown")) {
            return "editor-vendor";
          }

          if (id.includes("posthog-js") || id.includes("@vercel/analytics") || id.includes("workbox-window")) {
            return "analytics-vendor";
          }

          if (id.includes("framer-motion") || id.includes("lucide-react") || id.includes("@radix-ui")) {
            return "ui-vendor";
          }

          if (
            id.includes("@supabase/") ||
            id.includes("@refinedev/") ||
            id.includes("react-router") ||
            id.includes("i18next") ||
            id.includes("react-i18next") ||
            id.includes("@tanstack/react-query")
          ) {
            return "app-core-vendor";
          }

          if (id.includes("react-hook-form") || id.includes("@hookform/resolvers") || id.includes("/zod/")) {
            return "forms-vendor";
          }

          if (id.includes("/react/") || id.includes("/react-dom/") || id.includes("scheduler")) {
            return "react-vendor";
          }

          return "vendor";
        }
      },
      treeshake: {
        moduleSideEffects: true,
        propertyReadSideEffects: false
      }
    },
    reportCompressedSize: true
  }
});
