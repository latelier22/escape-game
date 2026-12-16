import { defineConfig } from "vite";
export default defineConfig({
  root: "energie",
  base: "/mission-energie/",
  publicDir: false,
  build: { outDir: "../dist-energie", emptyOutDir: true },
});
