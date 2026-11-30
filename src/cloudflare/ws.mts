export type EventHandlers = {
  [K in 'onopen' | 'onmessage' | 'onerror' | 'onclose' | 'binaryType']?: WebSocket[K]
};

/**
 * Create a websocket handler.
 */
export const handler = <T extends EventHandlers>(handlers: T): T => handlers;

/**
 * Handle the request using a websocket handler.
 */
export const route = (handlers: EventHandlers, options?: WebSocketAcceptOptions): Response => {
  const wsPair = new WebSocketPair(),
    server = wsPair[1];

  server.accept(options);
  Object.assign(server, handlers);

  return new Response(null, {
    status: 101,
    webSocket: wsPair[0]
  });
}
