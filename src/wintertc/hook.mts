import type { AnyHook, Id, ParsedId } from '../core/types.mts';
import { get_args, get_args_with_tags } from '../core/utils.mts';
import type { InferArgs, InferArgsWithContext } from './types.mts';

/**
 * Create a dependency.
 *
 * @example
 * const $db = hook.id<DatabaseSync>();
 */
export const id = <T,>(id: any = Symbol()): Id<T> => id as any,
  group: <const Hook extends [AnyHook, ...AnyHook[]]>(...hook: Hook) => Hook = get_args,
  /**
   * Parse a value.
   */
  parse: <T extends Id, const Hook extends any[], Requires extends Id[] = []>(
    ...hook: Hook &
      [id: T, f: (...args: InferArgsWithContext<Requires>) => ParsedId<T>, ...requires: Requires]
  ) => [1, ...Hook] = /*#__PURE__*/ get_args_with_tags(1),
  /**
   * Create a resource.
   */
  resource: <T extends Id<Disposable>, const Hook extends any[], Requires extends Id[] = []>(
    ...hook: Hook &
      [id: T, f: (...args: InferArgsWithContext<Requires>) => ParsedId<T>, ...requires: Requires]
  ) => [3, ...Hook] = /*#__PURE__*/ get_args_with_tags(3),
  /**
   * Create an async resource.
   */
  async_resource: <
    T extends Id<AsyncDisposable>,
    const Hook extends any[],
    Requires extends Id[] = [],
  >(
    ...hook: Hook &
      [id: T, f: (...args: InferArgsWithContext<Requires>) => ParsedId<T>, ...requires: Requires]
  ) => [5, ...Hook] = /*#__PURE__*/ get_args_with_tags(5),
  /**
   * Use an external value.
   */
  use: <T, const Hook extends any[]>(...hook: Hook & [id: Id<T>, value: T]) => [7, ...Hook] =
    get_args_with_tags(7),
  /**
   * Build an external value.
   */
  build: <T extends Id, const Hook extends any[], Requires extends Id[] = []>(
    ...hook: Hook &
      [
        id: T,
        value: (...args: InferArgsWithContext<Requires>) => ParsedId<T>,
        ...requires: Requires,
      ]
  ) => [9, ...Hook] = /*#__PURE__*/ get_args_with_tags(9),
  /**
   * Run something before handling.
   */
  run: <const Hook extends any[], Requires extends Id[] = []>(
    ...hook: Hook & [f: (...args: InferArgsWithContext<Requires>) => any, ...requires: Requires]
  ) => [2, ...Hook] = /*#__PURE__*/ get_args_with_tags(2),
  /**
   * Run something after handling.
   */
  defer: <const Hook extends any[], Requires extends Id[] = []>(
    ...hook: Hook & [f: (...args: InferArgs<Requires>) => any, ...requires: Requires]
  ) => [4, ...Hook] = /*#__PURE__*/ get_args_with_tags(4),
  /**
   * Run on error.
   */
  error: <const Hook extends any[], Requires extends Id[] = []>(
    ...hook: Hook &
      [
        f: (err: unknown, ...args: InferArgsWithContext<Requires>) => Response | Promise<Response>,
        ...requires: Requires,
      ]
  ) => [6, ...Hook] = /*#__PURE__*/ get_args_with_tags(6);
