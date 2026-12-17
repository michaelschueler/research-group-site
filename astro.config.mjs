import { defineConfig } from 'astro/config';

// https://astro.build/config/
export default defineConfig({
  // Served as a GitHub Pages project site: https://michaelschueler.github.io/research-group-site/
  // Every internal link and image goes through url() in src/utils/url.ts, which adds `base`.
  // With a custom domain later: set `site` to it and remove `base`.
  site: 'https://michaelschueler.github.io',
  base: '/research-group-site',
});
