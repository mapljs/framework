import type { AnyGroup } from './core/types.mts';

import { $query } from './wintertc/ids.mts';
import { compile_lazy_fn } from './wintertc/compiler.mts';

export * as hook from './wintertc/hook.mts';
export * as route from './wintertc/route.mts';
export * as cors from './wintertc/cors.mts';
export * as sse from './wintertc/sse.mts';

export * from './wintertc/ids.mts';
export * from './wintertc/response.mts';

/**
 * Compile a group to string.
 */
export const compile_to_string = (group: AnyGroup): string =>
    compile_lazy_fn(
      group,
      new Map<any, string>([[$query, 'e===-1?"":u.slice(e)']]),
      new Map(),
      '(r)',
    ),
  /**
   * Compile a group to a handler function.
   */
  compile = <const T extends AnyGroup>(
    group: T,
  ): ((group: T) => (this: { fetch: any }, req: Request) => Response | Promise<Response>) =>
    (0, eval)(compile_to_string(group));
