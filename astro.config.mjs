import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://burakwa.github.io",
  output: "static",
  trailingSlash: "always",
  devToolbar: {
    enabled: false,
  },
  markdown: {
    syntaxHighlight: false,
  },
  integrations: [sitemap()],
});
