import { minify } from '@swc/core';

import { defineConfig } from 'rolldown';
import rtc from 'runtime-compiler/rolldown';

export default defineConfig({
  input: 'server.ts',
  experimental: {
    nativeMagicString: true,
  },
  output: {
    minify: false,
    file: 'dist/server.js',
  },
  plugins: [
    rtc(),
    {
      name: 'swc-minify',
      renderChunk: (code, _, options) =>
        minify(code, {
          module: options.format === 'es',
          sourceMap: !!options.sourcemap,
          inlineSourcesContent: !options.sourcemapExcludeSources,

          // custom options
          mangle: true,
          compress: true,
        }),
    },
  ],
  logLevel: 'debug',
});
