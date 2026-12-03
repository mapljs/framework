A fast, simple cross-runtime framework.

```mts
import { hook, route, compile, text } from '@mapl/framework';

const router = route.group(
  [
    hook.error((e, c) => {
      console.error(e);
      c.status = 500;
      return text(c, 'error');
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

const str = compile_to_string(router);
```

### Cloudflare Workers
Compiler usage:
```mts
import { compile, compile_to_string } from '@mapl/framework/cloudflare';

const build = compile(router);
export default {
  fetch: build(router)
}

// inspect compiled handler
const str = compile_to_string(router);
```

WebSockets usage:
```mts
import { ws } from '@mapl/framework/cloudflare';

const handler = ws.handler<string>({
  onmessage(ev) {
    if (ev.data === 'ping')
      this.send(this.$);
  }
});

const wsRoute = route.get('/ws', (c) => {
  if (c.req.headers.get('upgrade') === 'websocket')
    return ws.route(handler, 'pong');

  c.status = 426;
  return text(c, 'WebSocket upgrade required!');
});
```
