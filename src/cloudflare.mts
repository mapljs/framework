import type { ExecutionContext, Request as WorkerRequest } from '@cloudflare/workers-types';

import { compile_lazy_fn } from './wintertc/compiler.mts';

import { query } from './wintertc/ids.mts';
import type { AnyGroup, Id } from './core/types.mts';

// auto-merge with other Env declarations
declare global {
  interface Env {}
}

export const worker_env: Id<Env> = 'cloudflare:env' as any,
  worker_ctx: Id<ExecutionContext> = 'cloudflare:ctx' as any;

export * as ws from './cloudflare/ws.mts';

/**
 * Compile a group to string.
 */
export const compile_to_string = (group: AnyGroup, parentPath: string): string =>
    compile_lazy_fn(
      group,
      parentPath,
      new Map([
        [query, 'e===-1?"":u.slice(e)'],

        [worker_env, 'v'],
        [worker_ctx, 'x'],
      ]),
      new Map([
        [worker_env, 'v'],
        [worker_ctx, 'x'],
      ]),
      '(r,v,x)',
    ),
  /**
   * Compile a group to a handler function, the setup phase is run on first request.
   */
  compile = <const T extends AnyGroup>(
    group: T,
  ): ((
    group: T,
  ) => (
    this: { fetch: any },
    req: WorkerRequest,
    env: Env,
    ctx: ExecutionContext,
  ) => Response | Promise<Response>) => Function('g', compile_to_string(group, 'g')) as any;
