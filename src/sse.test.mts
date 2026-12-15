import { route, compile, sse, html, hook, event_stream } from './index.mts';

const chan = sse.channel();

const router = route.group(
  [
    hook.build(hook.id(), () => {
      setInterval(() => {
        sse.broadcast(chan, `event: uuid\ndata: ${crypto.randomUUID()}\n\n`);
      }, 1000);
    }),
  ],
  route.get('/', (c) =>
    html(
      `
      <!doctype html>
      <html lang=en>
        <head>
          <style>
            * {
              font-family: monospace;
            }

            body {
              width: 100vw;

              padding: 0;
              margin: 0;

              display: flex;
              flex-direction: column;
              align-items: center;
            }
          </style>
        </head>

        <body>
          <h2 style='margin-top: 100px'>Streaming UUIDs</h2>
          <ol id='list'></ol>

          <script>
            let cnt = 0;
            list.start = 1;

            new EventSource('/events').addEventListener('uuid', (event) => {
              const item = document.createElement('li');
              item.textContent = event.data;
              list.appendChild(item);

              if (cnt === 20) {
                list.removeChild(list.firstChild);
                list.start++;
              } else cnt++;
            });
          </script>
        </body>
      </html>
    `,
      c,
    ),
  ),
  route.get('/events', (c) => event_stream(new ReadableStream(sse.subscribe(chan)), c)),
);

const build = compile(router);
const o = {
  fetch: build(router),
};
console.log(o.fetch.toString());

export default o;
