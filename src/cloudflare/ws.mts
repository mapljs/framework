/// <reference types='@cloudflare/workers-types'>

export interface EventHandlers<T> extends Partial<Pick<WebSocket, 'binaryType'>> {
  /** [MDN Reference](https://developer.mozilla.org/docs/Web/API/WebSocket/close_event) */
  onclose?(this: WebSocket & { $: T }, ev: CloseEvent): any;
  /** [MDN Reference](https://developer.mozilla.org/docs/Web/API/WebSocket/error_event) */
  onerror?(this: WebSocket & { $: T }, ev: Event): any;
  /** [MDN Reference](https://developer.mozilla.org/docs/Web/API/WebSocket/message_event) */
  onmessage?(this: WebSocket & { $: T }, ev: MessageEvent): any;
  /** [MDN Reference](https://developer.mozilla.org/docs/Web/API/WebSocket/open_event) */
  onopen?(this: WebSocket & { $: T }, ev: Event): any;
}

/**
 * Create a websocket handler.
 */
export const handler = <T,>(handlers: EventHandlers<T>): EventHandlers<T> => handlers as any;

/**
 * Handle the request using a websocket handler.
 */
export const route = <T,>(
  handlers: EventHandlers<T>,
  data: T,
  options?: WebSocketAcceptOptions,
): Response => {
  const wsPair = new WebSocketPair(),
    server = wsPair[1];

  server.accept(options);

  Object.assign(server, handlers);
  // @ts-expect-error
  server.$ = data;

  return new Response(null, {
    status: 101,
    webSocket: wsPair[0],
  });
};
