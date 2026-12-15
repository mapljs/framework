import compiler from '@marko/compiler';
import { dirname } from 'node:path';
import { inspect } from 'node:util';

const VIRTUAL_PREFIX = '\0marko/virtual:';

let ASSETS = new Map(),
  VIRTUAL_MODULES = new Map();

// Compiler options
const SHARED_COMPILER_OPTIONS: compiler.Config = {
    linkAssets: {
      runtime: '\0marko/asset-runtime',
      onAsset: (kind, file, id) => {
        console.log(`[assets] kind ${kind} - id ${id} - file ${file}`);

        ASSETS.set(
          id,
          compiler.compileFileSync(file, {
            ...SHARED_COMPILER_OPTIONS,
            output: 'dom',
            entry: kind,
          }),
        );
      },
    },
    resolveVirtualDependency: (importer, meta) => {
      const id = VIRTUAL_PREFIX + meta.virtualPath + '|' + dirname(importer);
      VIRTUAL_MODULES.set(id, meta);
      return id;
    },
  },
  ENTRY_COMPILER_OPTIONS: compiler.Config = {
    ...SHARED_COMPILER_OPTIONS,
    entry: 'page',
  };

const entry = compiler.compileFileSync(import.meta.dirname + '/test.marko', ENTRY_COMPILER_OPTIONS),
  html = compiler.compileFileSync(import.meta.dirname + '/test.marko', SHARED_COMPILER_OPTIONS);
console.log('-------------------- ENTRY');
console.log(inspect(entry, false, null, true));
console.log('-------------------- HTML');
console.log(inspect(html, false, 4, true));
console.log('-------------------- ASSETS');
console.log(inspect(ASSETS, false, null, true));
console.log('-------------------- VIRTUAL MODULES');
console.log(inspect(VIRTUAL_MODULES, false, null, true));
