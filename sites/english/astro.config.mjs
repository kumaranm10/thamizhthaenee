import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://english.thamizhthaenee.com",
  output: "static",
  trailingSlash: "ignore",
  // the styles travel inside the page: one request less before anything can be seen
  build: { format: "directory", inlineStylesheets: "always" },
});
