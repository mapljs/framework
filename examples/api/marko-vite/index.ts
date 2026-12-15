import { dirname, join } from 'node:path';
import type { Plugin } from 'vite';

import compiler from '@marko/compiler';

const VIRTUAL_PREFIX = '\0marko/virtual:',
  IS_VIRTUAL_FILE = new RegExp('^' + RegExp.escape(VIRTUAL_PREFIX)),
  IS_MARKO_FILE = /\.marko$/,
  ENTRY_PREFIX = `\0marko/entry:`;

const isEntryPath = (id: string) => id.startsWith(ENTRY_PREFIX),
  getEntryPath = (id: string) => id.slice(ENTRY_PREFIX.length);

const marko = (
  opts: {
    compiler?: compiler.Config;
    assetRuntime?: string;
  } = {},
): Plugin[] => {
  const ASSETS_ENTRIES = new Map<
      string,
      {
        kind: compiler.Config['entry'] & {};
        file: string;
      }
    >(),
    VIRTUAL_MODULES = new Map<
      string,
      {
        virtualPath: string;
        code: string;
        map?: any;
      }
    >(),
    ASSET_RUNTIME = opts.assetRuntime ?? join(import.meta.filename, '../asset-runtime.mjs'),
    // Compiler options
    DOM_COMPILER_OPTIONS: compiler.Config = {
      ...opts.compiler,
      output: 'dom',

      linkAssets: {
        runtime: ASSET_RUNTIME,
        onAsset(kind, file, id) {
          ASSETS_ENTRIES.set(id, { kind, file });
        },
      },

      resolveVirtualDependency: (importer, meta) => {
        const id = VIRTUAL_PREFIX + dirname(importer) + '|' + meta.virtualPath;
        VIRTUAL_MODULES.set(id, meta);
        return id;
      },
    };

  return [
    {
      name: 'marko:resolve-entry',
      enforce: 'pre',

      resolveId: {
        filter: {
          id: IS_MARKO_FILE,
        },
        async handler(source, importer, options) {
          if (importer && isEntryPath(importer))
            return this.resolve(source, getEntryPath(importer), options);

          if (!importer || !IS_MARKO_FILE.test(importer)) {
            const resolved = await this.resolve(source, importer, options);
            if (resolved) {
              resolved.id = ENTRY_PREFIX + resolved.id;
              return resolved;
            }
          }
        },
      },
    },

    // load virtual modules
    {
      name: 'marko:virtual',
      resolveId: {
        filter: {
          id: IS_VIRTUAL_FILE,
        },
        handler: (source) => source,
      },
      load: {
        filter: {
          id: IS_VIRTUAL_FILE,
        },
        handler: (id) => VIRTUAL_MODULES.get(id)!,
      },
    },

    // load assets
    {
      name: 'marko:assets',
      // @ts-expect-error
      _asset_opts: Object.create(null),
      async load(id) {
        // load asset
        const asset = ASSETS_ENTRIES.get(id);
        if (asset != null) {
          const compileResult = await compiler.compileFile(
            asset.file,
            // @ts-expect-error
            (this._asset_opts[asset.kind] ??= {
              ...DOM_COMPILER_OPTIONS,
              entry: asset.kind,
            }),
          );

          return compileResult;
        }
      },
    },

    // build mode
    {
      name: 'marko:build',
      apply: 'build',
      applyToEnvironment: (env) => {
        const IS_SERVER = env.config.consumer === 'server';

        let COMPILER_OPTIONS: compiler.Config = DOM_COMPILER_OPTIONS;
        if (IS_SERVER) {
          const { output, ...rest } = COMPILER_OPTIONS;
          COMPILER_OPTIONS = rest;
        }

        const ENTRY_COMPILER_OPTIONS: compiler.Config = {
          ...COMPILER_OPTIONS,
          entry: 'page',
        };

        return [
          {
            name: 'marko:entry',
            load: {
              filter: {
                id: IS_MARKO_FILE,
              },
              async handler(id) {
                const isEntry = isEntryPath(id);
                if (isEntry) id = getEntryPath(id);

                const compileResult = await compiler.compileFile(
                  id,
                  isEntry ? ENTRY_COMPILER_OPTIONS : COMPILER_OPTIONS,
                );

                return compileResult;
              },
            },
          },
        ];
      },
    },
  ];
};

export default marko;
