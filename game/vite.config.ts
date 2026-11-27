import { defineConfig } from 'vitest/config'

// Relative paths so the same static bundle works on itch.io and GitHub Pages.
export default defineConfig({
  base: './',
  test: {
    environment: 'node',
  },
})
