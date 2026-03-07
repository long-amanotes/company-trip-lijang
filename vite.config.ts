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
      registerType: "autoUpdate",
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
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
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
    target: "esnext",
    cssMinify: "lightningcss",
    cssCodeSplit: true,
    chunkSizeWarningLimit: 1200,
    minify: "esbuild",
    sourcemap: false,
    rollupOptions: {
      output: {
        entryFileNames: "assets/[name]-[hash].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash].[ext]",
        manualChunks: {
          "vendor-react": ["react", "react-dom", "react-router"],
          "vendor-refine": ["@refinedev/core", "@refinedev/react-router", "@refinedev/supabase"],
          "vendor-ui": ["framer-motion", "lucide-react", "leaflet", "react-leaflet"],
          "vendor-supabase": ["@supabase/supabase-js"]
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
