import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

export default defineConfig({
  plugins: [react()],
  // The page and the service have one address, in development and in the Docker image. So CORS is not necessary.
  server: { proxy: { "/api": process.env.API_URL ?? "http://localhost:8080" } },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test-setup.ts",
    coverage: {
      include: ["src/**"],
      exclude: ["**/*.test.*", "src/main.tsx", "src/test-setup.ts", "src/calculator/fake-client.ts"],
      reporter: ["text", "html"],
    },
  },
})
