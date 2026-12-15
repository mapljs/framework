import { html, route } from '@mapl/framework';
import type { RequestContext } from '@mapl/framework/wintertc/types';

export const render = (c: RequestContext, template: Marko.Template) =>
  html(
    c,
    template
      .render({
        $global: {
          signal: c.req.signal,
        },
      })
      .toReadable(),
  );

export const render_page = (path: string, template: Marko.Template) =>
  route.get(path, (c) => render(c, template));
