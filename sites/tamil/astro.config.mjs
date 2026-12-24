import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://tamil.thamizhthaenee.com",
  output: "static",
  trailingSlash: "ignore",
  build: { format: "directory" },
});
