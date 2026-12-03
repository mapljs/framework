import { router_init } from '@mapl/pattern-router';

import { CODE, DECLS, router_compile_to_code } from '@mapl/pattern-router/jit';
import { compile_group_decls, DESTRUCTED_APP_PARAM, GROUP_DECLS } from '../core/compiler.mts';
import type { AnyGroup } from '../core/types.mts';

/**
 * @example
 * compile_lazy_fn(
 *   group,
 *   new Map(), // available ids at request time
 *   new Map(), // available ids at startup time
 *   '(r,v,x)'
 * );
 */
export const compile_lazy_fn = /*#__NO_SIDE_EFFECTS__*/ (
  group: AnyGroup,
  idMap: Map<any, string>,
  globalIdMap: Map<any, string>,
  args: string,
) => {
  const urlRouter = router_init<string>();
  compile_group_decls(group, urlRouter, idMap, globalIdMap, 'm.groups');
  router_compile_to_code(urlRouter, 'm', 'p', 'r.method', 'h=false;');
  return `(${DESTRUCTED_APP_PARAM})=>function${args}{let o=(h,r)=>h?r:(r.body.cancel(),new Response(null,r))${DECLS + GROUP_DECLS};return(this.fetch=${args}=>{let h=true,c={status:200,headers:new Headers(),statusText:'',req:r},u=r.url,s=u.indexOf('/',8),e=u.indexOf('?',s+1),p=e===-1?u.slice(s):u.slice(s,e);${CODE}return new Response(null,{status:404})})${args}}`;
};
