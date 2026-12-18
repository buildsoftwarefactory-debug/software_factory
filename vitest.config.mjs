import { defineConfig } from "vitest/config";

// app/page.js holds JSX in a .js file (a Next.js convention). Vite's esbuild
// transform excludes plain .js files by default, so opt them in explicitly.
export default defineConfig({
  esbuild: {
    loader: "jsx",
    include: /app\/.*\.jsx?$/,
    exclude: [],
    jsx: "automatic",
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./vitest.setup.mjs",
  },
});
