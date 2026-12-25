import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://kyhomelab.github.io',
  trailingSlash: 'ignore',
  redirects: {
    '/project': '/work/',
  },
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      wrap: false,
    },
  },
});
