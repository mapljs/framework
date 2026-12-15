import { dirname, isAbsolute, resolve, sep } from 'node:path';
import type { Plugin } from 'vite';

import compiler from '@marko/compiler';

const VIRTUAL_PREFIX = '\0marko/virtual:',
  RUNTIME_ID = '\0marko/runtime',
  ENTRY_PREFIX = '\0marko/entry:',
  IS_VIRTUAL_FILE = new RegExp('^' + RegExp.escape(VIRTUAL_PREFIX)),
  IS_MARKO_FILE = /\.marko$/;

type AssetEntry = {
  kind: compiler.Config['entry'] & {};
  file: string;
};

type OutputChunk = {
  type: 'chunk';
  fileName: string;
  code: string;
  modules: Record<string, unknown>;
  viteMetadata?: {
    importedCss?: Set<string>;
  };
};

const isEntryPath = (id: string) => id.startsWith(ENTRY_PREFIX),
  getEntryPath = (id: string) => id.slice(ENTRY_PREFIX.length);

const normalizeModuleId = (id: string) => {
  const cleanId = id.split('?')[0].replaceAll('/', sep);

  return isAbsolute(cleanId) ? resolve(cleanId) : cleanId;
};

const marko = (
  opts: {
    compiler?: compiler.Config;
    assetRuntime?: string;
  } = {},
): Plugin[] => {
  const ASSETS_ENTRIES = new Map<string, AssetEntry>(),
    VIRTUAL_MODULES = new Map<
      string,
      {
        virtualPath: string;
        code: string;
        map?: any;
      }
    >();

  const runtime = opts.assetRuntime ?? new URL('./asset-runtime.mjs', import.meta.url).pathname;

  const {
    output: _output,
    entry: _entry,
    linkAssets: _linkAssets,
    resolveVirtualDependency: _resolveVirtualDependency,
    ...USER_COMPILER_OPTIONS
  } = opts.compiler ?? {};

  const RESOLVE_VIRTUAL_DEPENDENCY: NonNullable<compiler.Config['resolveVirtualDependency']> = (
    importer,
    meta,
  ) => {
    const id = VIRTUAL_PREFIX + dirname(importer) + '|' + meta.virtualPath;

    VIRTUAL_MODULES.set(id, meta);
    return id;
  };

  let base = '/';

  const createCompilerOptions = (isServer: boolean): compiler.Config => ({
    ...USER_COMPILER_OPTIONS,

    ...(isServer ? {} : { output: 'dom' as const }),

    linkAssets: {
      runtime: RUNTIME_ID,

      onAsset(kind, file, id) {
        if (isServer) {
          ASSETS_ENTRIES.set(id, { kind, file });
        }
      },
    },

    resolveVirtualDependency: RESOLVE_VIRTUAL_DEPENDENCY,
  });

  return [
    {
      name: 'marko:config',

      configResolved(config) {
        base = config.base;
      },
    },

    // Resolve Marko entry files.
    {
      name: 'marko:resolve-entry',
      enforce: 'pre',

      resolveId: {
        filter: {
          id: IS_MARKO_FILE,
        },

        async handler(source, importer, options) {
          if (importer && isEntryPath(importer)) {
            return this.resolve(source, getEntryPath(importer), options);
          }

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

    // Resolve Marko virtual dependencies.
    {
      name: 'marko:virtual',

      resolveId: {
        filter: {
          id: IS_VIRTUAL_FILE,
        },

        handler(source) {
          return source;
        },
      },

      load: {
        filter: {
          id: IS_VIRTUAL_FILE,
        },

        handler(id) {
          return VIRTUAL_MODULES.get(id)!;
        },
      },
    },

    // Build-time asset linking.
    {
      name: 'marko:build',
      apply: 'build',

      applyToEnvironment(env) {
        const IS_SERVER = env.config.consumer === 'server';

        if (!IS_SERVER) return [];

        return [
          {
            name: 'marko:build:assets',

            buildStart() {
              ASSETS_ENTRIES.clear();
            },

            resolveId(source) {
              if (source === RUNTIME_ID) {
                return source;
              }
            },

            // All loading is handled here.
            async load(id) {
              // Runtime wrapper.
              if (id === RUNTIME_ID) {
                return {
                  code: [
                    `import { manifest } from ${JSON.stringify(runtime)};`,
                    `export { flush } from ${JSON.stringify(runtime)};`,
                    `Object.assign(manifest, JSON.parse("__MARKO_ASSET_MANIFEST__"));`,
                  ].join('\n'),

                  map: null,
                };
              }

              // Marko virtual dependencies.
              if (IS_VIRTUAL_FILE.test(id)) {
                return VIRTUAL_MODULES.get(id)!;
              }

              // Marko templates.
              const isEntry = isEntryPath(id);
              const filename = isEntry ? getEntryPath(id) : id;

              if (!IS_MARKO_FILE.test(filename)) return null;

              return compiler.compileFile(filename, {
                ...createCompilerOptions(true),
                ...(isEntry ? { entry: 'page' as const } : {}),
              });
            },

            // Resolve asset IDs against the generated output.
            generateBundle(_options, bundle) {
              const chunks = Object.values(bundle).filter(
                (output): output is OutputChunk => output.type === 'chunk',
              );

              const manifest: Record<string, Record<string, string>> = {};

              const getAssetUrl = (file: string) => {
                const prefix = base.endsWith('/') ? base : `${base}/`;

                return prefix + file.replace(/^\/+/, '');
              };

              const escapeAttribute = (value: string) =>
                value
                  .replace(/&/g, '&amp;')
                  .replace(/"/g, '&quot;')
                  .replace(/</g, '&lt;')
                  .replace(/>/g, '&gt;');

              for (const [id, asset] of ASSETS_ENTRIES) {
                const targetId = normalizeModuleId(asset.file);

                // Find chunks containing the asset's module.
                const relatedChunks = chunks.filter((chunk) =>
                  Object.keys(chunk.modules).some(
                    (moduleId) => normalizeModuleId(moduleId) === targetId,
                  ),
                );

                const entry: Record<string, string> = {};

                if (asset.kind === 'block') {
                  const cssFiles = new Set<string>();

                  for (const chunk of relatedChunks) {
                    for (const file of chunk.viteMetadata?.importedCss ?? []) {
                      cssFiles.add(file);
                    }
                  }

                  entry.block = [...cssFiles]
                    .map(
                      (file) =>
                        `<link rel="stylesheet" href="${escapeAttribute(getAssetUrl(file))}">`,
                    )
                    .join('');
                } else if (asset.kind === 'defer') {
                  entry.defer = relatedChunks
                    .map(
                      (chunk) =>
                        `<script type="module" src="${escapeAttribute(
                          getAssetUrl(chunk.fileName),
                        )}"></script>`,
                    )
                    .join('');
                }

                manifest[id] = entry;
              }

              // Inject the completed manifest into the runtime wrapper.
              const placeholder = JSON.stringify('__MARKO_ASSET_MANIFEST__');

              const replacement = JSON.stringify(JSON.stringify(manifest));

              for (const chunk of chunks) {
                chunk.code = chunk.code.split(placeholder).join(replacement);
              }
            },
          },
        ];
      },
    },
  ];
};

export default marko;
