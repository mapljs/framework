A fast, simple cross-runtime framework.

```mts
import { hook, route, compile, text } from '@mapl/framework';

const router = route.group(
  [
    hook.error((e) => {
      console.error(e);
      return new Response('error', { status: 500 });
    }),
  ],
  route.get('*', (c) => text(c, c.req.url)),
  route.get('/:id', (c, params) => text(c, params.id)),
);

const build = compile(router);
export default {
  fetch: build(router),
};
```

To inspect the compiled handler:
```mts
import { compile_to_string } from '@mapl/framework/wintertc';

const str = compile_to_string(router, 'self');
```

### Cloudflare Workers
```mts
import { compile, compile_to_string, worker_env, worker_ctx } from '@mapl/framework/cloudflare';

worker_env; // your cloudflare Env, can be used in build() hook
worker_ctx; // a request ExecutionContext, can be used in build() hook

const build = compile(router);
export default {
  fetch: build(router)
}

// inspect compiled handler
const str = compile_to_string(router, 'self');
```
