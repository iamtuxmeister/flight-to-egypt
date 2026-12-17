import { randomBytes } from 'node:crypto';
import { defineConfig } from 'vite';

// A new key on every build, added to each asset URL so browsers fetch the new files.
const key = randomBytes(6).toString('hex');

export default defineConfig({
  plugins: [{
    name: 'cache-key',
    transformIndexHtml: {
      order: 'post',
      handler: (html) => html.replace(/(src|href)="(\/assets\/[^"?]+)"/g, `$1="$2?v=${key}"`),
    },
  }],
});
