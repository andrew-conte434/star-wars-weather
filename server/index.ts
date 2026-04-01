import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import weatherRouter from "./routes/weather.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT ?? 3001;
const isProd = process.env.NODE_ENV === "production";

const app = express();
app.use(express.json());

// API routes — OpenWeather key stays here, never sent to the browser
app.use("/api/weather", weatherRouter);

if (isProd) {
  // Serve the Vite build output
  const distDir = path.resolve(__dirname, "../dist");
  app.use(express.static(distDir));
  // SPA fallback: let React Router handle all non-API routes
  app.get("*", (_req, res) => {
    res.sendFile(path.join(distDir, "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  if (!isProd) {
    console.log("  API available at http://localhost:3001/api/weather");
    console.log("  Vite dev server expected at http://localhost:5173");
  }
});
