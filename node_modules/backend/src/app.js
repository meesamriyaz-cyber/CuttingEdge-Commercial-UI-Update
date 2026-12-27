import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";

import authRoutes from "./routes/auth.routes.js";
import enquiryRoutes from "./routes/enquiry.routes.js";
import quoteRoutes from "./routes/quote.routes.js";
import productRoutes from "./routes/product.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import orderRoutes from "./routes/order.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import publicProductRoutes from "./routes/publicProduct.routes.js";
import serviceRoutes from "./routes/services.route.js";
import adminServiceRoutes from "./routes/admin.services.route.js";
import paymentRoutes from "./routes/payment.routes.js";
import addressRoutes from "./routes/address.routes.js";
import reviewRoutes from "./routes/review.routes.js";
import wishlistRoutes from "./routes/wishlist.routes.js";
import deliveryRoutes from "./routes/delivery.routes.js";
import userRoutes from "./routes/user.routes.js";
import passwordResetRoutes from "./routes/passwordReset.routes.js";
import { createRateLimiter, securityHeaders } from "./middleware/rateLimit.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, "../../frontend/web/dist");
const indexHtmlPath = path.join(distPath, "index.html");

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(securityHeaders);

const envOrigins = [
  process.env.FRONTEND_URL,
  process.env.CLIENT_URL,
  process.env.CORS_ORIGINS,
]
  .filter(Boolean)
  .flatMap((value) => value.split(","))
  .map((value) => value.trim())
  .map((value) => value.replace(/\/$/, ""))
  .filter(Boolean);

// CORS configuration - allow credentials (cookies)
const allowedOrigins = new Set([
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:5176",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "http://127.0.0.1:5175",
  "http://127.0.0.1:5176",
  "https://commerce.cuttingedge-enterprises.in",
  "https://www.commerce.cuttingedge-enterprises.in",
  "https://cuttingedge-commercial.onrender.com",
  "https://cuttingedge-commercial-web.onrender.com",
  "https://cuttingedge-commercial-frontend.onrender.com",
  ...envOrigins,
]);

app.use(
  cors({
    origin: function (origin, callback) {
      // allow requests with no origin (like same-origin, mobile apps, curl, postman)
      if (!origin) return callback(null, true);

      const normalized = origin.replace(/\/$/, "");
      if (
        allowedOrigins.has(normalized) ||
        normalized.endsWith(".run.app") ||
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalized)
      ) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Refresh-Token"],
  }),
);

app.use(
  express.json({
    limit: "10mb",
    verify: (req, _res, buf) => {
      if (req.originalUrl?.includes("/payments/razorpay/webhook")) {
        req.rawBody = buf;
      }
    },
  }),
);
app.use(cookieParser());

const designAssetsPath = path.resolve(__dirname, "../../src/assets/images");
if (fs.existsSync(designAssetsPath)) {
  app.use("/design-assets", express.static(designAssetsPath));
}

app.get("/design-preview", (req, res) => {
  const designs = [
    {
      num: "01",
      title: "Spatial Flagship Hero — Dark Mode",
      subtitle: "Three.js Exploded Hardware Core · Obsidian #050608 · Sapphire Rim Light",
      file: "v3_3d_hero_spatial_1798166158438.jpg",
      desc: "Floating frosted-glass top bar, kinetic typography, volumetric rim glow, and a mouse-reactive Three.js exploded titanium workstation & optical ring assembly above a subtly tilted glass credential strip.",
      tags: ["Three.js WebGL", "Scroll Parallax", "Dark Spatial"],
    },
    {
      num: "02",
      title: "Interactive 3D Product Stage",
      subtitle: "360° Orbital Turntable · Floating Glass Spec Callouts · Model Dock",
      file: "v3_3d_hardware_stage_1798166158924.jpg",
      desc: "Dedicated 3D configurator/PDP stage with glossy studio floor reflection, drag-to-orbit ring, spatial spec overlays, and a bottom dock switching between Laptops, Workstations, Printers, UPS, and Displays.",
      tags: ["OrbitControls", "Framer Motion Springs", "Glass HUD"],
    },
    {
      num: "03",
      title: "Scroll-Driven 3D Bento & Services",
      subtitle: "Anodized Glass Depth Cards · Specular Cursor Tilt · Sculpted 3D Icons",
      file: "v3_3d_scroll_bento_1798166162089.jpg",
      desc: "Asymmetric bento grid driven by Framer Motion useScroll/useTransform depth layers and hover perspective tilt across Network Infrastructure, GeM Procurement, AMC & SLA, and HVAC/Displays.",
      tags: ["useScroll Parallax", "3D Perspective Tilt", "Anodized Glass"],
    },
    {
      num: "04",
      title: "Luminous Light Spatial Mode",
      subtitle: "Frosted Acrylic Plinth · Pearlescent #F2F4F8 · Soft Contact Shadows",
      file: "v3_3d_light_prism_1798166166672.jpg",
      desc: "Bright Apple Vision Pro / Porsche Design spatial light mode with floating frosted navigation, levitating hardware compositions, subtle refraction prisms, and crisp ambient occlusion shadows.",
      tags: ["Dual-Theme Toggle", "Frosted Acrylic", "Light Spatial"],
    },
  ];

  const cards = designs
    .map(
      (d) => `
      <section class="item">
        <div class="meta">
          <span class="num">${d.num}</span>
          <div class="meta-text">
            <h2>${d.title}</h2>
            <p class="sub">${d.subtitle}</p>
          </div>
          <div class="tags">${d.tags.map((t) => `<span class="tag">${t}</span>`).join("")}</div>
        </div>
        <div class="tilt-wrap">
          <div class="frame" data-tilt>
            <div class="glare"></div>
            <img src="/design-assets/${d.file}" alt="${d.title} 3D design concept" loading="eager" />
          </div>
        </div>
        <p class="desc">${d.desc}</p>
      </section>`,
    )
    .join("");

  res.type("html").send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Cutting Edge Enterprises — 3D Spatial Redesign Concepts</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background:
        radial-gradient(circle at 80% 10%, rgba(37, 99, 235, 0.14), transparent 40%),
        radial-gradient(circle at 15% 40%, rgba(14, 165, 233, 0.07), transparent 45%),
        #050608;
      color: #F4F6FA;
      font-family: "Plus Jakarta Sans", system-ui, sans-serif;
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
      overflow-x: hidden;
    }
    header {
      position: sticky;
      top: 16px;
      z-index: 20;
      max-width: 1240px;
      margin: 16px auto 0;
      padding: 12px 22px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: rgba(12, 14, 19, 0.68);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 10px;
    }
    .brand { font-size: 15px; font-weight: 700; letter-spacing: 0.06em; color: #fff; text-decoration: none; }
    .back {
      background: rgba(37, 99, 235, 0.92);
      color: #fff;
      text-decoration: none;
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 600;
      border: 1px solid rgba(147, 197, 253, 0.35);
      transition: transform 0.2s ease, background 0.2s ease;
    }
    .back:hover { transform: translateY(-1px); background: #2563EB; }
    main { max-width: 1240px; margin: 0 auto; padding: 48px 20px 100px; }
    .live-hero {
      display: grid;
      grid-template-columns: 1.05fr 0.95fr;
      gap: 32px;
      align-items: center;
      padding: 36px 0 64px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      margin-bottom: 64px;
    }
    @media (max-width: 900px) {
      .live-hero { grid-template-columns: 1fr; }
    }
    .kicker { font-family: "IBM Plex Mono", monospace; font-size: 12px; color: #60A5FA; margin-bottom: 12px; }
    h1 { font-size: clamp(34px, 4.8vw, 56px); font-weight: 700; letter-spacing: -0.03em; line-height: 1.04; margin-bottom: 16px; }
    .lead { color: #9DA7B8; font-size: 16px; max-width: 54ch; margin-bottom: 20px; }
    .hint { font-family: "IBM Plex Mono", monospace; font-size: 12px; color: #64748B; }
    .canvas-shell {
      position: relative;
      height: 360px;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background:
        radial-gradient(circle at 50% 45%, rgba(37, 99, 235, 0.22), rgba(5, 6, 8, 0.95) 70%);
      overflow: hidden;
      cursor: grab;
    }
    .canvas-shell:active { cursor: grabbing; }
    .canvas-shell canvas { width: 100%; height: 100%; display: block; }
    .canvas-label {
      position: absolute;
      bottom: 14px;
      left: 16px;
      font-family: "IBM Plex Mono", monospace;
      font-size: 11px;
      color: rgba(255, 255, 255, 0.65);
      pointer-events: none;
    }
    .item { padding-bottom: 72px; margin-bottom: 72px; border-bottom: 1px solid rgba(255, 255, 255, 0.08); }
    .item:last-child { border-bottom: none; margin-bottom: 0; }
    .meta { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-end; justify-content: space-between; margin-bottom: 20px; }
    .meta-text { flex: 1; min-width: 240px; }
    .num { font-family: "IBM Plex Mono", monospace; font-size: 14px; color: #60A5FA; font-weight: 500; }
    h2 { font-size: 25px; font-weight: 600; letter-spacing: -0.02em; }
    .sub { font-size: 13px; color: #8B96A8; margin-top: 2px; }
    .tags { display: flex; flex-wrap: wrap; gap: 8px; }
    .tag { font-family: "IBM Plex Mono", monospace; font-size: 11px; color: #BFDBFE; border: 1px solid rgba(96, 165, 250, 0.28); padding: 4px 10px; border-radius: 6px; background: rgba(37, 99, 235, 0.1); }
    .tilt-wrap { perspective: 1400px; }
    .frame {
      position: relative;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background: #0B0D12;
      box-shadow: 0 32px 80px -28px rgba(0, 0, 0, 0.9), 0 0 0 1px rgba(255, 255, 255, 0.04) inset;
      transform-style: preserve-3d;
      transition: transform 180ms cubic-bezier(0.16, 1, 0.3, 1);
      will-change: transform;
    }
    .frame img { display: block; width: 100%; height: auto; }
    .glare {
      position: absolute;
      inset: 0;
      pointer-events: none;
      opacity: 0;
      transition: opacity 250ms ease;
      background: radial-gradient(circle at var(--gx, 50%) var(--gy, 50%), rgba(255, 255, 255, 0.16), transparent 55%);
      z-index: 2;
    }
    .frame:hover .glare { opacity: 1; }
    .desc { margin-top: 16px; color: #9DA7B8; font-size: 14.5px; max-width: 72ch; }
  </style>
</head>
<body>
  <header>
    <a class="brand" href="/">CUTTING EDGE ENTERPRISES</a>
    <a class="back" href="/">Back to Current App</a>
  </header>
  <main>
    <section class="live-hero">
      <div>
        <div class="kicker">Round 3 · 3D Spatial / Three.js / Framer Motion</div>
        <h1>Interactive 3D Design Concepts</h1>
        <p class="lead">Built around real-time Three.js WebGL hardware scenes, scroll-driven Framer Motion depth, frosted spatial glass, and cursor-reactive 3D perspective tilt. Hover over any mockup below to feel the 3D tilt, and drag the live WebGL hardware core on the right.</p>
        <p class="hint">No files in frontend/web have been modified yet.</p>
      </div>
      <div class="canvas-shell" id="three-stage">
        <canvas id="three-canvas"></canvas>
        <div class="canvas-label">Live Interactive Three.js Preview · Drag to rotate</div>
      </div>
    </section>
    ${cards}
  </main>

  <script>
    // Subtle 3D perspective tilt + specular glare on mockup frames
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - y) * 7;
        const ry = (x - 0.5) * 9;
        card.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) scale3d(1.01,1.01,1.01)';
        card.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
      });
    });
  </script>

  <script type="module">
    import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

    const container = document.getElementById('three-stage');
    const canvas = document.getElementById('three-canvas');
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(0, 0.6, 5.4);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    // Studio lighting
    scene.add(new THREE.AmbientLight(0x9cb4d8, 0.7));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(4, 5, 4);
    scene.add(keyLight);
    const rimBlue = new THREE.PointLight(0x2563eb, 18, 12);
    rimBlue.position.set(-3, 1.5, 2.5);
    scene.add(rimBlue);
    const rimIce = new THREE.PointLight(0x38bdf8, 10, 10);
    rimIce.position.set(2.5, -2, -2);
    scene.add(rimIce);

    // Exploded precision hardware core
    const group = new THREE.Group();
    scene.add(group);

    const titaniumMat = new THREE.MeshPhysicalMaterial({
      color: 0x262b36,
      metalness: 0.88,
      roughness: 0.24,
      clearcoat: 0.5,
      clearcoatRoughness: 0.2,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      metalness: 0.1,
      roughness: 0.08,
      transmission: 0.72,
      transparent: true,
      opacity: 0.55,
      thickness: 0.6,
    });
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });

    const core = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.35, 1.35), titaniumMat);
    group.add(core);

    const shell = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.65, 1.65), wireMat);
    group.add(shell);

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.032, 24, 96), glassMat);
    ring1.rotation.x = Math.PI / 2.3;
    group.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.88, 0.018, 16, 110),
      new THREE.MeshStandardMaterial({ color: 0x60a5fa, metalness: 0.9, roughness: 0.2, emissive: 0x1d4ed8, emissiveIntensity: 0.6 }),
    );
    ring2.rotation.y = Math.PI / 4;
    ring2.rotation.x = Math.PI / 5;
    group.add(ring2);

    // Floating anodized plates around core
    const plateGeo = new THREE.BoxGeometry(0.95, 0.08, 0.95);
    const topPlate = new THREE.Mesh(plateGeo, titaniumMat);
    topPlate.position.y = 1.05;
    group.add(topPlate);
    const botPlate = new THREE.Mesh(plateGeo, titaniumMat);
    botPlate.position.y = -1.05;
    group.add(botPlate);

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotX = 0.28;
    let targetRotY = 0.55;

    container.addEventListener('pointerdown', (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    });
    window.addEventListener('pointerup', () => { isDragging = false; });
    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      targetRotY += (e.clientX - prevX) * 0.008;
      targetRotX += (e.clientY - prevY) * 0.008;
      prevX = e.clientX;
      prevY = e.clientY;
    });

    window.addEventListener('resize', () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (!isDragging) targetRotY += 0.004;
      group.rotation.y += (targetRotY - group.rotation.y) * 0.08;
      group.rotation.x += (targetRotX - group.rotation.x) * 0.08;
      group.position.y = Math.sin(t * 1.1) * 0.1;
      ring1.rotation.z = t * 0.25;
      ring2.rotation.z = -t * 0.18;
      topPlate.position.y = 1.05 + Math.sin(t * 1.6) * 0.09;
      botPlate.position.y = -1.05 - Math.sin(t * 1.6) * 0.09;
      renderer.render(scene, camera);
    }
    animate();
  </script>
</body>
</html>`);
});

// Serve static assets built by Vite (do not auto-serve index.html for API root GET)
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath, { index: false }));
}

// Serve SPA index.html for browser navigation requests before API routes
// (SPA routes like /products, /orders, /services, /admin/* overlap API prefixes)
app.use((req, res, next) => {
  if (req.method !== "GET") return next();
  res.vary("Accept");
  const accept = req.headers.accept || "";
  if (
    accept.includes("text/html") &&
    !accept.includes("application/json") &&
    !req.path.startsWith("/api/") &&
    !req.path.startsWith("/design-") &&
    !req.path.endsWith("/pdf") &&
    fs.existsSync(indexHtmlPath)
  ) {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    res.setHeader("Pragma", "no-cache");
    return res.sendFile(indexHtmlPath, { cacheControl: false });
  }
  return next();
});

// Graceful offline-database fallbacks for public read endpoints
app.use((req, res, next) => {
  if (mongoose.connection.readyState === 1) return next();
  if (req.path === "/" || req.path === "/api/health" || req.path.startsWith("/delivery")) {
    return next();
  }

  if (req.method === "GET") {
    if (req.path === "/public/products" || req.path === "/public/categories" || req.path === "/services") {
      return res.json([]);
    }
    if (/^\/public\/products\/[^/]+\/reviews$/.test(req.path)) {
      return res.json({
        reviews: [],
        summary: { averageRating: 0, totalReviews: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } },
        pagination: { page: 1, limit: 10, total: 0, pages: 0 },
      });
    }
    if (/^\/public\/products\/[^/]+\/review-summary$/.test(req.path)) {
      return res.json({
        averageRating: 0,
        totalReviews: 0,
        distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      });
    }
  }

  return res.status(503).json({
    message: "Service temporarily unavailable (database offline)",
    error: "Service temporarily unavailable (database offline)",
  });
});

// Health check endpoints
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Backend is running",
    version: "1.0.0",
    database: mongoose.connection.readyState === 1 ? "connected" : "offline",
    timestamp: new Date().toISOString(),
  });
});

const authLimiter = createRateLimiter({
  name: "auth",
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: "Too many authentication attempts. Please try again shortly.",
});

const passwordResetLimiter = createRateLimiter({
  name: "passwordReset",
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many password reset requests. Please try again later.",
});

const paymentLimiter = createRateLimiter({
  name: "payments",
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: "Too many payment requests. Please wait a moment and try again.",
});

// Public Products
app.use("/public", publicProductRoutes);

// Auth
app.use("/auth/password", passwordResetLimiter, passwordResetRoutes);
app.use("/auth", authLimiter, authRoutes);

// Govt
app.use("/govt/enquiries", enquiryRoutes);
app.use("/govt/quotes", quoteRoutes);

// Admin
app.use("/admin", adminRoutes);
app.use("/admin/quotes", quoteRoutes);
app.use("/admin/services", adminServiceRoutes);

// Commerce
app.use("/products", productRoutes);
app.use("/cart", cartRoutes);
app.use("/orders", orderRoutes);
app.use("/addresses", addressRoutes);
app.use("/reviews", reviewRoutes);
app.use("/wishlist", wishlistRoutes);

app.use("/services", serviceRoutes);
app.use("/api/services", serviceRoutes);
app.use("/payments", paymentLimiter, paymentRoutes);
app.use("/delivery", deliveryRoutes);
app.use("/admin/users", userRoutes);

// Android APK download metadata & file delivery
const DEFAULT_ANDROID_APP_URL =
  "https://expo.dev/accounts/meesamriyaz/projects/cutting-edge-mobile/builds/3ddf480c-508d-420c-9082-8dbe6cab7b10";
const apkFileCandidates = [
  path.resolve(__dirname, "../../frontend/web/public/downloads/cutting-edge-enterprises.apk"),
  path.resolve(__dirname, "../downloads/cutting-edge-enterprises.apk"),
];

const getLocalApkInfo = () => {
  for (const candidate of apkFileCandidates) {
    try {
      if (fs.existsSync(candidate)) {
        const stat = fs.statSync(candidate);
        if (stat.isFile() && stat.size > 0) {
          return {
            path: candidate,
            sizeBytes: stat.size,
            updatedAt: stat.mtime.toISOString(),
          };
        }
      }
    } catch {
      // Ignore unreadable candidates
    }
  }
  return null;
};

app.get("/api/app/android", (req, res) => {
  const configuredUrl = (process.env.ANDROID_APK_URL || "").trim();
  const version = (process.env.ANDROID_APP_VERSION || "1.0.0").trim();
  const localApk = getLocalApkInfo();

  if (configuredUrl) {
    return res.json({
      available: true,
      url: configuredUrl,
      filename: "cutting-edge-enterprises.apk",
      version,
      sizeBytes: localApk?.sizeBytes || null,
      updatedAt: localApk?.updatedAt || null,
    });
  }

  if (localApk) {
    const protocol = req.protocol;
    const host = req.get("host");
    return res.json({
      available: true,
      url: `${protocol}://${host}/downloads/cutting-edge-enterprises.apk`,
      filename: "cutting-edge-enterprises.apk",
      version,
      sizeBytes: localApk.sizeBytes,
      updatedAt: localApk.updatedAt,
    });
  }

  return res.json({
    available: true,
    url: DEFAULT_ANDROID_APP_URL,
    filename: "cutting-edge-enterprises.apk",
    version,
    sizeBytes: null,
    updatedAt: null,
  });
});

app.get("/downloads/cutting-edge-enterprises.apk", (req, res) => {
  const configuredUrl = (process.env.ANDROID_APK_URL || "").trim();
  const localApk = getLocalApkInfo();

  if (localApk) {
    res.setHeader("Content-Type", "application/vnd.android.package-archive");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="cutting-edge-enterprises.apk"',
    );
    res.setHeader("Cache-Control", "public, max-age=300");
    return res.sendFile(localApk.path);
  }

  return res.redirect(302, configuredUrl || DEFAULT_ANDROID_APP_URL);
});

// Health check endpoint (non-HTML requests to "/")
app.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "Backend is running",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

// Express 5-compatible SPA fallback for unmatched GET routes
app.use((req, res, next) => {
  if (req.method === "GET" && fs.existsSync(indexHtmlPath)) {
    res.vary("Accept");
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    res.setHeader("Pragma", "no-cache");
    return res.sendFile(indexHtmlPath, { cacheControl: false });
  }
  return next();
});

// Error middleware for database offline & general errors
app.use((err, req, res, _next) => {
  const message = err?.message || "";
  if (
    err?.name === "MongooseError" ||
    err?.name === "MongoNetworkError" ||
    message.includes("buffering timed out")
  ) {
    console.warn("[AI Studio] Database offline — returning mock empty response");
    if (req.method === "GET") {
      return res.json(req.path.endsWith("s") || req.path.endsWith("s/") ? [] : {});
    }
    return res.status(503).json({
      message: "Service temporarily unavailable (database offline)",
      error: "Service temporarily unavailable (database offline)",
    });
  }

  console.error("Unhandled server error:", message);
  return res.status(err?.status || 500).json({
    message: message || "Internal server error",
  });
});

export default app;
