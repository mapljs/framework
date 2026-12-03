import type { AnyHook, Id } from '../core/types.mts';
import { get_args, get_args_with_tags } from '../core/utils.mts';
import type { InferArgs } from './types.mts';

/**
 * Create a dependency.
 */
export const id = <T,>(id: any = Symbol()): Id<T> => id as any,
  group: <const Hook extends [AnyHook, ...AnyHook[]]>(...hook: Hook) => Hook = get_args,
  /**
   * Parse a value.
   */
  parse: <T, const Hook extends any[], Requires extends Id[] = []>(
    ...hook: Hook &
      [
        id: Id<Awaited<T>>,
        parse: (...args: InferArgs<Requires>) => T,
        ...requires: Requires,
      ]
  ) => [1, ...Hook] = /*#__NO_SIDE_EFFECTS__*/ get_args_with_tags(1),
  /**
   * Create a resource.
   */
  resource: <T extends Disposable, const Hook extends any[], Requires extends Id[] = []>(
    ...hook: Hook &
      [id: Id<Awaited<T>>, f: (...args: InferArgs<Requires>) => T, ...requires: Requires]
  ) => [3, ...Hook] = /*#__NO_SIDE_EFFECTS__*/ get_args_with_tags(3),
  /**
   * Create an async resource.
   */
  async_resource: <
    T extends AsyncDisposable,
    const Hook extends any[],
    Requires extends Id[] = [],
  >(
    ...hook: Hook &
      [id: Id<Awaited<T>>, f: (...args: InferArgs<Requires>) => T, ...requires: Requires]
  ) => [5, ...Hook] = /*#__NO_SIDE_EFFECTS__*/ get_args_with_tags(5),
  /**
   * Use an external value.
   */
  use: <T, const Hook extends any[]>(
    ...hook: Hook & [id: Id<T>, value: T]
  ) => [7, ...Hook] = /*#__NO_SIDE_EFFECTS__*/ get_args_with_tags(7),
  /**
   * Build an external value.
   */
  build: <T, const Hook extends any[], Requires extends Id[] = []>(
    ...hook: Hook &
      [
        id: Id<Awaited<T>>,
        value: (...args: InferArgs<Requires>) => T,
        ...requires: Requires,
      ]
  ) => [9, ...Hook] = /*#__NO_SIDE_EFFECTS__*/ get_args_with_tags(9),
  /**
   * Run something before handling.
   */
  run: <const Hook extends any[], Requires extends Id[] = []>(
    ...hook: Hook & [f: (...args: InferArgs<Requires>) => any, ...requires: Requires]
  ) => [2, ...Hook] = /*#__NO_SIDE_EFFECTS__*/ get_args_with_tags(2),
  /**
   * Run something after handling.
   */
  defer: <const Hook extends any[], Requires extends Id[] = []>(
    ...hook: Hook & [f: (...args: InferArgs<Requires>) => any, ...requires: Requires]
  ) => [4, ...Hook] = /*#__NO_SIDE_EFFECTS__*/ get_args_with_tags(4),
  /**
   * Run on error.
   */
  error: <const Hook extends any[], Requires extends Id[] = []>(
    ...hook: Hook &
      [
        f: (err: unknown, ...args: InferArgs<Requires>) => Response | Promise<Response>,
        ...requires: Requires,
      ]
  ) => [6, ...Hook] = /*#__NO_SIDE_EFFECTS__*/ get_args_with_tags(6);
