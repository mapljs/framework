import type { RequestContext } from './types.mts';

export interface PlainResponse<T extends BodyInit | null> extends Response {
  text(): Promise<T extends string ? T : T extends null ? '' : string>;
}

export interface JsonResponse<T extends {} | null> extends Response {
  json(): Promise<T>;
}

export const plain = <const T extends BodyInit | null>(
  body: T,
  c: ResponseInit,
): PlainResponse<T> => new Response(body, c) as any;
export const json: <const T extends {} | null>(body: T, c: ResponseInit) => JsonResponse<T> =
  Response.json;

export const html = <const T extends BodyInit | null>(
  body: T,
  c: RequestContext,
): PlainResponse<T> => (c.headers.set('content-type', 'text/html'), new Response(body, c) as any);

export const event_stream = <const T extends BodyInit | null>(
  body: T,
  c: RequestContext,
): Response => (
  c.headers.set('content-type', 'text/event-stream'),
  c.headers.set('cache-control', 'no-cache'),
  new Response(body, c)
);
