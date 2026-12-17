import { defineConfig } from 'astro/config';

// https://astro.build/config/
export default defineConfig({
  // TODO: set this to your final URL — it matters for the sitemap, canonical links
  // and the publication RSS feed.
  //
  //   User site (recommended): https://<username>.github.io
  //   Project site:            https://<username>.github.io/<repo-name>
  //                           (in that case also set `base: '/<repo-name>'` below)
  site: 'https://example.github.io',
});
