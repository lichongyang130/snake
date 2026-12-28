import { defineConfig } from "vite";

export default defineConfig({
  server: {
    // Allow the dev server to be opened through preview/proxy hosts, not only localhost.
    allowedHosts: true,
  },
});
