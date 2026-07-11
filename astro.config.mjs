import { defineConfig } from 'astro/config';

import cloudflare from "@astrojs/cloudflare";

// Site tĩnh — deploy thẳng lên Cloudflare Pages (không cần adapter).
// Sau khi tạo project trên Cloudflare Pages, đổi `site` thành domain thật của bạn.
export default defineConfig({
  site: 'https://ebook-devops-docker.pages.dev',

  markdown: {
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },

  adapter: cloudflare()
});