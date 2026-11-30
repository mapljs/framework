import type { AnyGroup } from './core/types.mts';

import { query } from './wintertc/ids.mts';
import { compile_lazy_fn } from './wintertc/compiler.mts';

export * as hook from './wintertc/hook.mts';
export * as route from './wintertc/route.mts';
export * from './wintertc/ids.mts';
export * from './wintertc/response.mts';
export * as cors from './wintertc/cors.mts';

/**
 * Compile a group to string.
 */
export const compile_to_string = (group: AnyGroup, parentPath: string): string =>
    compile_lazy_fn(
      group,
      parentPath,
      new Map<any, string>([
        [query, 'e===-1?"":u.slice(e)'],
      ]),
      new Map(),
      '(r)',
    ),
  /**
   * Compile a group to a handler function.
   */
  compile = <const T extends AnyGroup>(
    group: T,
  ): ((group: T) => (this: { fetch: any }, req: Request) => Response | Promise<Response>) =>
    Function('g', compile_to_string(group, 'g')) as any;
