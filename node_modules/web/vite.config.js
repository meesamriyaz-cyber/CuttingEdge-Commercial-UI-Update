import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sharedDir = path.resolve(__dirname, "../../packages/shared/src");

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@shared": sharedDir,
    },
  },
  build: {
    assetsDir: "assets",
  },
  server: {
    host: "0.0.0.0",
    port: 3000,
    allowedHosts: true,
    fs: {
      allow: ["..", sharedDir],
    },
    // Handle SPA routing - serve index.html for all non-API routes
    historyApiFallback: true,
    proxy: {
      // API routes - must come before general page routes
      "/auth": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
      "/products": {
        target: "http://localhost:5000",
        changeOrigin: true,
        bypass: (req) => {
          // Don't proxy if it's a browser page request (accepts HTML)
          const accept = req.headers.accept || "";
          if (accept.includes("text/html")) {
            return req.url; // Return the URL to serve index.html instead
          }
        },
      },
      "/cart": {
        target: "http://localhost:5000",
        changeOrigin: true,
        bypass: (req) => {
          // Don't proxy if it's a browser page request (accepts HTML)
          const accept = req.headers.accept || "";
          if (accept.includes("text/html")) {
            return req.url;
          }
        },
      },
      "/orders/my": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
      "/orders/": {
        target: "http://localhost:5000",
        changeOrigin: true,
        bypass: (req) => {
          // Don't proxy if it's a browser page request (accepts HTML)
          const accept = req.headers.accept || "";
          if (accept.includes("text/html")) {
            return req.url; // Return the URL to serve index.html instead
          }
        },
      },
      "/api/services": {
        target: "http://localhost:5000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/services/, "/services"),
      },
      "/services": {
        target: "http://localhost:5000",
        changeOrigin: true,
        bypass: (req) => {
          const accept = req.headers.accept || "";
          if (accept.includes("text/html") && !accept.includes("application/json")) {
            return req.url;
          }
        },
      },
      "/payments": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
      "/addresses": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
      "/reviews": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
      "/wishlist": {
        target: "http://localhost:5000",
        changeOrigin: true,
        bypass: (req) => {
          const accept = req.headers.accept || "";
          if (accept.includes("text/html") && !accept.includes("application/json")) {
            return req.url;
          }
        },
      },
      "/delivery": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
      "/api/health": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
      "/public": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
      // Page routes with HTML bypass - these come after API routes
      "/admin": {
        target: "http://localhost:5000",
        changeOrigin: true,
        bypass: (req) => {
          // Don't proxy if it's a browser page request (accepts HTML)
          const accept = req.headers.accept || "";
          if (accept.includes("text/html")) {
            return req.url; // Return the URL to serve index.html instead
          }
        },
      },
      "/govt": {
        target: "http://localhost:5000",
        changeOrigin: true,
        bypass: (req) => {
          const accept = req.headers.accept || "";
          if (accept.includes("text/html")) {
            return req.url;
          }
        },
      },
      "/orders": {
        target: "http://localhost:5000",
        changeOrigin: true,
        bypass: (req) => {
          const accept = req.headers.accept || "";
          if (accept.includes("text/html")) {
            return req.url;
          }
        },
      },
    },
  },
});
