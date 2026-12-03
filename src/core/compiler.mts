import { router_set_dynamic, router_set_static, type Router } from '@mapl/pattern-router';
import { is_dynamic_pattern } from '@mapl/pattern-router/tree/utils';
import type { AnyGroup, AnyHandler, AnyHook } from './types.mts';

export let DEFAULT_PARAMS = 'Object.create(null)',
  // Async function constructor
  AsyncFunction: {
    (...args: string[]): (...args: any[]) => Promise<any>;
    new (...args: string[]): (...args: any[]) => Promise<any>;
  } = (async () => {}).constructor as any,
  // Merge 2 group prefixes or a group prefix with handler path
  concat_prefix = (a: string, b: string): string => (a === '/' ? b : b === '/' ? a : a + b),
  // return arguments to pass to a function
  get_args = (
    argCount: number,
    arr: unknown[],
    startIdx: number,
    idMap: Map<unknown, string>,
    urlParams: string,
  ): string => {
    let str = '';

    while (startIdx < arr.length && argCount > 0) {
      const arg = idMap.get(arr[startIdx]);
      if (str == null) throw new Error(`id ${startIdx} is not parsed!`);
      str += arg + ',';

      startIdx++;
      argCount--;
    }

    if (argCount > 2) throw new Error(`${arr} does not provide enough arguments!`);

    return str + (argCount === 2 ? 'c,' + urlParams : argCount === 1 ? 'c' : '');
  },
  DESTRUCTED_APP_PARAM!: string,
  GROUP_DECLS!: string,
  compile_group_decls = (
    group: AnyGroup,
    urlRouter: Router<string>,
    // Available ids
    idMap: Map<any, string>,
    globalIdMap: Map<any, string>,
    // Url params
    globalUrlParams: string,
  ): void => {
    let getUrlParams = (urlParams: string, urlPrefix: string) =>
        urlParams !== DEFAULT_PARAMS || is_dynamic_pattern(urlPrefix)
          ? globalUrlParams
          : DEFAULT_PARAMS,
      globalAvailableId = 0,
      buildAvailableId = 0,
      keyAvailableId = 0,
      hookAvailableId = 0,
      handleAvailableId = 0;

    DESTRUCTED_APP_PARAM = '';
    GROUP_DECLS = '';

    (function compile_group(
      group: AnyGroup,

      // parsed ids
      idMap: Map<any, string>,
      globalIdMap: Map<any, string>,

      // url prefix
      urlPrefix: string,
      // url params, '' if not exists yet
      urlParams: string,

      // whether current scope needs async
      isScopeAsync: boolean,

      // function scope stuff
      scopePrefix: string,
      scopeSuffix: string,
    ) {
      DESTRUCTED_APP_PARAM += '[';

      let routeStartIdx = 0;

      // has hooks
      if (Array.isArray(group[0]) && typeof group[0][0] !== 'string') {
        (function compile_hooks(hooks: AnyHook[]) {
          if (hooks.length > 0) {
            for (
              let i = 0, idMapNotCloned = true, globalIdMapNotCloned = true;
              i < hooks.length;
              i++
            ) {
              DESTRUCTED_APP_PARAM += i === 0 ? '[' : ',';

              const hook = hooks[i],
                hookId = hook[0];

              if (typeof hookId !== 'number') compile_hooks(hook);
              else {
                // parse result to an id
                if (hookId & 1) {
                  const hookTargetId = hook[1],
                    hookFn = hook[2];
                  if (idMapNotCloned) {
                    idMap = new Map(idMap);
                    idMapNotCloned = false;
                  }

                  if (hookId < 7) {
                    let parsedId = 'k' + keyAvailableId++,
                      callId = 'c' + hookAvailableId++,
                      // call hook
                      call = callId + `(${get_args(hookFn.length, hook, 3, idMap, urlParams)});`;

                    DESTRUCTED_APP_PARAM += `[,,${callId}]`;

                    if (hookFn instanceof AsyncFunction) {
                      isScopeAsync = true;
                      call = 'await ' + call;
                    }

                    idMap.set(hookTargetId, parsedId);

                    // parse()
                    if (hookId === 1) scopePrefix += `let ${parsedId}=`;
                    // resource()
                    else if (hookId === 3) scopePrefix += `using ${parsedId}=`;
                    // async_resource()
                    else {
                      scopePrefix += `await using ${parsedId}=`;
                      isScopeAsync = true;
                    }

                    scopePrefix += call;
                  } else {
                    // also add to global dependencies
                    if (globalIdMapNotCloned) {
                      globalIdMap = new Map(globalIdMap);
                      globalIdMapNotCloned = false;
                    }

                    const parsedId = 'd' + globalAvailableId++;
                    idMap.set(hookTargetId, parsedId);
                    globalIdMap.set(hookTargetId, parsedId);

                    // use()
                    if (hookId === 7) DESTRUCTED_APP_PARAM += `[,,${parsedId}]`;
                    // build()
                    else {
                      const buildId = 'b' + buildAvailableId++;
                      DESTRUCTED_APP_PARAM += `[,,${buildId}]`;

                      let call =
                        buildId + `(${get_args(hookFn, hook, 3, globalIdMap, DEFAULT_PARAMS)})`;
                      if (hookFn instanceof AsyncFunction) call = 'await ' + call;

                      GROUP_DECLS += `,${parsedId}=` + call;
                    }
                  }
                } else {
                  let callId = 'c' + hookAvailableId++,
                    hookFn = hook[1],
                    // call hook
                    call =
                      callId +
                      (hookId === 6
                        ? `(e,${get_args(hookFn.length - 1, hook, 2, idMap, urlParams)})`
                        : `(${get_args(hookFn.length, hook, 2, idMap, urlParams)})`);

                  DESTRUCTED_APP_PARAM += `[,${callId}]`;

                  if (hookFn instanceof AsyncFunction) {
                    isScopeAsync = true;
                    call = 'await ' + call;
                  }

                  // run()
                  if (hookId === 2) scopePrefix += call + ';';
                  // defer()
                  else if (hookId === 4) {
                    scopePrefix += 'try{';
                    scopeSuffix = `}finally{${call}}` + scopeSuffix;
                  }
                  // error()
                  else {
                    scopePrefix += 'try{';
                    scopeSuffix = `}catch(e){return ${call}}` + scopeSuffix;
                  }
                }
              }
            }

            DESTRUCTED_APP_PARAM += ']';
          }
        })(group[0] as AnyHook[]);

        routeStartIdx = 1;
      }

      // has subroutes
      if (!Array.isArray(group[routeStartIdx])) {
        // hooks compiled params doesn't ends with ','
        DESTRUCTED_APP_PARAM += routeStartIdx > 0 ? ',{' : '{';

        const subroutes = group[routeStartIdx];
        for (const subrouteKey in subroutes) {
          DESTRUCTED_APP_PARAM += `"${subrouteKey}":`;

          compile_group(
            subroutes[subrouteKey as keyof typeof subroutes],
            idMap,
            globalIdMap,
            concat_prefix(urlPrefix, subrouteKey),
            getUrlParams(urlParams, subrouteKey),
            isScopeAsync,
            scopePrefix,
            scopeSuffix,
          );
        }

        DESTRUCTED_APP_PARAM += '}';

        routeStartIdx++;
      }

      while (routeStartIdx < group.length) {
        let handler = group[routeStartIdx] as AnyHandler,
          routeMethod = handler[0],
          routePath = handler[1],
          fn = handler[2],
          // route-specific state
          routeUrlParams = getUrlParams(urlParams, routePath),
          isRouteScopeAsync = isScopeAsync,
          // route handler id
          args = get_args(fn.length, handler, 3, idMap, routeUrlParams),
          callId = 'h' + handleAvailableId++;

        // call route handler
        let store = callId + `(${args})`;

        DESTRUCTED_APP_PARAM += routeStartIdx > 0 ? `,[,,${callId}]` : `[,,${callId}]`;

        if (fn instanceof AsyncFunction) {
          store = 'await ' + store;
          isRouteScopeAsync = true;
        }

        // Return empty body if request matches HEAD
        if (routeMethod === 'GET') store = `o(h,${store})`;

        // wrap in async iife if necessary
        store = scopePrefix + `return ${store};` + scopeSuffix;
        if (isRouteScopeAsync) store = `return(async()=>{${store}})();`;

        // add to router
        routeUrlParams === DEFAULT_PARAMS
          ? router_set_static(urlRouter, routeMethod, concat_prefix(urlPrefix, routePath), store)
          : router_set_dynamic(urlRouter, routeMethod, concat_prefix(urlPrefix, routePath), store);

        routeStartIdx++;
      }

      DESTRUCTED_APP_PARAM += '],';
    })(group, idMap, globalIdMap, '/', DEFAULT_PARAMS, false, '', '');
  };
