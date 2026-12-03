import { defineConfig, loadEnv, Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

function githubCdnDevPlugin(): Plugin {
  let githubToken = "";
  return {
    name: "github-cdn-dev-upload",
    configResolved(config) {
      const env = loadEnv(config.mode, config.root, "");
      githubToken = env.GITHUB_ASSETS_TOKEN || "";
    },
    configureServer(server) {
      server.middlewares.use("/api/admin/upload", async (req, res, next) => {
        if (req.method !== "POST") return next();
        if (!githubToken) {
          res.statusCode = 500;
          res.end("Missing GITHUB_ASSETS_TOKEN in .env.local");
          return;
        }
        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          }
          const { filename, base64 } = JSON.parse(
            Buffer.concat(chunks).toString("utf8")
          ) as { filename: string; base64: string };

          const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "");
          const filePath = `uploads/${safeName}`;

          const ghRes = await fetch(
            `https://api.github.com/repos/rian-fernandez/assets/contents/${filePath}`,
            {
              method: "PUT",
              headers: {
                Authorization: `Bearer ${githubToken}`,
                Accept: "application/vnd.github+json",
                "User-Agent": "rian-fernandez-atelier",
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                message: `chore(cdn): upload ${safeName}`,
                content: base64,
                branch: "main",
              }),
            }
          );

          if (!ghRes.ok) {
            const errText = await ghRes.text();
            res.statusCode = ghRes.status;
            res.end(`GitHub upload failed: ${errText}`);
            return;
          }

          const cdnUrl = `https://cdn.jsdelivr.net/gh/rian-fernandez/assets@main/${filePath}`;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ url: cdnUrl, path: filePath }));
        } catch (err) {
          res.statusCode = 500;
          res.end(err instanceof Error ? err.message : "Upload error");
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), githubCdnDevPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
