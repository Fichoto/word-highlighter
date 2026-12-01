import { defineConfig } from 'wxt';

export default defineConfig({
  manifest: {
    name: 'Word Highlighter',
    description: 'Highlights the words you choose on every page you visit.',
    permissions: ['storage'],
  },
});
