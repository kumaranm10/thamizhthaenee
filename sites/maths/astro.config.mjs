import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://maths.thamizhthaenee.com",
  output: "static",
  trailingSlash: "ignore",
  build: { format: "directory" },
});
