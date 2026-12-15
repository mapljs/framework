/**
 * Allow credentials.
 */
export const allow_credentials = (headers: Headers): void => {
  headers.set('access-control-allow-credentials', 'true');
};

/**
 * Allow this origin.
 *
 * @example
 * // allow multiple origins
 * const allowed_origins = [...];
 *
 * // cors middleware
 * hook.run((c) => {
 *   const origin = c.req.headers.get('origin');
 *   cors.allow_origin(
 *     c.headers,
 *     origin !== null && allowed_origins.includes(origin)
 *       ? origin
 *       : allowed_origins[0]
 *   );
 * });
 */
export const allow_origin = (headers: Headers, origin: string): void => {
  headers.set('access-control-allow-origin', origin);
};

/**
 * @param header Headers to expose, can be a single header or headers separated by comma.
 */
export const expose_headers = (headers: Headers, header: string): void => {
  headers.append('access-control-expose-headers', header);
};

/**
 * Set how long the CORS options of the preflight request can be cached.
 *
 * Use in **preflight** requests.
 */
export const max_age = (headers: Headers, age: number): void => {
  headers.set('access-control-max-age', '' + age);
};

/**
 * Use in **preflight** requests.
 *
 * @param header Headers to allow, can be a single header or headers separated by comma.
 */
export const allow_headers = (headers: Headers, header: string): void => {
  headers.append('access-control-allow-headers', header);
};

/**
 * Use in **preflight** requests.
 *
 * @param method Methods to allow, can be a single method or methods separated by comma.
 */
export const allow_methods = (headers: Headers, method: string): void => {
  headers.append('access-control-allow-methods', method);
};

/**
 * Allow all headers listed in `Access-Control-Request-Headers`.
 *
 * Use in **preflight** requests.
 */
export const allow_all_request_headers = (headers: Headers, req: Request): void => {
  const requestedHeaders = req.headers.get('access-control-request-headers');
  requestedHeaders !== null && headers.append('access-control-allow-headers', requestedHeaders);
};

/**
 * Set `Access-Control-Allow-Private-Network` to `true` if requested for network access.
 *
 * Use in **preflight** requests.
 */
export const allow_private_network_access = (headers: Headers, req: Request): void => {
  req.headers.get('access-control-request-private-network') === 'true' &&
    headers.set('access-control-allow-private-network', 'true');
};
