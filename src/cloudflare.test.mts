import { hook, plain, route } from './index.mts';
import { ws, compile } from './cloudflare.mts';

const ping = ws.handler({
  onmessage(msg) {
    if (msg.data !== 'ping') {
      this.close();
      return;
    }

    this.send('pong');
  },
});

const router = route.group(
  [
    hook.error((e) => {
      console.error(e);
      return new Response('error', { status: 500 });
    }),
  ],
  route.get('/:id', (c, params) => plain(params.id, c)),
  route.get('/ws', (c) => {
    if (c.req.headers.get('upgrade') === 'websocket') return ws.route(ping, null);

    c.status = 426;
    return plain('WebSocket upgrade required', c);
  }),
);

const build = compile(router);
const o = {
  fetch: build(router),
} satisfies ExportedHandler<Env>;
console.log(o.fetch.toString());

export default o;
