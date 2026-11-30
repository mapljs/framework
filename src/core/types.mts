export type Id<T = unknown> = string & { '~V': T };

export type AnyHook = [number, ...any[]];

/**
 * A route handler.
 */
export type AnyHandler = [string, string, (...args: any[]) => any, ...Id[]];

/**
 * A route group.
 */
export type AnyGroup =
  | [AnyHook[], ...AnyHandler[]]
  | [AnyHook[], Record<`/${string}`, AnyGroup>, ...AnyHandler[]];
