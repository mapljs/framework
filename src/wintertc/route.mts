import type { AnyGroup, Id } from '../core/types.mts';
import { get_args, get_args_with_tags } from '../core/utils.mts';

import type { InferRouteArgs } from './types.mts';

/**
 * Create a request handler.
 */
type CreateRequestHandler<Method extends string> = <
  const Route extends any[],
  Path extends string,
  Requires extends Id[] = [],
>(
  path: Path,
  ...handler: Route &
    [
      handle: (...args: InferRouteArgs<Path, Requires>) => Response | Promise<Response>,
      ...requires: Requires,
    ]
) => [Method, Path, ...Route];

/**
 * Create a request handler.
 */
export const handle: <
    Route extends any[],
    Method extends string,
    Path extends string,
    Requires extends Id[] = [],
  >(
    ...handler: Route &
      [
        method: Method,
        path: Path,
        handle: (...args: InferRouteArgs<Path, Requires>) => Response | Promise<Response>,
        ...requires: Requires,
      ]
  ) => Route = get_args,
  get: CreateRequestHandler<'GET'> = /*#__NO_SIDE_EFFECTS__*/ get_args_with_tags('GET'),
  post: CreateRequestHandler<'POST'> = /*#__NO_SIDE_EFFECTS__*/ get_args_with_tags('POST'),
  put: CreateRequestHandler<'PUT'> = /*#__NO_SIDE_EFFECTS__*/ get_args_with_tags('PUT'),
  del: CreateRequestHandler<'DELETE'> = /*#__NO_SIDE_EFFECTS__*/ get_args_with_tags('DELETE'),
  patch: CreateRequestHandler<'PATCH'> = /*#__NO_SIDE_EFFECTS__*/ get_args_with_tags('PATCH'),
  options: CreateRequestHandler<'OPTIONS'> = /*#__NO_SIDE_EFFECTS__*/ get_args_with_tags('OPTIONS'),
  trace: CreateRequestHandler<'TRACE'> = /*#__NO_SIDE_EFFECTS__*/ get_args_with_tags('TRACE'),
  any: CreateRequestHandler<''> = /*#__NO_SIDE_EFFECTS__*/ get_args_with_tags(''),
  group: <const T extends AnyGroup>(...group: T) => T = get_args;
