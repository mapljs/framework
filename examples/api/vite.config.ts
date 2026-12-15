import { defineConfig } from 'vite';

import marko from './marko-vite/index.ts';

export default defineConfig({
  plugins: [marko()],

  // allow imports to @mapl/framework
  server: {
    fs: {
      allow: ['.', '../../dist'],
    },
  },

  environments: {
    server: {
      consumer: 'server',

      build: {
        rolldownOptions: {
          input: {
            ssg: './src/ssg.ts',
            server: './src/server.ts',
          },
          external: 'marko',
          output: {
            dir: 'dist',
            minify: false,
          },
        },
      },
    },
  },

  builder: {
    async buildApp(builder) {
      const server = builder.environments.server;

      if (server && !server.isBuilt) {
        await builder.build(server);
      }
    },
  },
});
