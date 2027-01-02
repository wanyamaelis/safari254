import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { config } from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

config({ path: path.join(rootDir, ".env.local") });
config({ path: path.join(rootDir, ".env.development.local") });

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": rootDir,
      "server-only": path.join(rootDir, "__tests__/mocks/server-only.js"),
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
  },
});
