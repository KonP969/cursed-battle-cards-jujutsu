import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// GitHub Pages serves the app from /cursed-battle-cards-jujutsu/
export default defineConfig(({ command }) => ({
  base: command === "build" ? "/cursed-battle-cards-jujutsu/" : "/",
  server: { host: "::", port: 8080 },
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  test: { environment: "node", include: ["src/**/*.test.ts"] },
}));
