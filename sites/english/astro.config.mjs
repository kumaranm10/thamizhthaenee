import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://english.thamizhthaenee.com",
  output: "static",
  trailingSlash: "ignore",
  build: { format: "directory" },
});
