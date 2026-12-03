export type Id<T = unknown> = { '~V': T };
export type ParsedId<T extends Id> = T['~V'] | Promise<T['~V']>;

export type AnyHook = [id: number, ...any[]] | [AnyHook, ...AnyHook[]];

/**
 * A route handler.
 */
export type AnyHandler = [method: string, path: string, handler: (...args: any[]) => any, ...Id[]];

/**
 * A route group.
 */
export type AnyGroup =
  | [AnyHook[], ...AnyHandler[]]
  | [AnyHook[], Record<`/${string}`, AnyGroup>, ...AnyHandler[]]
  | [Record<`/${string}`, AnyGroup>, ...AnyHandler[]]
  | [AnyHandler, ...AnyHandler[]];
